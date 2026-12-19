# Themed collections

Determine how the theme affects the request. “Leaf and flower icons” specifies a subject. “A leaf-shaped search icon” changes the form of a familiar UI symbol. Ask a short clarification question if both readings are plausible and would lead to different deliverables. Preserve explicit icon lists and previous style choices.

## Choose subjects

1. Group the requested concepts into families. A botanical collection might cover growth, flowers, trees, seeds, and habitats. Stay within the brief. In a plant care app, distinguish the action of watering from a water droplet.
2. Describe one distinctive silhouette feature per concept. A leaf has a single pointed tip and a vein. A sprout has two leaves on a shared stem. A flower has distinct petals around a center. Give different concepts distinguishable shapes.
3. Choose the drawing style independently of the theme. In duotone, separate the main and supporting forms with two opacity levels. In outline, use an inner stroke or negative space. Check that the concept survives without color.
4. For a new project, store the theme rules in the `theme` field of `icon-system.json`. Adapt the [botanical profile](../assets/botanical.json) by changing `id`, `scope`, `motifs`, and `pilot`. In the manifest, set `motif` to the appropriate motif key and `signature` to the distinctive feature. Use the pilot list as suggestions within the requested scope.
5. Select pilots with varied silhouettes. Compare related concepts in unlabeled, neutral previews at 16 and 24 px. Look closely at sprout and sapling, tulip and flower, or acorn and mushroom. If they are hard to distinguish, revise the main shape before adding detail.

## Adapt the form

Preserve the familiar sign for each UI action. For example, taper a search lens to a leaf tip while keeping its handle and inner opening. Avoid placing the same decorative badge on every icon. When extending a set, follow its existing DNA and motif vocabulary. Confirm any necessary new motif with the user before changing the vocabulary.

## Start with the botanical profile

```sh
node "$SKILL/scripts/icono.ts" init "$SET" filiz --theme botanical
```

This creates an empty duotone project with a botanical profile. The agent draws the SVGs. If the user requests another style, follow that style's conventions and add the profile separately to the new DNA. The audit checks the declared motif and description. Judge visual suitability on the contact sheet.
