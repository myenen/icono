# Local validation and visual review

## Standalone workflow

Use Python 3.9+ and the standard library when available. Resolve script paths from the skill root. Use absolute paths outside the skill for collections and output files. Choose only the commands needed. Never overwrite existing work.

- [generate.py](../scripts/generate.py) creates a transport collection with `--type freight|passenger|mixed`. Add `--driver`, `--proof` (freight or mixed) or `--count N` as needed. Use `--init SYSTEM-ID` for an empty collection, optionally with `--pack NAME`. A pack alone copies its three samples. Draw new subjects yourself.
- [style.py](../scripts/style.py) creates a new draft from an existing set, preserving geometry. Both tools accept compatible [style options](commands.md). To switch rendering styles, regenerate transport from the plan or redraw custom geometry.
- [validate.py](../scripts/validate.py) checks manifest IDs, paths, SVG structure, path syntax and paint against the DNA. Use it for read-only audits. [preview.py](../scripts/preview.py) already performs these checks and writes one offline HTML gallery with search, sizes and SVG downloads. Inspect at actual size. These tools skip rasterization, optical metrics and pack signature checks.

```sh
python3 -BS scripts/generate.py "$SET" --type freight --style outline --weight light
python3 -BS scripts/validate.py "$SET"
python3 -BS scripts/style.py "$SET" "$NEW_SET" --stroke 2 --corners sharp
python3 -BS scripts/preview.py "$NEW_SET" "$GALLERY"
```

### Manual fallback

If Python is unavailable, continue with the bundled assets. Use the [design conventions](design.md), [sample DNA](../assets/icon-system.json), [manifest schema](../assets/manifest.schema.json) and the selected pack's examples. Copy templates to a fresh collection, assign a matching system ID and create a manifest entry for each SVG. For a transport brief use the [transport library](../assets/transport.json) and the [outline](../assets/transport-outline.json) or [solid](../assets/transport-solid.json) paths when appropriate.

Review changed source against the constraints below. Use an available trusted local renderer for your own SVGs. If rendering or automated validation is unavailable, report those checks as skipped. Never present manual inspection as a CLI pass.

## Optional CLI

Use only a separately configured local Icono CLI. The text blocks list arguments to append to the configured CLI invocation. Never run the argument lines as standalone shell commands. SET denotes the user's collection directory. Use the agent workflow when the tool is absent.

```text
init "$SET" demo
audit "$SET" --eco
preview "$SET" --eco
```

Use `init` only for a directory that does not yet exist. Replace `demo` with the collection ID. Add SVG files and manifest entries before running the audit. The read-only `audit` command writes JSON to stdout. After successful validation, the CLI generates a contact sheet and audit report in the collection. Exit codes are 0 for success, 1 for validation errors, and 2 for usage or runtime errors. If a command fails, flag any previous preview as stale.

## Eco output

Choose either audit or preview. Preview already runs the audit. The skill uses `--eco` by default. Direct CLI calls without the flag retain their full JSON output. Eco returns counts and at most five entries per issue category. Optical codes are advisory. If truncated, filter the full report locally by ID or rule. For read-only audits or failed previews, pipe the normal audit into a local filter. Never rely on a previous report after failure.

Successful Eco previews also generate a compact image in the collection with 24 px icons in manifest order, left half light and right half dark. Open only that image first. Inspect relevant sizes on the full sheet when needed. Report which sizes you inspected.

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
