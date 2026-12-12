---
'heart-ui': minor
---

Add the `stepper` component on Reka `Stepper`: ordered steps, horizontal or vertical, each a button with a numbered marker that turns into a check once done, a title and an optional description. A linear stepper offers steps only up to the one after the active step. The active step has `aria-current="step"`, a done step's name ends with `completedLabel`, a polite live region says `stepLabel` when the step changes, and the arrow keys follow the page's reading direction (P3-05).
