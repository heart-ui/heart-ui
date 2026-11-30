# P2-26 Detail page

## Why

**Request (verbatim):** P2-26 detail-page layout (tasks/phase-2.md). Unattended run per memory: take recommended options, merge on completion with a PR.

Task [P2-26](../../../tasks/phase-2.md#layouts), Recipe B. Catalog row: `detail-page`, "Users study one record with related data and actions", regions `header`, `summary`, `main`, `aside` ([layout-rules.md](../../../docs/layout-rules.md#layout-catalog)). The spec is [registry/layouts/detail-page/detail-page.md](../../../registry/layouts/detail-page/detail-page.md).

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Same arrangement as `dashboard`: header, summary, then a row where main takes two thirds and the aside the trailing third from 1024 px; stacked below. `section-gap` between header, summary and the row, `gap-lg` inside the row | Aside beside both summary and main; side by side from 768 px | One rule for every layout with an aside keeps pages consistent; the 1024 px breakpoint is the one `dashboard` and `settings` use. |
| No props but `class`; no landmark | A `loading` prop, as `settings` | Each region loads on its own, as in `dashboard`: busy state belongs to the region's blocks. app-shell's `main` is the landmark. |
| `meta.states` lists all four | Leaving out `empty` | The record exists, but its related data (orders, activity) can be empty. |
| The demo is one customer: a breadcrumb in the topbar, name and actions in the header, key fields as a description list in the summary, their orders in main and their activity in the aside | An order with line items | The fixtures hold customers, orders and activity; a customer page uses all three without new fixture data. |

## Acceptance criteria

- **AC-001** Spec, Regions: header, summary, main and aside render in that order, `section-gap` apart; a region with no slot renders no element.
- **AC-002** Spec, Responsive: from 1024 px main takes two thirds of the row beside the aside, `gap-lg` apart, the aside on the left in right-to-left text; main or the aside alone fills the row.
- **AC-003** Spec, Responsive: below 1024 px main stacks above the aside, and at 375 px nothing scrolls sideways in each demo state.
- **AC-004** Definition of done 3: axe reports no violations in each demo state, light and dark, and at 375 px.
- **AC-005** Recipe B accept: `heart-ui audit` passes every check on the demo.
- **AC-006** Definition of done 1, 4–6: the registry build includes `detail-page` as a layout with every `meta` field.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/layouts/detail-page/DetailPage.test.ts › DetailPage › regions | `pnpm test:browser registry/layouts/detail-page/ -t "regions"` |
| AC-002 | registry/layouts/detail-page/DetailPage.test.ts › DetailPage › wide, direction | `pnpm test:browser registry/layouts/detail-page/ -t "wide|direction"` |
| AC-003 | registry/layouts/detail-page/DetailPage.test.ts › DetailPage › narrow, 375 px | `pnpm test:browser registry/layouts/detail-page/ -t "narrow|375 px"` |
| AC-004 | registry/layouts/detail-page/DetailPage.test.ts › DetailPage › axe | `pnpm test:browser registry/layouts/detail-page/ -t "axe"` |
| AC-005 | tests/layout-audit.test.ts › layout demos › include every layout built so far; pass heart-ui audit: detail-page | `pnpm exec vitest run tests/layout-audit.test.ts` |
| AC-006 | tests/registry-build.test.ts › writes valid items and index | `pnpm exec vitest run tests/registry-build.test.ts -t "valid items and index"` |

## Must never break

- Every other item, its baselines and its demo; `app-shell` and the components the demo uses are not changed.
- No token value or name changes, and `@heart-ui/theme` is not changed.
- No `window` or `document` at setup: the demo renders under Nuxt SSR with no hydration warning.

## Out of scope

- The `page-header`, `profile-summary`, `stats-row` and `activity-feed` blocks: their own tasks (P2-28, P2-47, P2-34, P2-36). The demo fills the regions with components until they exist.
- A delete action and its `confirm-dialog` (P2-39).

## Review

- **What fired, and who chose it:** code and security ran together from round 1. Nobody was asked, because the risk is low. Code fired because `## Public Surface` is not `- none` (`DetailPage`). Security fired because `.changeset/detail-page.md` matches `areas.sensitive` (`.changeset/**`). UI didn't fire, because config has no `areas.ui`.
- **Verdicts:**
  - Security r1 (`sdlc:code-reviewer` on opus) → `security-r1.md` → `VERDICT: PASS`, no findings: the layout renders slots only, the demo interpolates fixture data, no new dependency.
  - Dependency audit r1 (`pnpm audit --prod`) → `dependency-audit-r1.md` → `VERDICT: PASS`. The two moderates (glob, minimatch) are the same pre-existing ones in the Nuxt playground's build chain; rated low.
  - Code r1 (built-in `code-review high`) → `code-reviewer-r1.md` → `VERDICT: FAIL — C1–C5`, all low bugs in the demo, rated by me: C1 an order count beside "Orders couldn't load"; C2 skeleton pairs taller than the text they stand for; C3 the deprecated `break-words`; C4 demo data contradicting itself (free plan vs an upgrade, the signed-in user as the viewed customer); C5 the breadcrumb's current page reading "Customer".
  - Code r2 (closing check) → `code-reviewer-r2.md` → `VERDICT: PASS`. C1, C3 and C5 gone; it found no highs. Its medium and low demo bugs were fixed without another round: R2-1 the upgrade event repeated, R2-2 the merged skeleton bars, R2-3 an empty-state team customer with no history, R2-4 two currencies for one customer, R2-5 the Details card changing shape in the error state.
- **Fixed:** the demo shows Grace Hopper (team plan) with one upgrade and no sign-up in her feed; the empty state is a customer who just signed up (free, trial); totals are in euros; the breadcrumb sits in the header and names the record; skeleton text bars are half a line tall inside a line box; the error state keeps the Orders field and reads "Couldn't load".
- **Tickets:** none new. The open ones from P2-25 still apply here: dark-mode `Skeleton` inside `Card` is hard to see, and layout tests leave their `<main>` root in the body.
- **Drift and manual checks:** see the state file's `## Deviations` (the two review fix rounds, demo and baselines only). There are no manual ACs. `pnpm check:item detail-page` passed all 8 steps before review; `verify.py` passed after each fix round. The 30 visual baselines (default theme only, as for every layout) need human approval.
