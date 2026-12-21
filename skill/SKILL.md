---
name: icono
description: Create an SVG icon set from an app description, including logistics and passenger transport. Design, extend, convert or audit icon families, themed collections and style packs. Skip logos and general illustrations.
license: MIT
---

# Icono

Work in the user's language. **Default to Eco** unless the user asks for alternatives or deeper review. Honor explicit scope, sizes and deliverables.

## Ask before drawing

For an interactive new collection or an unspecified redesign, check the brief, flags, prior answers, chosen pack and existing DNA first. Ask only about missing decisions that materially affect the result. Before creating files, running `app` or drawing pilots, ask up to three short questions together in the user's language and wait for their reply.

1. If the domain is ambiguous, clarify the use case (e.g. freight, passengers, or both).
2. Ask about rendering (outline, solid, or duotone).
3. Ask about character (minimal and geometric, soft and rounded, or bold and angular). For a known outline style, offer stroke weights if useful.

Recommend one choice per question. Accept free text or “you decide”. Treat a named pack as a style and character choice. Once answered, use sensible defaults for minor details, record choices in the new DNA and proceed without another confirmation. Clarify incompatible choices before drawing.

Skip questions for complete briefs, delegated choices, unattended runs, audits and matching an existing set. Respect requests to skip questions or to interview first. Direct CLI commands stay noninteractive.

## Production

- Use one direction, one or two relevant references, and at most one automatic revision in Eco. Skip unsolicited variants and catalogs. Reuse existing files and decisions. Edit only affected icons.
- Locate the collection outside this skill. Read its DNA once and query relevant manifest entries. Preserve existing DNA and sources. For extensions, check IDs, aliases and original hashes locally.
- For style flags, thin or bold lines, single-color icons and restyling, follow [style commands](references/commands.md).
- When the user wants icons for an app without a list, use [app briefs](references/apps.md) to infer the set and generate it. The transport shortcut includes validation and preview.
- For new sets, initialize DNA and a manifest. Draw the requested SVGs yourself. For large briefs, start with up to five representative concepts. Keep any requested approval checkpoint.
- Read only the relevant section when needed. Use [design](references/design.md) for conventions or authorized profile inference, [packs](references/packs.md) for metaphors and signatures, [themes](references/themes.md) for subjects, [styles](references/styles.md) for conversion or requested export, and [review](references/review.md) for SVG constraints.
- Use Node 24+. Set SKILL to this directory and SET to the collection. Install missing dependencies once with `npm ci --prefix "$SKILL" --ignore-scripts --no-audit --no-fund`.
- Run `node "$SKILL/scripts/icono.ts" preview "$SET" --eco` once per batch. It includes validation. For read-only audits use `audit "$SET" --eco` instead. Inspect only affected details. Prefer the compact preview (`preview/eco.png`) for visual review. Zoom in for flagged details or when requested. Recheck after edits.
- For explicit alternatives or thorough critique use [directions](references/directions.md). Keep the user's requested count. Limit automatic revisions to two in deeper review.
- Report changed files, blockers and skipped checks briefly. Link reports instead of pasting SVG or JSON. Never claim unperformed checks or release with blocking errors.
