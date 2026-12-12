---
'heart-ui': patch
---

`FormLabel` and `FormDescription` outside a `FormField` render a plain label and plain text instead of throwing Reka's missing-field error, which took the whole page down (P2-53).
