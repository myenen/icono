# Creative directions and design DNA v2

## Translate the brief into design decisions

New projects use DNA schema version 2 and manifest schema version 1. Keep existing v1 projects intact. Record the following choices in `design` and the fill treatment in `styles`. Use [the schema](../assets/icon-system.schema.json) for exact values.

| Field | Choices | Drawing decision |
| --- | --- | --- |
| geometry | square, rounded, organic, geometric | Choose the dominant silhouette and construction grid. |
| personality | playful, elegant, friendly, professional | Express character through proportions and rhythm. |
| weight | light, regular, bold, heavy | Set stroke width or filled area, then judge at 16 px. |
| detailLevel | minimal, balanced, detailed | Decide which inner marks survive reduction. |
| cornerLanguage | sharp, soft, rounded, fully-rounded | Use consistent radii and transitions. Use matching outline caps and joins. |
| perspective | flat, isometric, dimensional | Keep the same projection and depth cues. |
| negativeSpace | tight, balanced, spacious | Adjust openings and separation between parts. |
| opticalCorrections | true, false | Enable or suppress advisory findings. Measurements remain available. |

The CLI validates the vocabulary. The agent implements these decisions in the geometry. Outline, solid and duotone are supported by the validator.

## Run a comparison

With the [optional CLI](review.md#optional-cli), use the arguments below. Otherwise apply the direction presets manually and compare available renders. Choose an unused directory for SET.

```text
directions "$SET" demo
```

Append `--theme botanical` for the botanical subject vocabulary. The command creates three empty projects using [the direction presets](../assets/directions.json).

- **Minimal** uses light outlines, few internal marks, and generous openings.
- **Premium** uses restrained duotone planes, compact corners, and carefully aligned edges.
- **Friendly** uses fuller forms, rounded transitions, and soft silhouettes.

Choose up to five representative concepts from the brief. Draw the same IDs in the same manifest order in each project. Preserve the action and metaphor. Vary contour, proportions, spacing, and construction. If the brief specifies one style, adapt all three new projects to that style before drawing. A color change alone is insufficient.

```text
compare "$SET"
```

Open the generated comparison board. The large and small icons are 64 and 16 px. The board uses sample colors. Also run `preview` for each candidate to judge neutral light and dark renders. Consult the generated comparison report for IDs and findings. The CLI rejects repeated source geometry with matching markup, but visually equivalent paths can still pass. Explain one tradeoff per direction. For interactive selection, ask which direction to expand. In a one-pass task, choose against the brief and record why. Continue in the selected project without merging the other manifests.

## Critique and redesign

1. Run `preview` and inspect the sheet at actual size. Compare silhouettes, action marks, open gaps, tangents, and visual balance against neighbors. Include circular and square keylines where relevant. A circle may need slightly more reach than a square.
2. Read `optics` in the report. Treat the following as prompts for inspection. Intentional asymmetry and layered fills often shift the measured center.
3. Before editing, preserve the initial collection in a separate directory. For an audit-only request, stop after reporting. For authorized new designs or repairs, change the smallest relevant part. Widen a closing gap, align a handle, or simplify a secondary mark. Check safe margins again.
4. Run the comparison below with two distinct collection paths, the same style, and matching IDs in the same order. The first project remains read-only. The second receives a revision image and JSON report.

```text
review "$BEFORE" "$AFTER"
```

5. Compare the original on the left with the revision on the right at 16, 24, 32, 48 and 72 px. A negative center distance delta means ink moved closer to the center. Verify both backgrounds with `preview`. Revert regressions you introduced. Stop after two correction rounds or earlier if the design is sound. Record the icon, size, observation, change, result, and remaining concerns in the collection’s visual review notes. Keep editorial approval separate from numeric checks.

## Reading the measurements

The CLI samples alpha coverage and the alpha-weighted center on a 24-unit canvas. Positive offsets point right and down. Topology uses eight-connected ink and four-connected empty space. The threshold is 50% alpha for outlines and half the secondary opacity for duotone. Antialiasing can change the counts.

| Finding | Trigger | Inspect |
| --- | --- | --- |
| OPT001 | Center more than 1.5 units from (12, 12) at 48 px | Intentional asymmetry or placement drift |
| OPT002 | Coverage below 0.60 or above 1.55 times the median of at least five icons | Weight compared with similar silhouettes |
| OPT003 | Enclosed gap count differs from 48 px | Counters and stroke junctions |
| OPT004 | Connected ink count differs from 48 px | Lost or merged details |
| OPT005 | Tangent change over 20 degrees between consecutive quadratic or cubic curves with nonzero handles | Intended cusp or accidental kink |

These checks do not measure every open gap, arc, or curve closure. A finding alone never authorizes moving an icon or changing its DNA.
