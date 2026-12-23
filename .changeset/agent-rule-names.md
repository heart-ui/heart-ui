---
'heart-ui': patch
---

`heart-ui init`: the agent rules it writes add that a button or link showing text is named by that text, with no `aria-label`, so agents stop overriding its visible text (axe `label-content-name-mismatch`), and that a region such as `role="status"` takes one.
