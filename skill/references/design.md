# Design and file conventions

For a new outline project, use the `init` command in the [review guide](review.md) or copy the [sample DNA](../assets/icon-system.json) and adjust `systemId` and the settings to match the brief. Preserve the conventions of existing projects.

## Example manifest

```json
{
  "schemaVersion": 1,
  "systemId": "demo",
  "icons": [{
    "id": "folder", "label": "Folder", "family": "folder",
    "concept": "file container", "keyline": "horizontal",
    "aliases": [], "tags": ["files"],
    "variants": {"outline": "icons/outline/folder.svg"},
    "status": "draft"
  }]
}
```

Use lowercase kebab-case IDs. When the project supports multiple styles, add each style path to the same concept record. The bundled CLI validates one style per manifest. Give a different action its own record. For example, `folder-plus` has `base` set to `folder` and `modifier` set to `plus`. Keep the status at `draft` until visual review is complete. Check coverage against the DNA's `styles` list.

## Geometry

On the default 24-unit canvas, a 2-unit safe margin and a 1.75-unit stroke place the centerline between 2.875 and 21.125. Snap major horizontal and vertical lines to 0.25-unit increments. Let curve control points fall between increments. Keep horizontal objects wide and vertical objects tall. Compare a slightly enlarged circle with a square to judge their visual weight. Document intentional deviations.

Draw the silhouette first, then the essential inner mark. At 16 px, widen gaps that close up or remove secondary details. Clean up overlapping strokes at intersections. Compare the optical center with neighboring icons.

## Families

Keep the tab height, slope, and body radius consistent across `folder`, `folder-open`, and `folder-plus`. Record the badge position, radius, and stroke clearance at the family level. Reuse the same action mark across families. Cut away the contour beneath a badge so it works on any background. Mirror directional pairs only when their meaning allows it.

## Infer a profile

Use a safe parser to inspect five to ten or more authorized SVGs when available. Group different grids and styles separately. For each group, record the sample count, viewBox, stroke width distribution, caps, joins, radii, fills, layers, and visible margins. Leave unmeasurable values blank.

Support observations about metaphors, perspective, and detail density with examples and confidence levels. Save the result as `inferred-profile.json`. Flag uncertainty when samples are scarce or measurements conflict.
