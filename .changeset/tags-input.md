---
'heart-ui': minor
---

Add the `tags-input` component: a field on Reka `TagsInput` that turns typed text into removable tags on Enter, a comma, a paste or leaving the field. Tags are removed with Backspace, Delete or their remove button (named by `removeLabel` and the tag). It refuses a duplicate or a tag past `max` with an `invalid` event, matches `input`'s sizes and `invalid` state, joins `form`'s `FormField`, submits each tag under `name`, and follows the page's reading direction (P3-04).
