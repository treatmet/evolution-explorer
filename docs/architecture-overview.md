# EVO-TREE Milestone 1 Architecture

```mermaid
flowchart LR
  A[Source Data] --> B[Scientific Phylogeny]
  B --> C[Game Projection]
  C --> D[Render Model]
  C --> E[Game Session]
  D --> F[Canvas2D Renderer]
  E --> G[React HUD]
```

## Package boundaries

- `@evo-tree/shared-schemas`: Zod runtime schemas for source inputs.
- `@evo-tree/scientific-data`: `species-list.txt` parsing + repository abstraction.
- `@evo-tree/domain`: core node contracts and scientific-tree algorithms.
- `@evo-tree/game-engine`: difficulty/session state and projection contract shell.
- `@evo-tree/renderer-contracts`: rendering interfaces only.
- `@evo-tree/web`: React HUD and viewport shell.
- `@evo-tree/data-refresh`: explicit data-refresh workflow command entrypoint.

## Canvas node presentation

Node radii use a 1.5x size multiplier for larger image previews. Current and visited
nodes retain their relative sizes; hovering highlights the border and label without
changing the node radius or image size.
Hit testing retains the last drawn node and label geometry between model updates
and the next frame, excluding removed nodes, so hover updates do not temporarily
clear the pointer target.
The application uses an open-hand cursor by default, with a pointing-hand cursor
over rendered nodes and labels, enabled controls, links, and expandable summaries.

## Visual shell and geological scenes

The desktop canvas reserves space for the right-hand decision lens, top geological
timeline, and bottom lineage trail. On narrow screens the tree and details stack.
Camera fitting and hit testing use the actual canvas dimensions.

Explore uses a static, subdued grid backdrop. Active games and results use original
decorative SVG landscapes: volcanic Hadean, Archean ocean, Proterozoic marine life,
Paleozoic fern forest, Mesozoic conifers, and Cenozoic grassland. These are atmospheric
era illustrations, not reconstructions of the selected taxon or its habitat.
The selected node's divergence age determines the scene; a divergence range midpoint,
then extinction age, is used when a single divergence age is unavailable. Missing or
invalid ages show a neutral scene and an explicit unresolved-age timeline label.
Dataset ages may be estimates (see the data-refresh reference).

The timeline uses labeled, non-proportional segments for readability, with boundaries
at 4,600, 4,000, 2,500, 541, 252, 66, and 0 Ma. Boundary ages belong to the younger
interval. Scene changes respect reduced-motion preferences. Mode badges are omitted;
the landscape and available actions distinguish gameplay from exploration.

Branches use gently bowed curves, descendant-weighted widths, and a subtle outer
stroke; visited and scored paths retain their existing green/red semantics. Label
backplates preserve readability over landscapes. Node sizing and hit areas are unchanged.

Reaching the exact target at a terminal node turns the decision lens gold and launches
a single, screen-wide confetti burst. Quit scoring and incorrect endpoints do not
celebrate. Confetti is non-interactive, is removed after 4.8 seconds, and is suppressed
for reduced-motion preferences. The gold card persists until the next run or exploration;
collapsing or reopening it does not replay the burst.

