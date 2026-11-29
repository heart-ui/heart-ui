---
'heart-ui': minor
---

Add the `form-page` layout: a screen to create or edit one record, with `header`, `default` and `footer` regions in one `content-narrow` column. `steps` and `step` turn it into a wizard with a list of steps that takes focus when the step changes; `loading` marks the form busy. Wrap it in `Form` so the footer's submit button belongs to the form (P2-24).

`heart-ui audit`'s A7 now counts a `FormLabel` inside the same `FormField` as the name of the field's control, instead of reporting the control unnamed.
