# Metaphors, shape grammar and signatures

## Choose a metaphor

Translate the brief into an action, an object and the context in which the icon appears. Keep a named symbol if the user specified it. For ambiguous concepts, run the following from the [local setup](review.md).

```sh
node "$SKILL/scripts/icono.ts" metaphors privacy browser tracking
```

The [local library](../assets/metaphors.json) ranks candidates by the number of distinct matching English context words. Equal scores preserve library order. No matches means no contextual preference. Translate a non-English brief into short English keywords for lookup, then present decisions in the user's language.

For any concept outside the library, reason from the brief. Propose three distinct objects or actions. For each, describe the meaning, the feature that must survive at 16 px, and a likely misreading. Check existing symbols for collisions. Draw alternatives when the choice matters. Compare them in one style with labels hidden. A browser might need a shield around an eye, a password field a closed eye, and a restricted folder a lock. Avoid implying a security guarantee through an icon alone.

Save the decision on the manifest record. Use a stable symbol slug and a brief contextual reason.

```json
"metaphor": {
  "symbol": "closed-eye",
  "reason": "The button hides visible text while keeping the field editable."
}
```

## Choose a pack

Ask in the user's language. For example, “Which style pack should I use? Orbit has circular outlines, Grid uses stepped duotone shapes, and Nature uses tapered organic forms. You can also choose a custom style or browse all packs.”

If the user wants the full list, group by rendering and give each name a short cue from the table below. Keep the selection open until they reply. Use the existing catalog image when available. If the user asks for a visual catalog and none is available, render it in a temporary directory. Keep the project untouched until selection.

- **Outline** — Orbit, Ink, Pebble.
- **Duotone** — Grid, Nature, Kare, Blade, Cloud, Fold, Cut, Glass, Ribbon.
- **Custom** — Choose outline, duotone or solid and describe the character.

Accept case-insensitive names and pass lowercase IDs to the CLI. If the user selects a pack and the transport shortcut would change it, use `plan` for the concept list, initialize the selected pack and draw the icons in that pack's geometry.

## Use a pack

```sh
node "$SKILL/scripts/icono.ts" packs
node "$SKILL/scripts/icono.ts" catalog "$OUT"
node "$SKILL/scripts/icono.ts" init "$SET" demo --pack pebble
```

The catalog writes `packs.png` in the selected output directory. Each card compares home, mail and privacy. The colors are for presentation. Sources inherit currentColor. Choose an unused project path for init. Add `--samples` to copy those three SVGs and their manifest entries into a new set. Without it, init copies the pack DNA into an empty collection. The botanical theme and style pack flags are separate starting points. For a new collection combining both, initialize the pack and add the [theme](themes.md) to its DNA before drawing.

Read the chosen pack's `icon-system.json` and reference SVGs under [assets/packs](../assets/packs). Use the active project's DNA for subsequent extensions. Each collection keeps its own copy so library updates leave previous decisions intact.

| Pack | Construction | Recognizable feature |
| --- | --- | --- |
| Kare | Upright rectangular planes | Short rounded corners |
| Nature | Broad organic curves | Leaf-like taper |
| Pebble | Asymmetric rounded contours | Gently tilted base |
| Blade | Sloping planar masses | Sharp forward point |
| Cloud | Inflated curved silhouettes | Joined lobes |
| Orbit | Circular arcs | Small node at a junction |
| Fold | Adjacent paper planes | Triangular hinge |
| Ink | Bowed outlines | Uneven stroke endpoints |
| Grid | Even coordinates | Staircase diagonals |
| Cut | Angular solid masses | Wedge of negative space |
| Glass | Translucent panel | Narrow glint |
| Ribbon | Curving strips | Folded sweep |

Ink uses constant-width strokes. Glass uses opacity and flat shapes. Neither requires filters or external assets.

## Apply and review the signature

1. Keep the action and key silhouette intact. Construct the main shape using `pack.grammar`. Integrate the `pack.signature` into a contour, junction or opening. Avoid adding an unrelated badge.
2. Compare with two pack references at 16 and 24 px. Check the repeated feature in actual geometry. Verify that a new icon still reads as its intended concept and belongs next to the references.
3. Inspect the audit's `signatures` array. The measurable limits count lines, diagonal lines, curves, cubic segments, arcs, subpaths and endpoint spacing. A closing line counts when it has length. Step checks apply to endpoints. Control points may remain off grid. These are proxies. The report leaves actual signature appearance and metaphor clarity for visual review.
4. GRM001 flags off-grid endpoints, GRM002 flags segment counts, MET001 flags missing decisions in pack projects and MET002 flags symbol reuse across families. If a signature hurts clarity, first revise the geometry. For a deliberate exception, document the specific reason in the icon's `signatureException` field. The report retains measured deviations. Exceptions only suppress grammar warnings for that icon. They never relax safety, bounds or style validation.
5. For a custom pack, copy the structure of a reference DNA into a new project. Choose a stable pack ID, a construction rule, a distinctive detail and measurable limits. Keep a small reference set to compare future additions. Run the [revision workflow](directions.md#critique-and-redesign) before expanding.
