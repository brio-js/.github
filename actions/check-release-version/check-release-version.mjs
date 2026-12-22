// Fails a pull request into main that would not release a new version. Every merge into main of a package repository
// is a release (see .github/workflows/package-release.yml). The version in package.json must be greater than the one
// on main, must have no tag yet, and must have its own dated section and link in CHANGELOG.md, with [Unreleased] left
// empty. A package marked "private" never releases, so nothing is required of it.
//
// Usage: node check-release-version.mjs [base-ref=origin/main]
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { compareVersions, parseVersion } from "../version.mjs";

const base = process.argv[2] ?? "origin/main";
const errors = [];
const manifest = JSON.parse(readFileSync("package.json", "utf8"));
const { name, version } = manifest;

if (manifest.private) {
    console.log(`${name} is private: merging releases nothing.`);
    process.exit(0);
}

function git(...args) {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
}

/** The public version on the base ref; undefined when it has no manifest or a private one. */
function baseVersion() {
    try {
        const onBase = JSON.parse(git("show", `${base}:package.json`));
        return onBase.private ? undefined : onBase.version;
    } catch {
        return undefined;
    }
}

const released = baseVersion();
const next = parseVersion(version);
const current = released === undefined ? null : parseVersion(released);
if (!next) errors.push(`package.json has "${version}", which is not a semantic version.`);
else if (released !== undefined && !current)
    errors.push(`${base} has version "${released}", which is not a semantic version.`);
else if (current && compareVersions(next, current) < 0)
    errors.push(`package.json has ${version}, lower than ${released} on ${base}.`);
else if (current && compareVersions(next, current) === 0)
    errors.push(
        `Nothing to release: package.json still has ${version}, as on ${base}. Every merge into main is a release, ` +
            `so bump the version first (npm version <x.y.z> --no-git-tag-version on develop).`,
    );
else {
    if (git("tag", "--list", `v${version}`) !== "") errors.push(`The tag v${version} already exists.`);
    const changelog = readFileSync("CHANGELOG.md", "utf8").split("\n");
    const escaped = version.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (!changelog.some((line) => new RegExp(`^## \\[${escaped}\\] - \\d{4}-\\d{2}-\\d{2}$`).test(line)))
        errors.push(`CHANGELOG.md has no "## [${version}] - <yyyy-mm-dd>" section.`);
    if (!changelog.some((line) => line.startsWith(`[${version}]: `)))
        errors.push(`CHANGELOG.md has no "[${version}]: " link at the bottom.`);
    const start = changelog.indexOf("## [Unreleased]");
    if (start !== -1) {
        const end = changelog.findIndex(
            (line, i) => i > start && (line.startsWith("## ") || /^\[[^\]]+\]: /.test(line)),
        );
        if (changelog.slice(start + 1, end === -1 ? undefined : end).join("").trim() !== "")
            errors.push(`[Unreleased] in CHANGELOG.md still has entries: move them to [${version}].`);
    }
}

if (errors.length > 0) {
    console.error(errors.map((error) => `- ${error}`).join("\n"));
    process.exit(1);
}
console.log(`Releases ${name} ${version} (main has ${released ?? "no public version"}).`);
