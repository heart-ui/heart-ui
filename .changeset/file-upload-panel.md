---
'heart-ui': minor
---

Add the `file-upload-panel` block: a card where people add files to a form and follow each upload, with progress, uploaded and failed states, remove and retry. It checks `accept` and `maxSize` in the browser only (the server checks again) and emits `select` and `reject`; the page does the upload (P2-41).
