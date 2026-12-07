# Todo

## Open

- [ ] Replace the stand-in sidebar nav icons in 13 demos (Customers and Projects → `search`, Overview, Orders and Invoices → `info`, Settings → `check`, Quotes and New quote → `add`) with fitting Fluent icons (people, home, receipt, settings, document) added to `registry/lib/icon` (→ 0.4.0, used by demos only), and regenerate those demos' baselines for human approval — pre-existing polish across many items, parked by the user (UI-6 from P2-39's UI review; demos: confirm-dialog, inline-edit-row, form-section, table-toolbar, filter-bar, sidebar, list-detail, form-page, detail-page, app-shell, dashboard, settings, list-filters) (2026-12-07)
- [ ] `file-upload-panel`: when a page re-sorts `files` and the focused row's node moves, Chromium drops focus though the button stays mounted; the hand-off acts only on a button that goes away, so refocus a connected element that lost focus — review r3 CR3-1 (low, unconfirmed), P2-41 (2026-12-07)

## Done
