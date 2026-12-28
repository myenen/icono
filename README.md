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

## Optional CLI

The [cli branch](https://github.com/myenen/icono/tree/cli) includes the TypeScript tools, tests, examples and setup instructions for automated audits, previews and galleries. The standalone skill uses [manual review](references/review.md#standalone-workflow) when those tools are unavailable.

## License

[MIT](LICENSE)
