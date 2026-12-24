// The cover of every README, from one template. render.mjs turns each one into covers/<id>.jpg.
const capture = (name) => `./captures/${name}.webp`;

/** Capibrio, the capybara of BrioJS (the drawing of src/mascot.ts in the website), looking over an edge. */
function capybara({ headset = false } = {}) {
    const hat = `<circle cx="196" cy="13" r="13" fill="#f19a32"/><path fill="#7fa36a" d="M197 0 C201 -8 211 -9 215 -5 C210 0 203 2 197 0 Z"/>`;
    const visor = `<path fill="#241c15" d="M150 40 L188 36 L188 50 L151 56 Z"/><rect x="184" y="29" width="50" height="34" rx="11" fill="#fbf6ec"/><path fill="none" stroke-width="3.4" d="M193 40 H223"/>`;
    return `<svg class="capy${headset ? " raised" : ""}" viewBox="138 -12 118 112" stroke="#241c15" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round">
        <path fill="#7d4a29" d="M174 36 C166 24 172 13 181 14 C189 15 190 27 185 35 Z"/>
        <path fill="#a8683a" d="M150 62 C152 40 172 26 200 26 C222 26 238 36 242 54 C246 70 240 86 224 90 C206 94 184 96 168 92 C156 88 149 76 150 62 Z"/>
        <path fill="#6d3f23" d="M216 30 C232 34 242 44 243 57 C244 70 238 82 226 87 C224 70 222 48 216 30 Z"/>
        <ellipse cx="237" cy="56" rx="2" ry="1.4" fill="#241c15"/>
        ${headset ? visor : `<circle cx="205" cy="46" r="2.6" fill="#241c15"/>${hat}`}
    </svg>`;
}

const frame = (inner, { capy, tag } = {}) =>
    `<div style="position:relative;width:100%">${capy ? capy : ""}<div class="frame"><div class="clip">${inner}</div>${
        tag ? `<span class="tag" style="left:16px;bottom:16px">${tag}</span>` : ""
    }</div></div>`;
const grid = (tiles, height) =>
    `<div class="grid" style="--tile-height:${height}px">${tiles
        .map(
            ([image, title]) =>
                `<div class="tile"><img src="${capture(image)}" alt=""><span>${title}</span></div>`,
        )
        .join("")}</div>`;
const dots = `<div class="dots"><i></i><i></i><i></i></div>`;
const island = `<div class="sunset"><img src="${capture("island")}" alt="" style="height:404px;object-fit:cover"></div>`;

const COVERS = [
    {
        id: "organization",
        accent: "#f19a32",
        accentText: "#a8683a",
        title: ["Make games", "with brio"],
        lead: "An open-source 2D and 3D game engine for the web, and everything around it: VR, AI agents, an IDE in the browser and real benchmarks.",
        art: frame(island, { tag: "Rendered live by BrioJS · WebGL2" }),
    },
    {
        id: "core",
        module: "@brio-js/core",
        accent: "#f19a32",
        accentText: "#a8683a",
        onAccent: "#241c15",
        title: ["2D, 3D and", "zero dependencies"],
        size: 62,
        lead: "A web game engine in TypeScript. Friendly enough for your first line of code, fast enough for thousands of objects.",
        command: "npm i @brio-js/core",
        art: grid(
            [
                ["game-lumen-vigil", "Lumen Vigil"],
                ["game-araucaria-run", "Araucária Run"],
                ["game-prism-stack", "Prism Stack"],
                ["game-comet-garden", "Comet Garden"],
            ],
            188,
        ),
    },
    {
        id: "xr",
        module: "@brio-js/xr",
        accent: "#b8436b",
        title: ["Step inside", "your game"],
        lead: "Virtual reality for BrioJS through WebXR. The scene you already have, once per eye, with a real head pose.",
        command: "npm i @brio-js/xr@next",
        art: `<div style="position:relative;width:100%">${capybara({ headset: true })}<div class="visor"><div class="eye sunset"><i></i></div><div class="eye right sunset"><i></i></div></div></div>`,
    },
    {
        id: "mcp",
        module: "@brio-js/mcp",
        accent: "#2f5c40",
        title: ["Your agent,", "meet your game"],
        size: 66,
        lead: "The Model Context Protocol server of BrioJS. It answers from the engine your project really has installed.",
        command: "npm i -D @brio-js/mcp@next",
        art: frame(
            `<div class="terminal">${dots}<span class="d">&gt;</span> Which engine does this game use?

<span class="g">●</span> brio_project_info
<span class="d">{</span>
  <span class="k">"name"</span>: <span class="s">"my-game"</span>,
  <span class="k">"core"</span>: { <span class="k">"version"</span>: <span class="s">"0.4.0"</span> },
  <span class="k">"mcp"</span>: { <span class="k">"version"</span>: <span class="s">"0.1.0-beta.0"</span> },
  <span class="k">"packages"</span>: [ <span class="d">…</span> ]
<span class="d">}</span></div>`,
            { capy: capybara() },
        ),
    },
    {
        id: "playground",
        module: "playground",
        accent: "#2c7a7b",
        title: ["Open a tab,", "make a game"],
        lead: "An in-browser IDE for BrioJS: a real editor, your assets, a console and four demo games to take apart. No account.",
        art: frame(`<img src="${capture("playground")}" alt="">`, { capy: capybara() }),
    },
    {
        id: "website",
        module: "website",
        accent: "#dc5a2a",
        title: ["Where BrioJS", "says hello"],
        size: 68,
        lead: "The landing page: the story, a live WebGL2 scene and code that runs next to its source.",
        art: frame(
            `<div class="bar">${dots}briojs.gregorium.com</div><img src="${capture("website")}" alt="">`,
            { capy: capybara() },
        ),
    },
    {
        id: "benchmark",
        module: "benchmark",
        accent: "#7a4fa3",
        title: ["Real scenes,", "honest numbers"],
        size: 68,
        lead: "Six complete game scenes, measured frame by frame on your own GPU and exported as JSON.",
        art: grid(
            [
                ["bench-village", "Hearthvale"],
                ["bench-kingdom", "Kingdom"],
                ["bench-graveyard", "Hollow Vigil"],
                ["bench-vault", "Emberhold"],
                ["bench-tidewater", "Tidewater"],
                ["bench-sprites", "Sprite Storm"],
            ],
            124,
        ),
    },
    {
        id: "dot-github",
        module: ".github",
        accent: "#7c6b5a",
        title: ["One toolbox,", "every repo"],
        lead: "The shared workflows, templates and brand of the BrioJS organization.",
        art: frame(
            `<div class="terminal">${dots}<span class="d"># .github/workflows/ci.yml</span>
<span class="k">jobs</span>:
  <span class="k">package</span>:
    <span class="k">uses</span>: <span class="s">brio-js/.github/…/package-check.yml</span>

<span class="g">✓</span> type check   <span class="g">✓</span> tests   <span class="g">✓</span> build
<span class="g">✓</span> browser      <span class="g">✓</span> release</div>`,
            { capy: capybara() },
        ),
    },
];

const underline = `<svg viewBox="0 0 300 16" preserveAspectRatio="none"><path d="M3 11 C60 2 130 3 180 8 S270 12 297 5" fill="none" stroke="var(--accent)" stroke-width="6" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;

document.body.innerHTML = COVERS.map(
    (
        c,
    ) => `<section class="cover" id="${c.id}" style="--accent:${c.accent};${c.accentText ? `--accent-text:${c.accentText};` : ""}${c.onAccent ? `--on-accent:${c.onAccent}` : ""}">
        <div class="text">
            <div class="brand"><img src="./logo.svg" alt="">BrioJS${c.module ? `<span class="module">${c.module}</span>` : ""}</div>
            <h1 style="${c.size ? `font-size:${c.size}px` : ""}">${c.title[0]}<br><em>${c.title[1]}${underline}</em>.</h1>
            <p class="lead">${c.lead}</p>
            ${c.command ? `<div class="command"><b>$</b>${c.command}</div>` : ""}
        </div>
        <div class="art">${c.art}</div>
    </section>`,
).join("");
