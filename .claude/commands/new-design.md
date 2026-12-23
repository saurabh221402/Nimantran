---
description: Paint and add a new card design
---

Add a new painted design. Brief: $ARGUMENTS

1. Read `docs/DESIGN.md` and look at the pictures of two existing scenes in `apps/web/public/art/`.
2. Add the scene to `packages/artwork/src/themes.js`, then run `npm run paint -- <scene>`.
3. Look at every picture it made. Repaint until it stands beside the best existing design.
4. Register it: `PAINTED_SCENES` and `PAINTED` in `card-schema/src/options.ts`, `TEMPLATES` in `templates.ts`, and its label in `apps/web/src/studio/labels.ts`. The type checker names anything you miss.
5. Check names, date and buttons are easy to read on the cover, with long names too, at 360 px.
6. Run `npm run check`, then commit. Show me the cover.
