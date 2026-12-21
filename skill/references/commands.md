# Style commands

Treat `$icono` prompts as agent requests. Keep the user's language, count, exclusions and domain. Map the desired look to the CLI flags below. Pick one output directory per style. Existing directories are protected.

| Prompt | Meaning |
| --- | --- |
| `$icono transportation --style outline --stroke 1.5 --color mono` | Generate the transport set with thin, inherited single-color strokes. |
| `$icono finance --style solid --corners sharp` | Initialize a solid project, set design.cornerLanguage to sharp and draw angular filled silhouettes. |
| `$icono fitness --pack orbit --weight light` | Initialize Orbit with 1.5-unit strokes and draw the fitness concepts. |
| `$icono restaurant --pack nature --count 32` | Use the Nature profile, plan 32 restaurant concepts, then draw and audit them. |
| `$icono restyle --stroke 2 --corners rounded` | Use a new sibling directory for a revised outline set. |

For transport, run `app` with the brief. For other domains, use `init` and draw the user's list. Pack and count requests on arbitrary domains guide the agent. The CLI cannot draw arbitrary subjects. The default Eco checks still apply.

## CLI

```sh
node "$SKILL/scripts/icono.ts" app "$SET" transportation --style outline --stroke 1.5 --color mono
node "$SKILL/scripts/icono.ts" init "$SET" finance --style solid
node "$SKILL/scripts/icono.ts" init "$SET" fitness --pack orbit --weight light
node "$SKILL/scripts/icono.ts" restyle "$SOURCE" "$SET" --stroke 2 --corners rounded
```

- `--style outline|solid|duotone` selects the SVG contract. The transport library has separate geometry for each. A named pack keeps its original style.
- `--stroke` accepts 1–3 units with up to two decimals. Alternatively use `--weight light|regular|bold|heavy` for 1.5, 1.75, 2.5 and 3. Map “ince çizgili” to light. Width is in 24-unit viewBox coordinates.
- `--corners rounded|sharp` selects round caps and joins or butt caps and miter joins for outline. Curves drawn into paths remain curved. For solid and duotone, implement corners directly in the silhouettes.
- `--color mono` defaults to outline using currentColor. Solid also accepts mono. To embed a fixed color use e.g. `--color '#1367CC'`. Duotone uses one color at two opacity levels. Set its secondary layer with `--opacity 0.35`.
- `app` and `plan` accept `--count N` within the selected transport library. Short lists prioritize domain icons over navigation. If more are requested, generate the available set, then design the additional concepts.
- `restyle` writes a new draft project containing the same-style SVGs, DNA, manifest and previews. Original files stay intact. Keep unrelated project files and external metadata in the original. To change styles, use the dedicated transport geometry or redraw custom icons, then review.

Inspect compact previews for thin lines at 16 px and crowded details in heavy strokes. Transport templates can shrink slightly to preserve margins. Full audit sheets use neutral ink for contrast. The gallery lets users preview colors, sizes and outline weights. Downloads retain the generated source settings.
