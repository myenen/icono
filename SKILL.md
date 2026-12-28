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
2. Ask explicitly which **style pack** to use when the look is open. Offer three compatible names with a short visual cue and rendering style. With no constraints, start with Orbit (circular outline), Grid (stepped duotone) and Nature (leaf-shaped duotone). For outline offer Orbit, Ink and Pebble. For duotone offer Grid, Nature and Kare. Include a custom option and offer to show all 12 [packs](references/packs.md#choose-a-pack). For solid, use custom geometry because no preset is solid.
3. Ask about a remaining decision only if useful, such as stroke weight for outline. For a custom style, ask for rendering and character if missing. Avoid asking for a separate rendering choice alongside a pack that already defines it.

Recommend one choice per question. Accept any pack name, free text or “you decide”. A named pack settles rendering and character. Preserve explicit constraints and clarify incompatible choices. Copy the selected pack DNA into the new project or use the optional CLI. Use sensible defaults for minor details and proceed without another confirmation.

Skip questions for complete briefs, delegated choices, unattended runs, audits and matching an existing set. Respect requests to skip questions or to interview first. Direct CLI commands stay noninteractive. CLI examples in the guides show arguments for the optional tool.

## Production

- Use one direction, one or two relevant references, and at most one automatic revision in Eco. Skip unsolicited variants and catalogs. Reuse existing files and decisions. Edit only affected icons.
- Locate the collection outside this skill. Read its DNA once and query relevant manifest entries. Preserve existing DNA and sources. For extensions, check IDs, aliases and original hashes locally.
- For style flags, thin or bold lines, single-color icons and restyling, follow [style commands](references/commands.md).
- When the user wants icons for an app without a list, use [app briefs](references/apps.md) to infer the set and generate it. Use the transport library when its scope fits.
- For new sets, initialize DNA and a manifest. Draw any missing SVGs yourself. For large briefs, start with up to five representative concepts. Keep any requested approval checkpoint.
- Read only the relevant section when needed. Use [design](references/design.md) for conventions or authorized profile inference, [packs](references/packs.md) for metaphors and signatures, [themes](references/themes.md) for subjects, [styles](references/styles.md) for conversion or requested export, and [review](references/review.md) for SVG constraints.
- With Python 3.9+, use the [offline tools](references/review.md#standalone-workflow) for generation, same-style edits, validation and HTML previews. Otherwise use the manual fallback there. Do not install dependencies or fetch tools automatically.
- When the optional Icono CLI is already available, follow the [local review guide](references/review.md). Use one Eco preview per batch, or a read-only audit for inspection. Review generated images only after a successful run. Recheck edits.
- For explicit alternatives or thorough critique use [directions](references/directions.md). Keep the user's requested count. Limit automatic revisions to two in deeper review.
- Report changed files, blockers and skipped checks briefly. Link reports instead of pasting SVG or JSON. Never claim unperformed checks or release with blocking errors.
