# Todo

## Open

- [x] The shipped docs' sidebar examples still use stand-in icons: `registry/ui/sidebar/sidebar.md` (Customers `search`, Settings `check`) and `registry/layouts/app-shell/app-shell.md`; switch them to the fitting icons the demos use (`people`, `settings`, …) (2026-12-24) — done 2026-12-24, with the docs site tutorial's sidebar
- [x] The docs site's `prose()` (`apps/docs/scripts/pages.ts`) splits code spans on `` /(`+[^`]*?`+)/ ``, pairing backtick runs of different lengths, so HTML after an unmatched run isn't escaped; reuse the length-matching scanner from `scripts/labels-doc.ts` (2026-12-24)
- [x] Replace the stand-in sidebar nav icons in 13 demos (Customers and Projects → `search`, Overview, Orders and Invoices → `info`, Settings → `check`, Quotes and New quote → `add`) with fitting Fluent icons (people, home, receipt, settings, document) added to `registry/lib/icon` (→ 0.4.0, used by demos only), and regenerate those demos' baselines for human approval — pre-existing polish across many items, parked by the user (UI-6 from P2-39's UI review; demos: confirm-dialog, inline-edit-row, form-section, table-toolbar, filter-bar, sidebar, list-detail, form-page, detail-page, app-shell, dashboard, settings, list-filters) (2026-12-07)
- [x] `file-upload-panel`: when a page re-sorts `files` and the focused row's node moves, Chromium drops focus though the button stays mounted; the hand-off acts only on a button that goes away, so refocus a connected element that lost focus — review r3 CR3-1 (low, unconfirmed), P2-41 (2026-12-07)
- [x] Test `benchmark()`'s stop path end to end with `runAgent` mocked: `main` returns 1, the results file has `stopped`, no later spec runs — review r2 CR-014 (low), P2-53 (2026-12-12)
- [ ] `file-upload-panel`: a page that re-sorts `files` and calls `blur()` in the same tick gets focus put back on the moved remove button; decide whether a deliberate blur should win — security review S-1 (low, unconfirmed), 2026-12-24-s-upload-focus-resort (2026-12-24)

## Done

- [x] Benchmark fallback stop (two zero-cost errors in a row): leave those specs out of `passRate`, and don't blame the usage limit when the errors are the runner's own (`The run failed:`) — review r2 CR-015 (low, unconfirmed), P2-53 (2026-12-12) — done 2026-12-24
- [x] `benchmark/project.ts` `workFolderIn`: accept only `^[\w./-]+$`, since `(`, `)` and `,` may break the `Read(//<root>/**)` rule text (TMPDIR is the maintainer's) — review r2 S6 (low, unconfirmed), P2-53 (2026-12-12) — done 2026-12-24: only [\w./-] is accepted
- [x] Agent docs gap (skill template, `agents.ts` AGENTS.md block, layout-rules): say a screen's first render is its populated state with every required element, and the empty, loading and error states are reached from it, never shown by default. Benchmark run 5's 13 (no card on file, so no "Update card") and run 8's 15 (empty on first visit, so no search or table) both failed on it — P2-53 (2026-12-12) — done 2026-12-24

- [x] Audit decoy root: a named `src/Shell.vue` nothing imports that wraps `<AppShell><App/></AppShell>` makes `App.vue` a part, so the real screen skips A1 and A5; treat `App.vue`, `app.vue` and `pages/**` as roots always, or have the benchmark scorer name the screen — review r2 S5 (medium), P2-53 (2026-12-12) — done 2026-12-24: `App.vue`, `app.vue` and `pages/**` are always screens
- [ ] Make `select`, `combobox`, `dropdown-menu`, `radio-group`, `tooltip`, `popover`, `breadcrumb`, `pagination` and `sidebar` (its trigger) follow the page's direction without Reka's `ConfigProvider`, reading it after mount as `tabs` and `slider` do, then drop that part of `docs/right-to-left.md` — 2026-12-24-s-rtl-guide (2026-12-24)
