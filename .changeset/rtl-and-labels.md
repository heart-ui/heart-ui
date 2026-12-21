---
'@heart-ui/eslint-plugin': minor
'heart-ui': patch
---

`no-physical-direction`: rejects physical direction utilities (`pl-*`, `left-*`, `border-l`, `rounded-r`, `text-left` and the like) in class lists, and names the logical one to use. A class under `rtl:` or `ltr:` passes.

`radio-group` 0.1.1: the group follows the page's direction instead of writing Reka's `dir="ltr"`, so on a right-to-left page its options run right to left. A `dir` you pass is still written.
