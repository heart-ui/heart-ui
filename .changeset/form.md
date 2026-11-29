---
'heart-ui': minor
---

Add the `form` component: an in-house validation layer on Standard Schema, so any schema library works, built on Reka `Field`. `Form` takes the page's `state`, a `schema` and an optional `validate`. It validates on submit, on blur and change, and on input (debounced) after a field's first blur, and drops stale async results. It submits the schema's output to `@submit`, which it awaits to drive `loading`, and on errors emits `error` and focuses the first invalid control. `FormField` (`name`, `errorPattern`), `FormLabel`, `FormDescription` and `FormMessage` wire ids, `aria-describedby` and the invalid state. A template ref exposes `setErrors`, `getErrors`, `clear`, `validate`, `submit`, `dirty`, `touched` and `blurred` (P2-19). `input`, `textarea`, `select` and `combobox` (0.2.0) now join an enclosing Reka field; outside one they behave as before.
