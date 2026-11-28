# P2-22 List and detail

## Why

**Request (verbatim):** P2-22 list-detail layout (tasks/phase-2.md). Unattended run: take recommended options, record delegated decisions, open a PR per task, ask before merging to public main.

Task [P2-22](../../../tasks/phase-2.md#layouts), Recipe B. Catalog row: `list-detail`, "Users move between records and read each in place", regions `header`, `list`, `detail` ([layout-rules.md](../../../docs/layout-rules.md#layout-catalog)). The Responsive rules add: "Below 768 px … `list-detail` shows one pane at a time." The spec is [registry/layouts/list-detail/list-detail.md](../../../registry/layouts/list-detail/list-detail.md).

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| `ListDetail` arranges `header`, then the `list` and `detail` panes in a grid: one column below 768 px, three from 768 px with the list in the first and the detail across the other two, `gap-lg` apart. A region with no slot renders nothing | A new pane-width token; Tailwind arbitrary values | Thirds come from Tailwind's grid scale, so no token or raw value is needed; a token is out of scope (Hard rules). |
| `v-model:open` (default false) says a record is open. Below 768 px it picks the pane: the list when false, the detail when true. From 768 px it changes nothing | The layout tracking the selected record; a `selected` id prop | The page owns the records and the selection; the layout needs only which pane to show. A model lets the layout's Back button close it. |
| Below 768 px, with `open` true, the layout renders a Back button (`backLabel`, default "Back to list", text only) above the detail; it sets `open` to false | Leaving Back to each page | Every narrow list-detail screen needs a way back, and its place and size (control-md touch target) are the layout's. |
| When `open` changes below 768 px, focus moves to the pane that appears (it takes `tabindex="-1"`) | Leaving focus on a button that was just hidden | Focus on a hidden element falls to the page; a screen reader user would lose their place (WCAG 2.4.3). |
| It renders no landmark and sits in `app-shell`'s `default` slot; the demo is `AppShell` around `ListDetail` with the customers fixture, the list in all four states | A `main` or `nav` in the layout | As `list-filters`: `app-shell` owns `main` (P2-20); A1 needs a layout at the demo's root and A5 the states on the list. |

## Acceptance criteria

- **AC-001** Spec, Regions and Responsive (768 px and up): the header sits `section-gap` above the panes; at 1280 px the list and detail sit side by side, the list on the leading side and a third of the row wide, `gap-lg` apart, both visible whatever `open` is, with no Back button; a region with no slot renders no element.
- **AC-002** Spec, Responsive (375 px): with `open` false the list shows and the detail is hidden; with `open` true the detail shows with a Back button above it and the list is hidden; pressing Back sets `open` to false.
- **AC-003** Spec, Responsive (focus): below 768 px, opening moves focus to the detail pane and Back moves it to the list pane, but only when focus was in the pane that hides; narrowing the window past a focused, now hidden list hands focus to the detail.
- **AC-004** Spec, Regions (right-to-left): at 1280 px in right-to-left text the list sits on the right.
- **AC-005** Definition of done 3 and Responsive: axe reports no violations in each demo state, light and dark, and at 375 px; at 375 px nothing scrolls sideways.
- **AC-006** Demo: at 375 px, pressing a customer shows that customer's detail, and Back shows the list again.
- **AC-007** Recipe B accept: `heart-ui audit` passes every check on the demo.
- **AC-009** Spec, Regions (review r1): with no `detail` pane the list fills the row from 768 px and shows at 375 px whatever `open` is.
- **AC-008** Definition of done 1, 4–6: the registry build includes `list-detail` as a layout with every `meta` field.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/layouts/list-detail/ListDetail.test.ts › ListDetail › wide | `pnpm test:browser registry/layouts/list-detail/ -t "wide"` |
| AC-002 | registry/layouts/list-detail/ListDetail.test.ts › ListDetail › narrow | `pnpm test:browser registry/layouts/list-detail/ -t "narrow"` |
| AC-003 | registry/layouts/list-detail/ListDetail.test.ts › ListDetail › focus | `pnpm test:browser registry/layouts/list-detail/ -t "focus"` |
| AC-004 | registry/layouts/list-detail/ListDetail.test.ts › ListDetail › direction | `pnpm test:browser registry/layouts/list-detail/ -t "direction"` |
| AC-005 | registry/layouts/list-detail/ListDetail.test.ts › ListDetail › axe | `pnpm test:browser registry/layouts/list-detail/ -t "axe"` |
| AC-006 | registry/layouts/list-detail/ListDetail.test.ts › ListDetail › demo | `pnpm test:browser registry/layouts/list-detail/ -t "demo"` |
| AC-007 | tests/layout-audit.test.ts › layout demos › include every layout built so far; pass heart-ui audit: list-detail | `pnpm exec vitest run tests/layout-audit.test.ts` |
| AC-009 | registry/layouts/list-detail/ListDetail.test.ts › ListDetail › one pane | `pnpm test:browser registry/layouts/list-detail/ -t "one pane"` |
| AC-008 | tests/registry-build.test.ts › writes valid items and index | `pnpm exec vitest run tests/registry-build.test.ts -t "valid items and index"` |

## Must never break

- Every other item, its baselines and its demo; `app-shell`, `list-filters` and the components the demo uses are not changed.
- No token value or name changes, and `@heart-ui/theme` is not changed.
- No `window` or `document` at setup: the demo renders under Nuxt SSR with no hydration warning.

## Out of scope

- The `page-header` block: its own task. The demo's header is a bare heading.
- Routing a record to its own URL, and keyboard arrows between records: the page's.

## Review

- **What fired, and who chose it:** code and security, run together from round 1 without asking (low risk). Code fired because `## Public Surface` is not `- none` (`ListDetail`). Security fired because `.changeset/list-detail.md` matches `areas.sensitive` (`.changeset/**`). UI didn't fire: config has no `areas.ui`.
- **Verdicts:**
  - Security r1 (`sdlc:code-reviewer` on opus) → `security-r1.md` → `VERDICT: PASS`. No `v-html`; the only link is a hash built from fixed labels; no storage, network, shell or dependency change.
  - Dependency audit r1 (`pnpm audit --prod`) → `dependency-audit-r1.md` → `VERDICT: PASS`. The same two pre-existing moderates in the Nuxt playground's build chain, rated low.
  - Code r1 (built-in `code-review high`) → `code-reviewer-r1.md` → `VERDICT: FAIL — C1, C2, C3, C8`. C1: an `open` change took focus from anywhere on the page. C2: `open` with no detail pane left a blank screen. C3: narrowing the window dropped focus from a hidden list. C8: a list alone sat in a third of the row. C5–C7 were metadata, focus ring and conventions fixes; C4 no change.
  - Code r2 (closing check) → `code-reviewer-r2.md` → `VERDICT: PASS`. Its bugs were fixed without another round: C2-1 (a Back button with nothing to go back to), C2-2 and C2-3 (the resize hand-off moved focus when only an element hid, or after focus had left the layout), C2-4 (an engine that keeps focus on a hidden element). C2-5 became a spec note; C2-6 no change.
- **Fixed:** focus moves only from a pane that hides, on an `open` change or a resize, and is forgotten once it leaves the layout; one pane fills the row and always shows; Back shows only with a list; panes show the focus ring; `meta.data` lists `backLabel`; conventions gains a `list-detail` row. Each bug has a test that failed first (25 tests; new AC-009; the user accepted the test changes at the Trust anchor). C2-4 is Chromium-tested only: the browser tests run no Firefox.
- **Tickets:** none.
- **Drift and manual checks:** see the state file's `## Deviations`. They cover a test query for hidden elements, and dropping the Back chevron, because `rtl:` builds to `:lang()`. They also cover the review fixes, each re-run red. There are no manual ACs. `pnpm check:item list-detail` passed after the last fix. The 180 visual baselines need human approval.
