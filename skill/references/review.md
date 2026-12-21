# Local validation and visual review

Set `SKILL` to the absolute path of the directory containing `SKILL.md` and `SET` to the target collection directory. Use Node.js 24 or later. If dependencies are missing, run `npm ci --prefix "$SKILL" --ignore-scripts --no-audit --no-fund` once. All CLI commands run locally.

```sh
node "$SKILL/scripts/icono.ts" init "$SET" demo
node "$SKILL/scripts/icono.ts" audit "$SET" --eco
node "$SKILL/scripts/icono.ts" preview "$SET" --eco
```

Use `init` only for a directory that does not yet exist. Replace `demo` with the collection ID. Add SVG files and manifest entries before running the audit. The read-only `audit` command writes JSON to stdout. After successful validation, `preview` updates `preview/contact-sheet.png` and `reports/audit.json`. Exit codes are 0 for success, 1 for validation errors, and 2 for usage or runtime errors. If a command fails, flag any previous preview as stale.

## Eco output

Choose either audit or preview. Preview already runs the audit. The skill uses `--eco` by default. Direct CLI calls without the flag retain their full JSON output. Eco returns counts and at most five entries per issue category. Optical codes are advisory. If truncated, filter the full report locally by ID or rule. For read-only audits or failed previews, pipe the normal audit into a local filter. Never rely on a previous report after failure.

Successful Eco previews also write `preview/eco.png` with 24 px icons in manifest order, left half light and right half dark. Open only that image first. Inspect relevant sizes on the full sheet when needed. Report which sizes you inspected.

## Supported outline format

Use uniform strokes with caps and joins matching the DNA. The default uses round caps and joins as defined in the [sample DNA](../assets/icon-system.json). Child elements must inherit their style from the root.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="10.5" cy="10.5" r="7.5"/>
  <path d="M15.8 15.8 21 21"/>
</svg>
```

Use only `path`, `circle`, and `rect`. Rectangles accept `x`, `y`, `width`, `height`, and optional `rx`. Apply transforms directly to the coordinates. Reject XML declarations, comments, DTDs, entities, CSS, text, event handlers, links, and external resources. Never open untrusted SVGs directly in a browser. Mark unsupported checks as skipped if no safe equivalent tool is available.

## Visual review

Open the contact sheet at actual pixel size. Rows follow manifest order. The left side uses a light background and the right side a dark one. Each side shows 16, 24, 32, and 48 px renders plus a magnified 24-unit grid.

Look for symbols that lose meaning at small sizes, gaps that close, inconsistent visual weight, misplaced badges, and concepts that look too similar. Record the icon ID, size, observation, and proposed fix for each issue. Compare again at the same size after corrections. Save visual findings separately from the automated report.

## Solid

Use one path with closed contours, inherited fill and evenodd on the root. Set strokeWidth to zero. A fill or stroke color may be currentColor or a six-digit hex value matching the DNA. See [style commands](commands.md).

## Duotone

By default, `init` creates an outline set. For a new duotone collection, set `styles` to `["duotone"]`, `design.strokeWidth` to `0`, `colors.secondary` to `currentColor`, and `colors.secondaryOpacity` to a value such as `0.32`. Create `icons/duotone/`. In the manifest, point each icon's single `duotone` variant to its file in that directory. Both `audit` and `preview` read the style from the DNA. The validator supports one style per manifest.

Set `fill="currentColor"` and `fill-rule="evenodd"` on the root. Give the first path `data-role="secondary"` and an opacity matching the DNA. Give the second path `data-role="primary"`. Close both paths. Overlapping subpaths can create holes under the even-odd fill rule. Visually verify that both layers remain visible.
