<p align="center">
    <a href="https://briojs.gregorium.com/"><img src="https://raw.githubusercontent.com/brio-js/.github/main/brand/covers/organization.jpg" alt="Make games with brio. A low-poly floating island where a capybara soaks in a hot spring, rendered live by BrioJS." width="100%"></a>
</p>

<p align="center">
    <strong>BrioJS is an open-source 2D and 3D game engine for the web, written in TypeScript, with zero dependencies.</strong><br>
    Friendly enough for your first line of code, fast enough for thousands of objects.
</p>

<p align="center">
    <a href="https://www.npmjs.com/package/@brio-js/core"><img src="https://img.shields.io/npm/v/@brio-js/core/latest?label=%40brio-js%2Fcore&labelColor=241c15&color=f19a32" alt="@brio-js/core on npm"></a>
    <a href="https://www.npmjs.com/package/@brio-js/xr"><img src="https://img.shields.io/npm/v/@brio-js/xr/next?label=%40brio-js%2Fxr&labelColor=241c15&color=b8436b" alt="@brio-js/xr on npm"></a>
    <a href="https://www.npmjs.com/package/@brio-js/mcp"><img src="https://img.shields.io/npm/v/@brio-js/mcp/next?label=%40brio-js%2Fmcp&labelColor=241c15&color=2f5c40" alt="@brio-js/mcp on npm"></a>
</p>

<p align="center">
    <a href="https://briojs.gregorium.com/"><strong>Website</strong></a> ·
    <a href="https://playground.briojs.gregorium.com/playground"><strong>Playground</strong></a> ·
    <a href="https://briojs.gregorium.com/#games"><strong>Demo games</strong></a> ·
    <a href="https://github.com/brio-js/core#documentation"><strong>Docs</strong></a>
</p>

## Start in a minute

**In the browser:** [open the playground](https://playground.briojs.gregorium.com/playground?template=hello-brio) and press Run. No account, nothing to install.

**In your project:** `npm install @brio-js/core`, then:

```js
import { BrioGame, BrioMesh, BrioMaterial, BrioObject3D, BrioCamera3D } from "@brio-js/core";

const game = new BrioGame({ width: 800, height: 450, container: document.body, dimension: "3d" });

game.preload(() => [BrioMesh.createBox("box"), new BrioMaterial("yuzu", { color: "#f19a32" })])
    .load(() => [
        new BrioCamera3D("camera", { position: { x: 3, y: 3, z: 5 }, clearColor: "#241c15" }),
        new BrioObject3D("hello", "box", "yuzu"),
    ])
    .update((_, dt) => {
        game.gameObjects3D.get("hello").transform.rotation.y += dt;
    });
```

## The family

<table>
    <tr>
        <td width="50%" valign="top">
            <a href="https://github.com/brio-js/core"><img src="https://raw.githubusercontent.com/brio-js/.github/main/brand/covers/core.jpg" alt="@brio-js/core" width="100%"></a><br>
            <strong><a href="https://github.com/brio-js/core">@brio-js/core</a></strong><br>
            The engine: 2D and 3D, an ECS under a friendly API, WebGL2, audio, input and save states.<br>
            <a href="https://www.npmjs.com/package/@brio-js/core">npm</a> · <a href="https://github.com/brio-js/core#documentation">Docs</a>
        </td>
        <td width="50%" valign="top">
            <a href="https://github.com/brio-js/playground"><img src="https://raw.githubusercontent.com/brio-js/.github/main/brand/covers/playground.jpg" alt="Playground" width="100%"></a><br>
            <strong><a href="https://github.com/brio-js/playground">Playground</a></strong><br>
            An IDE in a browser tab, with four demo games to play and take apart.<br>
            <a href="https://playground.briojs.gregorium.com/playground">Open it</a> · <a href="https://briojs.gregorium.com/#games">Play the demos</a>
        </td>
    </tr>
    <tr>
        <td width="50%" valign="top">
            <a href="https://github.com/brio-js/xr"><img src="https://raw.githubusercontent.com/brio-js/.github/main/brand/covers/xr.jpg" alt="@brio-js/xr" width="100%"></a><br>
            <strong><a href="https://github.com/brio-js/xr">@brio-js/xr</a></strong><br>
            Virtual reality through WebXR: your scene, once per eye. Beta.<br>
            <a href="https://www.npmjs.com/package/@brio-js/xr">npm</a> · <a href="https://github.com/brio-js/xr#quick-start">Quick start</a>
        </td>
        <td width="50%" valign="top">
            <a href="https://github.com/brio-js/mcp"><img src="https://raw.githubusercontent.com/brio-js/.github/main/brand/covers/mcp.jpg" alt="@brio-js/mcp" width="100%"></a><br>
            <strong><a href="https://github.com/brio-js/mcp">@brio-js/mcp</a></strong><br>
            The Model Context Protocol server, which connects AI agents to your game project. Beta.<br>
            <a href="https://www.npmjs.com/package/@brio-js/mcp">npm</a> · <a href="https://github.com/brio-js/mcp#set-up">Set up</a>
        </td>
    </tr>
    <tr>
        <td width="50%" valign="top">
            <a href="https://github.com/brio-js/benchmark"><img src="https://raw.githubusercontent.com/brio-js/.github/main/brand/covers/benchmark.jpg" alt="Brio Bench" width="100%"></a><br>
            <strong><a href="https://github.com/brio-js/benchmark">Brio Bench</a></strong><br>
            Six real game scenes, measured frame by frame on your own GPU.<br>
            <a href="https://bm.briojs.gregorium.com">Run it</a> · <a href="https://github.com/brio-js/benchmark#how-it-measures">How it measures</a>
        </td>
        <td width="50%" valign="top">
            <a href="https://github.com/brio-js/website"><img src="https://raw.githubusercontent.com/brio-js/.github/main/brand/covers/website.jpg" alt="Website" width="100%"></a><br>
            <strong><a href="https://github.com/brio-js/website">Website</a></strong><br>
            The landing page, with the engine running inside it.<br>
            <a href="https://briojs.gregorium.com/">Visit it</a>
        </td>
    </tr>
</table>

---

<p align="center">
    BrioJS started as an undergraduate thesis at IFPR, Campus Colombo, about teaching game development with real code.<br>
    Issues and pull requests are welcome: start with the <a href="https://github.com/brio-js/core/blob/main/CONTRIBUTING.md">contributing guide</a>.
</p>
