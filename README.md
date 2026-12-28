![Icono interface and botanical icons](docs/icono.png)

# Icono

Design consistent SVG icon families from an app description, extend an existing set or review icons at small sizes. Icono records grid, shape, color and stroke decisions so new icons match the originals.

## Install

Give your agent this prompt:

> Install Icono from https://github.com/myenen/icono using the repository root as the skill directory and icono as the installed name.

[SKILL.md](SKILL.md) lives at the repository root on `main`. If your installer asks for a path, enter `.`. The Codex GitHub installer script requires an explicit path and name for root installs.

```sh
python3 "${CODEX_HOME:-$HOME/.codex}/skills/.system/skill-installer/scripts/install-skill-from-github.py" --url https://github.com/myenen/icono --path . --name icono
```

For manual installation, download the [main ZIP](https://github.com/myenen/icono/archive/refs/heads/main.zip), extract it and place the extracted folder in your agent’s skills directory as `icono`. Check that `icono/SKILL.md` exists. The skill works offline once installed and needs no package manager.

## Try it

> Use $icono to design a set for a freight tracking app. Ask me about the style before drawing.

> Create 12 single-color outline icons for a passenger app with thin 1.5 px strokes and rounded corners.

> Draw a leaf, sprout, flower, pine tree and acorn in the Nature duotone style.

For open briefs, Icono asks up to three questions about the app, style pack and visual details. Give a complete brief or say “you decide” to skip the questions. Eco mode keeps the first pass to one direction.

## Choose a style

![Twelve Icono style packs](docs/packs.png)

Explore the [style packs](references/packs.md), [style commands](references/commands.md) and [app workflow](references/apps.md). The transport library covers 34 concepts in outline, solid and duotone.

## Offline Python tools

Python 3.9+ can run the bundled tools directly with the standard library. From the repository root, choose new output names for each run.

```sh
python3 -BS scripts/generate.py freight --type freight --weight light
python3 -BS scripts/validate.py freight
python3 -BS scripts/style.py freight revised --stroke 2 --color '#1367CC'
python3 -BS scripts/preview.py revised gallery.html
```

Open the generated HTML locally to search in English or Turkish, switch between 16, 24, 32 and 48 px, and download individual SVGs. The gallery embeds the icons and works offline.

Use `--type mixed --driver --proof` for all 34 transport icons. Choose `--style outline`, `solid` or `duotone` during generation. Restyling preserves the original geometry and writes a new directory. For a custom collection, use `python3 -BS scripts/generate.py garden --init garden --pack nature` and have the agent draw the requested subjects before validation.

The [offline workflow](references/review.md#standalone-workflow) also covers manual operation without Python. Run the tests with `python3 -BS -m unittest discover -s tests`.

## Optional CLI

The [cli branch](https://github.com/myenen/icono/tree/cli) includes the TypeScript tools, tests, examples and setup instructions for automated audits, previews and galleries. Use it for PNG sheets, optical metrics and pack signature checks. Python validation covers structure and styling. Visual review remains essential.

## License

[MIT](LICENSE)
