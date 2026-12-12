---
'heart-ui': minor
---

Add the `number-input` component: a field for a number on Reka `NumberField`, with minus and plus buttons, arrow and page keys, `min`, `max`, `step`, and `formatOptions` for currency, percent and units in the locale of a `ConfigProvider`. It matches `input`'s sizes and `invalid` state, joins `form`'s `FormField`, and submits the raw number under `name`. The buttons are named by `decreaseLabel` and `increaseLabel` (P3-03).

The `icon` item gains `minus` (Fluent's regular subtract, matching `add`) and moves to 0.4.0; the number input's minus button uses it.
