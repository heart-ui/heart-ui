---
'heart-ui': minor
---

`heart-ui audit` treats a named `.vue` file that a named screen imports (directly or through another part) as a part of that screen: A1 (a layout at the root) and A5 (data states) pass for it, since the screen answers for them. Only static value imports in `.vue` files count, so `main.ts`, a router or `import type` never make a part; a part named alone is still audited as a screen (P2-53).
