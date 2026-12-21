# Style guide

- **Outline** — Use the same stroke treatment for outer contours and inner marks. Set `fill="none"`, `stroke="currentColor"`, and the DNA's stroke width, cap, and join on the root. For a search icon, align the handle with a diagonal through the center of the lens.
- **Solid** — Redraw the silhouette with closed shapes. Use reversed subpaths or `evenodd` to cut out meaningful spaces such as a lens opening or doorway. Enlarge gaps that close at small sizes. Changing the stroke to a fill alone leaves the silhouette unfinished.
- **Duotone** — Draw the secondary fill first using the DNA's `secondaryOpacity`. Keep the primary contour or shape fully opaque above it. Use `currentColor` for both. Check overlapping translucent areas for unwanted darkening.
- **Two-tone** — Apply the primary color token to the main object and the secondary token to a meaningful accent such as a folded file corner. Keep the fold distinct from the body when the colors match. Reuse duotone geometry when the layer roles align.

For layered styles, use `data-role="secondary"` and `data-role="primary"`. Compare styles at the same size on both backgrounds. The local CLI supports single-style outline sets, solid sets with one compound path, and duotone sets with two filled paths.

## Export

Generate the requested formats under `dist/`, sorted by ID and style. Preserve source files. Include the version and known source and license details. Leave unknown rights unspecified.

- **SVG** — Preserve the viewBox and color tokens.
- **Sprite** — Prefix symbol IDs with the collection, style, and icon identifiers. Update internal IDs and their references together. Test for collisions.
- **React TSX** — Support `size`, `primary`, `secondary`, `className`, `title`, `aria-label`, and SVG props. Use `aria-hidden` for decorative icons and an accessible name for meaningful ones. Compile the components to verify them.

Compare file contents across two export runs. Report success only for formats and variants you generated and verified.
