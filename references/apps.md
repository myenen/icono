# From an app brief to an icon set

Use this when the user describes a product and wants suitable icons without supplying a list. Deliver usable SVGs unless they requested planning only. Work in the user's language.

1. Identify the main actor and their most important task. If a project is present, inspect relevant route names, tabs and primary actions. Keep existing design DNA and icons. Avoid copying user data into a plan.
2. Map the core journey from entry through action, confirmation and recovery. Consider navigation, domain objects, common actions, statuses and exceptions. Include payment, chat or settings only where plausible. State impactful assumptions and leave speculative features out.
3. For each screen, select a recognizable symbol, a stable English ID and the action it represents. Reuse the same symbol for the same action. Separate different meanings such as a map pin, a route, and starting navigation. Record grouped IDs in app-plan.json and usage in the manifest concept field. Honor explicit counts, exclusions and style. Never create empty SVG placeholders.
4. Choose one matching style and generate the set. Use the optional local command below when configured and its exact scope fits. Otherwise follow the [standalone workflow](review.md#standalone-workflow). For any other domain or custom requirements, use the normal init or extension workflow, draw missing icons and run preview --eco. Give a short coverage summary, paths, and any unresolved issues.

## Transport shortcut

```text
plan "Yolcu taşımacılığı uygulaması"
app "$SET" "A freight app with proof of delivery"
```

Use plan for planning only or uncertain scope. The app command already validates and previews. It creates a new directory with the plan, SVGs in the requested [style](commands.md) (Kare duotone by default), manifest, DNA, reports and a local gallery. Review the generated compact image after success. In the gallery, Turkish and English names are searchable. Downloads keep the original SVG.

The shortcut matches English and Turkish keywords against a fixed library. A generic transport brief defaults to road freight. Passenger transport replaces cargo and shipment statuses with booking and travel icons. Add driver or fleet for fuel and maintenance, or proof of delivery for a photo and signature. Pass --type freight, passenger or mixed to resolve an ambiguous transport brief. Keywords do not interpret negation. For example, for “passengers only, no freight” use --type passenger and pass only the desired features.

For unsupported domains the CLI returns a handoff to this guide. Continue with the agent workflow above. For a reading app, for instance, derive library, search, open book, resume, bookmark, highlights, reading settings and offline availability from its screens. Do not substitute transport icons.
