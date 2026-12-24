// Renders covers/<id>.jpg from covers.html, and logo.png from logo.svg. Needs Playwright, a Chromium and a network
// connection for the fonts: node brand/render.mjs [id ...]
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = fileURLToPath(new URL(".", import.meta.url));
const types = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "text/javascript",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
};

const server = createServer(async (request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, "http://localhost").pathname));
    try {
        const body = await readFile(join(root, path));
        response
            .writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" })
            .end(body);
    } catch {
        response.writeHead(404).end();
    }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const address = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
try {
    const only = process.argv.slice(2);
    const page = await browser.newPage({
        viewport: { width: 1280, height: 720 },
        deviceScaleFactor: 1.5,
    });
    await page.goto(`${address}/covers.html`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    for (const family of ["Fraunces", "Bricolage Grotesque", "JetBrains Mono"]) {
        const loaded = await page.evaluate(
            (name) =>
                [...document.fonts].some((f) => f.family.includes(name) && f.status === "loaded"),
            family,
        );
        if (!loaded)
            throw new Error(`The font ${family} did not load: the covers would use another one.`);
    }
    for (const cover of await page.locator(".cover").all()) {
        const id = await cover.getAttribute("id");
        if (only.length && !only.includes(id)) continue;
        await cover.screenshot({
            path: join(root, "covers", `${id}.jpg`),
            type: "jpeg",
            quality: 92,
        });
        console.log(`covers/${id}.jpg`);
    }
    const logo = await browser.newPage({ viewport: { width: 512, height: 512 } });
    await logo.goto(`${address}/logo.svg`);
    await logo.screenshot({ path: join(root, "logo.png"), omitBackground: true });
} finally {
    await browser.close();
    server.close();
}
