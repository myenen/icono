---
name: icono
description: Design, extend, convert, and review consistent SVG icon families. Use for UI icon sets, themed collections such as botanical icons, outline, solid, duotone, or two-tone variants, style packs, visual metaphors, shape grammar, signature details, creative direction comparisons, optical review, and iterative redesign. Skip app launcher artwork, logos, and general illustrations.
license: MIT
---

# Icono

Work in the user's language. Design the concepts and geometry yourself. Use the local tools for measurement and comparison. No additional model or service is required.

## Understand the collection

- Locate the collection root. Read any existing `icon-system.json`, `manifest.json`, relevant `families/*.json` files, and neighboring SVGs. Keep output outside the skill directory.
- Identify the product context, concepts, target sizes, styles, and deliverables. Ask only about ambiguities that would change the result. State assumptions for a new set. Preserve the existing design DNA unless the user requests changes.
- Read the [design and file conventions](references/design.md) before creating or modifying icons. Use the [review guide](references/review.md) for audits and previews.

## Choose the workflow

**Metaphors and style packs** — For ambiguous concepts, named packs, or a distinctive visual identity, follow the [metaphor and pack guide](references/packs.md). Separate the subject from its construction. Record the chosen symbol and reason. For a pack project, review the local grammar, signature and reference icons before adding new drawings. A selected pack settles the direction unless the user requests alternatives.

**Themed collection** — If the user specifies a subject or a visual association, read the [theme guide](references/themes.md) and select pilot icons that reflect the theme.

**Creative directions** — For an open-ended new collection, follow the [direction workflow](references/directions.md) to compare three treatments of the same pilot icons before expanding. Respect a specified style or an existing DNA. Skip alternatives for a narrowly defined request.

**New collection** — Create the design DNA and manifest in a new directory. Start with up to five requested concepts that represent different shapes. For a general UI brief without a theme or list, use home, search, folder, settings, and user. Keep smaller requests to the requested scope. Audit and show the first contact sheet. For larger interactive projects, confirm the design direction with the user. For automated or single-pass delivery, record assumptions and proceed by family.

**Extension** — Choose two to five references from the same family when available. Hash existing files and check for conflicting IDs, aliases, and visual metaphors. Add the new SVGs and manifest entries. Compare the original SVG hashes and inspect existing manifest records. Correct any unintended changes you introduced before delivery.

**Style conversion** — Read the target section in the [style guide](references/styles.md). Compare the source and target versions of each concept side by side. Preserve the originals and register only variants you actually produced.

**Learning from references** — Use authorized examples. Separate measured properties from visual judgments using the [profile method](references/design.md#infer-a-profile). Get approval before adopting an inferred profile as design DNA.

**Critique and redesign** — Inspect the [optical findings and revision workflow](references/directions.md#critique-and-redesign) for every pilot. Compare at actual size. Keep the best reviewed version and document unresolved issues.

**Audit or repair** — Keep source files intact during an audit. For repairs, apply safe normalizations and preview geometry changes side by side. Limit automatic corrections to two rounds. Report remaining issues by icon and rule.

**Delivery** — Review new and modified icons alongside the rest of the collection. Include paths to the sources, manifest, and preview with the report. Distinguish automated checks, visual review, and skipped checks. Resolve blocking errors before packaging a release. [Export](references/styles.md#export) only when requested.
