// Checks the output of `npm pack --dry-run --json` for the package in the current directory:
// - every file is in dist/, in one of the folders listed in "files", or named on the command line, and every named
//   file is present;
// - every entry point of "exports" and "bin" is in the package;
// - every bare import of the shipped JavaScript is a declared dependency, a peer dependency, a Node.js built-in or
//   the package itself, so a package with zero runtime dependencies keeps that promise.
//
// Usage: node check-package.mjs <pack.json> <allowed file>...
import { readFileSync } from "node:fs";
import { isBuiltin } from "node:module";

const [packPath, ...named] = process.argv.slice(2);
const manifest = JSON.parse(readFileSync("package.json", "utf8"));
const data = JSON.parse(readFileSync(packPath, "utf8"));
// npm 10 prints an array, npm 11 and later an object keyed by package name
const pack = Array.isArray(data) ? data[0] : Object.values(data)[0];
const files = pack.files.map((file) => file.path);
const errors = [];

const allowed = new Set(["package.json", ...named]);
const folders = ["dist", ...(manifest.files ?? []).filter((entry) => !/[.*!]/.test(entry))];
for (const file of files) {
    if (!allowed.has(file) && !folders.some((folder) => file.startsWith(`${folder}/`)))
        errors.push(`unexpected file: ${file}`);
}

/** Every "./path" string of an exports or bin value. */
function targets(value) {
    if (typeof value === "string") return [value.replace(/^\.\//, "")];
    if (value && typeof value === "object") return Object.values(value).flatMap(targets);
    return [];
}
const required = new Set([...named, ...targets(manifest.exports), ...targets(manifest.bin)]);
for (const file of required) {
    if (!files.includes(file)) errors.push(`missing file: ${file}`);
}

const declared = new Set([
    manifest.name,
    ...Object.keys(manifest.dependencies ?? {}),
    ...Object.keys(manifest.peerDependencies ?? {}),
    ...Object.keys(manifest.optionalDependencies ?? {}),
]);
for (const file of files.filter((path) => /\.m?js$/.test(path))) {
    const text = readFileSync(file, "utf8");
    for (const [, specifier] of text.matchAll(
        /^(?:import|export)\s*(?:[\w$\s{},*]+?\bfrom\s*)?["']([^"']+)["']/gm,
    )) {
        if (specifier.startsWith(".") || isBuiltin(specifier)) continue;
        const parts = specifier.split("/");
        const name = specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
        if (!declared.has(name)) errors.push(`${file} imports ${specifier}, which package.json does not declare`);
    }
}

if (errors.length > 0) {
    console.error(errors.map((error) => `- ${error}`).join("\n"));
    process.exit(1);
}
console.log(`${manifest.name}: ${files.length} files, ${pack.size} bytes packed`);
