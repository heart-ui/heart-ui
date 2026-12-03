---
'heart-ui': minor
---

Add the `activity-feed` block: a card, named by its title, that lists what happened to one record or account, newest first, as a timeline of each event's summary, who did it and when, with its states: `loading` shows event-shaped skeleton rows with an announced status, `empty` an empty state with an `emptyActions` slot, and `error` an alert with a retry button that emits `retry` (P2-36).
