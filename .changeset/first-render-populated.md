---
'heart-ui': patch
---

`heart-ui init`'s agent rules say a screen's first render is its populated state, with the empty, loading and error states reached from it, never shown by default, so a screen doesn't open without the elements its task needs.
