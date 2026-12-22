// Semantic Versioning helpers shared by the release actions.

/** Parses `x.y.z` or `x.y.z-pre.release`; null when the text is not a version. */
export function parseVersion(text) {
    const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(text);
    if (!match) return null;
    return {
        core: [Number(match[1]), Number(match[2]), Number(match[3])],
        pre: match[4]?.split(".") ?? [],
    };
}

/** Semantic Versioning precedence: negative when `a` comes before `b`. */
export function compareVersions(a, b) {
    for (let i = 0; i < 3; i++) if (a.core[i] !== b.core[i]) return a.core[i] - b.core[i];
    // A version without a prerelease suffix comes after any of its prereleases
    if (a.pre.length === 0 || b.pre.length === 0) return b.pre.length - a.pre.length;
    for (let i = 0; i < Math.min(a.pre.length, b.pre.length); i++) {
        const x = a.pre[i];
        const y = b.pre[i];
        if (x === y) continue;
        const xNumeric = /^\d+$/.test(x);
        const yNumeric = /^\d+$/.test(y);
        if (xNumeric && yNumeric) return Number(x) - Number(y);
        if (xNumeric !== yNumeric) return xNumeric ? -1 : 1;
        return x < y ? -1 : 1;
    }
    return a.pre.length - b.pre.length;
}

/**
 * The version of a `next` build. A manifest version that is not on npm yet is the one being prepared, so its
 * prereleases come before it (0.5.0 gives 0.5.0-next.12). Once it is published, prereleases of the same number would
 * sort before the published version, so they belong to the following patch (0.4.0 gives 0.4.1-next.12).
 *
 * @param version The version in package.json
 * @param published Whether that version is already on npm
 * @param run Number that grows with every build
 */
export function nextVersion(version, published, run) {
    const parsed = parseVersion(version);
    if (!parsed) throw new Error(`"${version}" is not a semantic version`);
    const [major, minor, patch] = parsed.core;
    const target = published && parsed.pre.length === 0 ? patch + 1 : patch;
    return `${major}.${minor}.${target}-next.${run}`;
}
