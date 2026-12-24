---
'heart-ui': patch
---

`heart-ui audit`: `App.vue`, `app.vue` and files under `pages/` are always screens, so a named file that imports one (a wrapper) no longer makes it a part that skips A1 and A5.
