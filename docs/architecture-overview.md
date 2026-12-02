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

