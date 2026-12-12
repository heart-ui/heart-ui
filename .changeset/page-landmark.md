---
'heart-ui': minor
---

The content layouts (`list-filters`, `list-detail`, `dashboard`, `form-page`, `settings`, `detail-page`) render the page's `main` landmark when no `app-shell` is around them, so a screen without the shell still has one `main`. Inside `app-shell` they render a `div`, as before. A new lib item, `landmark`, holds `usePageLandmark()` and `providePageLandmark()`. Update `app-shell` (and `auth`) to 0.2.0 with the layouts: an older `app-shell` doesn't tell them it renders `main`, so they add a second one. A layout inside a shell of your own that already renders a `main` now adds a second one: put the screen in `app-shell` (P2-53).
