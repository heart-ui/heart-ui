---
'heart-ui': minor
---

Add the `file-upload` component: a drop zone with a "Choose files" button over a hidden native input, with `FileUploadList` and `FileUploadItem` parts for the files chosen. `accept`, `multiple`, `maxSize` and `disabled`; `select` with the files that fit and `reject` with each other file's reason (`type`, `size` or `count`). `file-upload-panel` 0.2.0 is built on it and gains drag and drop, a `dropLabel` prop and the `count` reason (P3-09).
