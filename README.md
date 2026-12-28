![Icono — Design icons that belong together. A selection of interface and botanical icons from Kare and Filiz.](docs/icono.png)

# Icono

Icono is an agent skill for designing SVG icon families. It records decisions about the grid, shapes, colors, and visual weight so your next icon fits the set you already have.

Your coding agent draws the SVGs. A local TypeScript CLI checks the files and renders them side by side at **16, 24, 32, and 48 px** on light and dark backgrounds. The CLI needs no API key or model server.

## Install the standalone skill

Choose the GitHub repository `myenen/icono` and the subdirectory [skill](skill/) in your skill installer. For a manual install, copy that directory as `icono/` into the agent's skills directory. Its root must contain [SKILL.md](skill/SKILL.md). The skill contains instructions, reference artwork and JSON data. Installation requires no package manager or registry access once the files are available.

The optional [CLI](cli/) provides automated validation, generation and rendering. It lives alongside the skill in the repository. The standalone skill can design icons and review sources without it. It reports unavailable automated checks explicitly. For CLI commands below, first complete [CLI setup](#run-your-first-audit).

## Start with an app description

Describe the product instead of listing icons. The skill maps roles, screens, actions and states to an icon set. The local transport shortcut works from a bundled library of 34 concepts in three styles with English and Turkish keyword matching.

![24 icons for freight tracking, from navigation to delivery exceptions](examples/transport/preview/transport.png)

After setup, run these commands from the repository root.

```sh
node cli/icono.ts plan "Yolcu taşımacılığı uygulaması"
node cli/icono.ts app my-transport "Taşımacılık uygulaması"
node cli/icono.ts app my-fleet "Freight fleet with proof of delivery"
```

Open `my-transport/preview/index.html` locally to search and download icons. A general transport brief assumes road freight (24 icons). Passenger service uses 18 icons. Use `--type mixed` for both. Existing directories are protected. See the [example plan](examples/transport/app-plan.json) and [app workflow](skill/references/apps.md) for other domains and custom requirements.

## Style commands

![Thin transport icons](examples/transport-outline/preview/transport.png)

Try `$icono transportation --style outline --stroke 1.5 --color mono` with the agent. From the repository root, the equivalent CLI workflow uses these commands.

```sh
node cli/icono.ts app thin transportation --style outline --stroke 1.5 --color mono
node cli/icono.ts restyle thin heavier --stroke 2 --corners rounded
node cli/icono.ts app filled transportation --style solid --color '#162B44'
```

The [style guide](skill/references/commands.md) covers named weights, sharp joins, opacity, icon counts, packs and agent-drawn styles. Open `thin/preview/index.html` to adjust the preview stroke width. SVG downloads keep the original settings.

## Before drawing

For an open-ended brief, the agent asks up to three questions, including which style pack to use. Choose Orbit, Grid, Nature, another compatible [pack](docs/packs.png), or a custom style. Each pack sets the rendering style and visual character. It waits for your answer before drawing. Give preferences up front or say “you decide” to skip the questions. Direct CLI commands remain noninteractive.

## Eco mode

The skill starts with one design direction and revises only affected icons. For a compact response, run `node cli/icono.ts preview examples/kare --eco` after setup. The CLI checks every icon, saves the full audit and contact sheet, and adds a compact 24 px preview. Use `audit examples/kare --eco` for a read-only check. Omit `--eco` for the original full JSON output. Ask for alternatives or deeper review when needed.

## Style packs and visual metaphors

![Twelve Icono packs, each showing home, mail and privacy](docs/packs.png)

Version 0.3 includes [12 style packs](skill/assets/packs), each with three reference SVGs, design DNA, construction rules, and a visual signature. After installing the dependencies, try these commands from the repository root.

```sh
node cli/icono.ts packs
node cli/icono.ts catalog my-catalog
node cli/icono.ts init my-orbit orbit-demo --pack orbit --samples
node cli/icono.ts preview my-orbit
node cli/icono.ts metaphors privacy browser tracking
```

Omit `--samples` to start with an empty manifest. The agent draws new concepts. The CLI checks measurable properties such as curve counts, diagonal edges, and grid alignment. The [pack guide](skill/references/packs.md) explains how to judge a signature visually.

Compare [five privacy symbols](examples/privacy/preview/contact-sheet.png) and [their intended uses](examples/privacy/reports/visual-review.md). The local library ranks alternatives for privacy, home, mail, growth, save and focus by English keyword matches. For other concepts, the skill guides the agent through proposing and comparing new alternatives.

## Compare three design directions

![Minimal, premium and friendly treatments of home, search, folder, mail and user at 64 and 16 px](examples/directions/preview/directions.png)

Version 0.2 adds design DNA v2, pilot comparisons, optical measurements, and before-and-after review. Existing v1 collections still work. Try the included examples after installing dependencies.

```sh
node cli/icono.ts compare examples/directions
node cli/icono.ts review examples/revision/before examples/directions/minimal
```

The [revision sheet](examples/directions/minimal/preview/revision.png) shows the original on the left and the revised icons on the right. Read the [review notes](examples/directions/reports/visual-review.md) for the decisions behind the changes.

To start a new comparison, run `node cli/icono.ts directions my-pilots demo`. Ask the agent to draw the same one to five concepts in each new directory and populate the manifests before running `compare my-pilots`. The [workflow guide](skill/references/directions.md) explains the design fields, thresholds, and review process.

## Explore the examples

| Collection | Style | Preview | Source |
| --- | --- | --- | --- |
| Kare | 24 geometric interface icons in duotone | [View the set](examples/kare/preview/kare.png) | [SVGs](examples/kare/icons/duotone) |
| Filiz | 12 botanical and nature icons in duotone | [View the set](examples/filiz/preview/filiz.png) | [SVGs](examples/filiz/icons/duotone) |
| Reference pack | 5 rounded outline icons | [Compare sizes](examples/reference-pack/preview/contact-sheet.png) | [SVGs](examples/reference-pack/icons/outline) |

After cloning, open `examples/filiz/preview/index.html` or `examples/kare/preview/index.html` in a browser to try different colors, sizes, and backgrounds. Click an icon to download its original SVG.

## Run your first audit

Use Node.js 24 or later and npm. Run these commands from the repository root.

```sh
git clone https://github.com/myenen/icono.git
cd icono
npm ci --prefix cli --ignore-scripts
node cli/icono.ts audit examples/filiz
node cli/icono.ts preview examples/filiz
```

For offline CLI setup, use an existing checkout and run `npm ci --offline --prefix cli --ignore-scripts --no-fund` with a populated npm cache for your OS and architecture. An empty cache cannot supply the CLI dependencies. Keep the repository layout intact because the CLI reads the skill assets. The CLI manifest and lockfile remain available for independent dependency review.

The audit prints a JSON report. A successful preview writes [the contact sheet](examples/filiz/preview/contact-sheet.png) and [the audit report](examples/filiz/reports/audit.json) inside the collection.

## Design with an agent

Point your coding agent to [skill/SKILL.md](skill/SKILL.md). If you configured the CLI, give the agent its local entry point. For example, from the checkout root use `node cli/icono.ts` followed by the arguments in the guides.

Try this prompt from the repository root.

> Read skill/SKILL.md and create a new duotone set in garden-icons for a gardening app. Start with a leaf, a sprout, a flower, a pine tree, and an acorn. Use organic curves and one color at two opacities. Show me the five icons at 16 and 24 px before expanding the set.

To extend a collection, name the source and the constraints you want to preserve.

> Read skill/SKILL.md and add a fern and a cactus to garden-icons. Match the existing design rules, preserve the original SVGs, update the manifest, and show the complete set on both backgrounds.

The skill and its guides are in English. Give the agent a brief in your preferred language. The Kare and Filiz examples retain their original Turkish labels.

## Start a collection manually

Choose a new directory for each collection. These commands create the project files and empty icon directories.

```sh
# Rounded outline
node cli/icono.ts init my-icons my-icons

# Organic duotone with a botanical motif guide
node cli/icono.ts init garden-icons garden-icons --theme botanical
```

1. Review `icon-system.json` for the canvas, safe area, style, and color settings.
2. Draw each SVG in `icons/<style>/` and add its ID, family, and file path to `manifest.json`. For themed sets, include a motif and a short description of the distinctive silhouette. See the [Filiz manifest](examples/filiz/manifest.json).
3. Run `node cli/icono.ts preview garden-icons` after adding at least one icon. Check whether similar shapes remain distinct at small sizes.

## What gets checked

The CLI supports **one style per collection**. Outline uses inherited strokes with rounded or sharp joins. Solid uses a single closed compound path. Duotone uses two filled paths with a shared color and a lower opacity on the secondary layer. See the [SVG rules](skill/references/review.md) for the supported subset.

Automated checks cover the project schemas, duplicate IDs, file paths, allowed SVG elements and attributes, bounds, layer order, and non-empty renders. The agent or designer reviews optical balance, meaning, and family resemblance. Independent two-tone colors still require manual review.

Exit codes are `0` for success, `1` for validation errors, and `2` for usage or runtime errors.

## Tests

```sh
node --test tests/*.test.mjs
```

## License

Icono is licensed under the [MIT License](LICENSE).
