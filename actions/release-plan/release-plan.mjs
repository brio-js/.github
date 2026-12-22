// Decides what a push to a package repository publishes, from package.json, npm and the existing GitHub releases:
// - main: the package.json version, once, on "latest" ("next" when it has a prerelease suffix), with its tag and
//   GitHub release, whose notes come from CHANGELOG.md;
// - develop: a prerelease x.y.z-next.<run> on "next", without tag or GitHub release;
// - a private package, or a package that is not on npm yet: nothing. The first version of a package is published by a
//   maintainer, because npm can only trust the workflow of a package that exists.
// Writes the decision to $GITHUB_OUTPUT.
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { nextVersion } from "../version.mjs";

const env = process.env;
const manifest = JSON.parse(readFileSync("package.json", "utf8"));
const { name, version } = manifest;

/** The output of a command, or undefined when it fails with a message matching `missing`. Other failures throw. */
function query(command, args, missing) {
    try {
        return execFileSync(command, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    } catch (error) {
        if (missing.test(`${error.stdout}${error.stderr}`)) return undefined;
        throw error;
    }
}

function output(values) {
    const text = Object.entries(values)
        .map(([key, value]) => `${key}=${value}\n`)
        .join("");
    appendFileSync(env.GITHUB_OUTPUT, text);
    console.log(text);
    process.exit(0);
}

function nothing(reason) {
    console.log(`::notice::${reason}`);
    output({ publish: false, github_release: false });
}

/** The section of `released` in CHANGELOG.md, with relative links pointed at the tag. */
function releaseNotes(released, tag) {
    const lines = readFileSync("CHANGELOG.md", "utf8").split("\n");
    const start = lines.findIndex((line) => line.startsWith(`## [${released}]`));
    if (start === -1) throw new Error(`CHANGELOG.md has no "## [${released}]" section: add it before releasing.`);
    const end = lines.findIndex((line, i) => i > start && (/^## /.test(line) || /^\[[^\]]+\]: /.test(line)));
    const base = `https://github.com/${env.GITHUB_REPOSITORY}/blob/${tag}/`;
    const notes = lines
        .slice(start + 1, end === -1 ? undefined : end)
        .join("\n")
        .trim()
        .replace(/\]\(\.\//g, `](${base}`);
    if (!notes) throw new Error(`The "## [${released}]" section of CHANGELOG.md is empty.`);
    return `${notes}\n`;
}

if (manifest.private) nothing(`${name} is private: nothing to release.`);

const versions = query("npm", ["view", name, "versions", "--json"], /E404/);
const published = versions === undefined ? undefined : [JSON.parse(versions)].flat();

if (env.GITHUB_REF === "refs/heads/develop") {
    if (!published) nothing(`${name} is not on npm yet: a maintainer publishes its first version.`);
    const next = nextVersion(version, published.includes(version), env.GITHUB_RUN_NUMBER);
    // A re-run of the same workflow run has the same number
    output({ publish: !published.includes(next), github_release: false, version: next, dist_tag: "next" });
}

if (env.GITHUB_REF !== "refs/heads/main") nothing(`${env.GITHUB_REF} releases nothing: only main and develop do.`);
if (!published) {
    console.log(`::error::${name} is not on npm yet: a maintainer publishes its first version (see README.md of brio-js/.github).`);
    process.exit(1);
}
const tag = `v${version}`;
const hasRelease = query("gh", ["release", "view", tag, "--json", "tagName"], /not found/i) !== undefined;
const publish = !published.includes(version);
if (!publish && hasRelease) nothing(`${name}@${version} is already on npm and on GitHub.`);
const notes = join(env.RUNNER_TEMP, "release-notes.md");
writeFileSync(notes, releaseNotes(version, tag));
output({
    publish,
    github_release: !hasRelease,
    version,
    tag,
    dist_tag: version.includes("-") ? "next" : "latest",
    notes,
});
