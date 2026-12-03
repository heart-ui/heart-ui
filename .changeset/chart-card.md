---
'heart-ui': minor
---

Add the `chart-card` block: a card, named by its title, that frames one chart in its default slot, with a description, an `actions` slot for controls, and its states: `loading` shows a chart-shaped skeleton with an announced status, `empty` an empty state with an `emptyActions` slot, and `error` an alert with a retry button that emits `retry` (P2-35). The chart itself arrives later with the `chart` component (P3-15).
