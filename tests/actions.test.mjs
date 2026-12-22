import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";
import { test } from "node:test";
import { compareVersions, nextVersion, parseVersion } from "../actions/version.mjs";

const actions = resolve(import.meta.dirname, "../actions");
const temp = () => mkdtempSync(join(tmpdir(), "brio-actions-"));

function run(script, args, cwd, env = {}) {
    const result = spawnSync(process.execPath, [join(actions, script), ...args], {
        cwd,
        encoding: "utf8",
        env: { ...process.env, ...env },
    });
    return { code: result.status, text: result.stdout + result.stderr };
}

test("versions follow Semantic Versioning precedence", () => {
    const ordered = ["0.4.0-beta.2", "0.4.0-beta.10", "0.4.0-next.1", "0.4.0", "0.4.1-next.3", "0.4.1"];
    for (let i = 1; i < ordered.length; i++)
        assert.ok(compareVersions(parseVersion(ordered[i - 1]), parseVersion(ordered[i])) < 0, ordered[i]);
    assert.equal(parseVersion("1.2"), null);
});

test("next builds sort after what is published and before what is prepared", () => {
    assert.equal(nextVersion("0.4.0", true, 7), "0.4.1-next.7");
    assert.equal(nextVersion("0.5.0", false, 7), "0.5.0-next.7");
    assert.equal(nextVersion("0.1.0-beta.0", true, 7), "0.1.0-next.7");
});

/** A repository whose main holds version 0.4.0, with the working tree changed by the caller. */
function repository(manifest, changelog) {
    const dir = temp();
    const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: dir });
    git("init", "-q", "-b", "main");
    writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "p", version: "0.4.0" }));
    git("add", ".");
    git("commit", "-qm", "base");
    writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "p", ...manifest }));
    writeFileSync(join(dir, "CHANGELOG.md"), changelog);
    return dir;
}
const notes = "## [Unreleased]\n\n## [0.5.0] - 2026-12-22\n\n- New [thing](./a.md).\n\n[Unreleased]: x\n[0.5.0]: y\n";

test("a pull request into main must bring a documented new version", () => {
    const check = (manifest, changelog) =>
        run("check-release-version/check-release-version.mjs", ["main"], repository(manifest, changelog));
    assert.equal(check({ version: "0.5.0" }, notes).code, 0);
    assert.match(check({ version: "0.4.0" }, notes).text, /Nothing to release/);
    assert.match(check({ version: "0.3.9" }, notes).text, /lower than 0\.4\.0/);
    assert.match(check({ version: "0.6.0" }, notes).text, /no "## \[0\.6\.0\]/);
    assert.match(
        check({ version: "0.5.0" }, notes.replace("[Unreleased]\n", "[Unreleased]\n\n- Left over\n")).text,
        /still has entries/,
    );
    assert.equal(check({ version: "0.4.0", private: true }, notes).code, 0);
});

/** Runs the release plan with fake `npm` and `gh` commands. `published` undefined means the package is not on npm. */
function plan({ manifest, ref, published, release }) {
    const dir = repository(manifest, notes);
    const bin = join(dir, "bin");
    mkdirSync(bin);
    const fake = (name, body) => {
        writeFileSync(join(bin, name), `#!/bin/sh\n${body}\n`);
        chmodSync(join(bin, name), 0o755);
    };
    fake("npm", published ? `echo '${JSON.stringify(published)}'` : "echo 'npm error code E404' >&2; exit 1");
    fake("gh", release ? "echo '{}'" : "echo 'release not found' >&2; exit 1");
    const file = join(dir, "output");
    writeFileSync(file, "");
    const result = run("release-plan/release-plan.mjs", [], dir, {
        PATH: `${bin}${delimiter}${process.env.PATH}`,
        GITHUB_REF: ref,
        GITHUB_RUN_NUMBER: "7",
        GITHUB_REPOSITORY: "brio-js/p",
        GITHUB_OUTPUT: file,
        RUNNER_TEMP: dir,
    });
    const outputs = Object.fromEntries(
        readFileSync(file, "utf8").trim().split("\n").filter(Boolean).map((line) => line.split(/=(.*)/).slice(0, 2)),
    );
    return { ...result, outputs };
}
const main = "refs/heads/main";
const develop = "refs/heads/develop";

test("main releases a new version once, with notes linked to the tag", () => {
    const { outputs } = plan({ manifest: { version: "0.5.0" }, ref: main, published: ["0.4.0"] });
    assert.deepEqual([outputs.publish, outputs.github_release, outputs.tag, outputs.dist_tag], ["true", "true", "v0.5.0", "latest"]);
    assert.match(readFileSync(outputs.notes, "utf8"), /\(https:\/\/github\.com\/brio-js\/p\/blob\/v0\.5\.0\/a\.md\)/);
    const again = plan({ manifest: { version: "0.5.0" }, ref: main, published: ["0.4.0", "0.5.0"], release: true });
    assert.equal(again.outputs.publish, "false");
});

test("a version published by hand still gets its GitHub release", () => {
    const { outputs } = plan({ manifest: { version: "0.5.0" }, ref: main, published: ["0.5.0"] });
    assert.deepEqual([outputs.publish, outputs.github_release], ["false", "true"]);
});

test("develop publishes a next version without a GitHub release", () => {
    const { outputs } = plan({ manifest: { version: "0.4.0" }, ref: develop, published: ["0.4.0"] });
    assert.deepEqual([outputs.publish, outputs.github_release, outputs.version, outputs.dist_tag], ["true", "false", "0.4.1-next.7", "next"]);
});

test("private packages, unpublished packages and other branches publish nothing", () => {
    for (const options of [
        { manifest: { version: "0.5.0", private: true }, ref: main, published: ["0.4.0"] },
        { manifest: { version: "0.5.0" }, ref: develop },
        { manifest: { version: "0.5.0" }, ref: "refs/heads/feat/x", published: ["0.4.0"] },
    ]) {
        const { code, outputs } = plan(options);
        assert.deepEqual([code, outputs.publish], [0, "false"]);
    }
    assert.equal(plan({ manifest: { version: "0.5.0" }, ref: main }).code, 1);
});

test("the package check reports stray files, missing entry points and undeclared imports", () => {
    const dir = temp();
    mkdirSync(join(dir, "dist"));
    writeFileSync(join(dir, "dist/index.js"), 'import { a } from "@scope/peer/sub";\nimport "node:fs";\nexport * from "./b.js";\n' +
        '/** Reads it from `x`. */\nexport const RANGE = ">=1.0.0";\nexport function f() {\n  // from "a comment"\n}\n');
    const manifest = { name: "p", files: ["dist"], exports: { ".": "./dist/index.js" }, peerDependencies: { "@scope/peer": "1" } };
    const check = (value, files) => {
        writeFileSync(join(dir, "package.json"), JSON.stringify(value));
        writeFileSync(join(dir, "pack.json"), JSON.stringify([{ size: 1, files: files.map((path) => ({ path })) }]));
        return run("check-package/check-package.mjs", ["pack.json", "README.md"], dir);
    };
    const good = ["package.json", "README.md", "dist/index.js"];
    assert.equal(check(manifest, good).code, 0);
    assert.match(check(manifest, [...good, "secret.txt"]).text, /unexpected file: secret\.txt/);
    assert.match(check(manifest, good.slice(1, 3).slice(1)).text, /missing file: README\.md/);
    assert.match(check({ ...manifest, exports: "./dist/x.js" }, good).text, /missing file: dist\/x\.js/);
    assert.match(check({ ...manifest, peerDependencies: {} }, good).text, /imports @scope\/peer\/sub/);
});
