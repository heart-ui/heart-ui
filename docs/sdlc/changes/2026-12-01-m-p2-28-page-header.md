# P2-28 Page header

## Why

**Request (verbatim):** P2-28 page-header block (tasks/phase-2.md, block catalog in docs/layout-rules.md)

Task [P2-28](../../../tasks/phase-2.md#blocks), Recipe B, the first block. Catalog row: `page-header`, Chrome, fits `header` ([layout-rules.md](../../../docs/layout-rules.md#block-catalog)). The rules it carries: "One `page-header` per screen: title, optional description, actions on the trailing side" (Page structure), "Page-level actions go in `page-header`" (Actions), and "below 768 px … `page-header` actions collapse into a menu past two" (Responsive). Every layout's `header` region names it, and their demos hand-build it today. The spec is [registry/blocks/page-header/page-header.md](../../../registry/blocks/page-header/page-header.md).

**The user's words:** asked whether blocks follow layouts' one-theme screenshots: "Default theme only (Recommended)" (its own record, [2026-12-01-s-block-visuals-one-theme](2026-12-01-s-block-visuals-one-theme.md), on this branch).

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Actions are data: `actions: { id, label, variant?, disabled?, loading? }[]` and one `select(id)` event | An `actions` slot of Buttons | The block must render each action twice (a button, and a menu item below 768 px); a slot can't be split into menu items. |
| Past two actions, below 768 px the `primary` action (else the last) stays a button and the others go into a "More actions" menu (`moreLabel`) placed just before it, in order; one or two actions never collapse | Collapsing every action into one menu; keeping the first two | The page's primary action stays one tap away and two controls fit beside nothing at 375 px. |
| CSS picks the copy (`max-md:hidden` on folded buttons, `md:hidden` on the menu trigger) | A `ResizeObserver` or `matchMedia` | The server renders the same markup at every width and nothing switches after hydration; the menu's items only mount while it is open, so no copy is read twice. |
| Props `title` (required, the screen's one `h1`), `description`, `actions`, `moreLabel`; slots `header` (above: a breadcrumb), `leading` (before the title: an avatar), `footer` (below: badges, tabs) | A `title` slot; a heading-level prop | One `page-header` per screen, so it is always the `h1`; text by prop, extra content by the conventional slot names. |
| An action without a variant is a Button's default (`secondary`) | Defaulting to `outline` | No second default to learn. |
| `meta.states` is `long` only | `empty`, `loading`, `error` | The header holds no data region: the page passes the title it has. |
| The demo is a screen: the `header` region of `detail-page`, with a breadcrumb, an avatar and a status badge | A bare block demo | `heart-ui audit` checks screens (A1 needs a layout root), and Recipe B asks the demo to pass it. The test that audits layout demos audits every block demo too. |

## Acceptance criteria

- **AC-001** Spec, Data: the title renders as the one `h1` with the description under it; the `header` slot sits above the title, `leading` before it and `footer` below; an empty slot or no description renders no element.
- **AC-002** Spec, Responsive: at 1280 and 768 px every action shows as a button, in the order given, ending at the trailing edge, and no menu shows.
- **AC-003** Spec, Data: each button has its action's variant; choosing one sends `select` with its id; a disabled or loading action sends nothing.
- **AC-004** Spec, Responsive: at 375 px one or two actions stay buttons with no menu.
- **AC-005** Spec, Responsive: at 375 px past two actions only the primary action (else the last) and a "More actions" menu just before it show; the menu lists the others in order (a `danger` action as a danger item, a disabled or loading one disabled), and choosing one by keyboard sends `select` with its id.
- **AC-006** layout-rules.md, Responsive: at 375 px every shown control is at least `control-md` tall.
- **AC-007** Definition of done 3, spec States: axe reports no violations in each demo state, light and dark, and at 375 px with the menu open, and nothing scrolls sideways at 375 px.
- **AC-008** Recipe B accept: `heart-ui audit` passes every check on the demo.
- **AC-009** Definition of done 1, 4–6: the registry build includes `page-header` as a block with every `meta` field.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/page-header/PageHeader.test.ts › PageHeader › content | `pnpm test:browser registry/blocks/page-header/ -t "content"` |
| AC-002 | registry/blocks/page-header/PageHeader.test.ts › PageHeader › actions › shows every action as a button in order, on the trailing side, from 768 px | `pnpm test:browser registry/blocks/page-header/ -t "from 768 px"` |
| AC-003 | registry/blocks/page-header/PageHeader.test.ts › PageHeader › actions › gives each button its variant; sends nothing | `pnpm test:browser registry/blocks/page-header/ -t "its variant|sends nothing"` |
| AC-004 | registry/blocks/page-header/PageHeader.test.ts › PageHeader › collapse at 375 px › keeps one or two actions as buttons, with no menu | `pnpm test:browser registry/blocks/page-header/ -t "one or two actions"` |
| AC-005 | registry/blocks/page-header/PageHeader.test.ts › PageHeader › collapse at 375 px › past two; keeps the last; by keyboard; disabled menu item | `pnpm test:browser registry/blocks/page-header/ -t "past two|keeps the last|by keyboard|disabled menu item"` |
| AC-006 | registry/blocks/page-header/PageHeader.test.ts › PageHeader › collapse at 375 px › keeps every control control-md tall | `pnpm test:browser registry/blocks/page-header/ -t "control-md tall"` |
| AC-007 | registry/blocks/page-header/PageHeader.test.ts › PageHeader › axe | `pnpm test:browser registry/blocks/page-header/ -t "axe"` |
| AC-008 | tests/layout-audit.test.ts › block demos › include every block built so far; pass heart-ui audit: page-header | `pnpm exec vitest run tests/layout-audit.test.ts -t "block"` |
| AC-009 | tests/registry-build.test.ts › writes valid items and index | `pnpm exec vitest run tests/registry-build.test.ts -t "valid items and index"` |

## Must never break

- Every other item, its baselines and its demo; the components the block uses are not changed.
- No token value or name changes, and `@heart-ui/theme` is not changed.
- No `window` or `document` at setup: the demo renders under Nuxt SSR with no hydration warning.
- The layout demos keep their hand-built headers: moving them onto the block is a later change.

## Out of scope

- Link actions (`href`, `RouterLink`): a page navigates in its `select` handler.
- Rewriting the layout demos and specs to use the block.

## Review

- **Recommended and chosen:** security, because the diff touches `areas.sensitive` (`.changeset/**`); code, because `## Public Surface` adds `export PageHeader` and `export PageHeaderAction`; chosen by the trigger table (low risk, not asked).
- **Verdicts:** security → `.sdlc/.work/findings/2026-12-01-m-p2-28-page-header/security-r1.md` → PASS (no findings); dependency audit (`pnpm audit --prod`) → `dependency-audit-r1.md` → PASS (one moderate `minimatch` advisory, only via `apps/playground-nuxt` > nuxt, on main before this change: low); code (built-in `code-review high`) → `code-reviewer-r1.md` FAIL — CR-001, CR-002, CR-003, CR-005, CR-006; `code-reviewer-r2.md` FAIL — CR2-001 (round cap 2: the user chose one more fix round, then set `review_rounds` 5); `code-reviewer-r3.md` FAIL — CR3-001; `code-reviewer-r4.md` → PASS (medium and low bugs, fixed before Ship).
- **Fixed:** CR-002 (high) the actions fell to the leading side when the title row wrapped: `ms-auto` and `justify-end` on the actions row, tested in `PageHeader.test.ts` › long content and resizes. CR2-001 / CR3-001 (high) the menu stayed open past 768 px after its trigger remounted, because a template ref inside `v-for` is an array Vue updates in place: the trigger is now found in the actions row after each render, tested by a real remount (four, two, four actions). Medium and low bugs, each with a failing test first: CR-001, CR2-002 and CR3-006 the demo's status named another state's action; CR-003 the menu stayed open with its hidden trigger; CR-005 a long label scrolled the page sideways at 375 px (it truncates now, `*:min-w-0` on the Button); CR-006 the demo's badge ignored the customer's status; CR2-003, CR3-002, CR3-003, CR4-002 and CR4-003 focus dropped to the page when the menu closed on a resize or unmounted (it now goes to the kept action, else the first enabled one, skipping disabled and loading); CR2-004 and CR3-005 the hidden check (now `getClientRects()`, which older Safari has); CR4-001 the menu reopened by itself when the kept action was replaced (the reset now keys on its id). CR2-004's squeeze test passed before its fix (not reproduced) and stays as a guard.
- **Tickets:** CR-008 `tests/layout-audit.test.ts` pins the block list, so each block task adds its name (kept on purpose, as for layouts: it catches a block that silently drops out). CR2-005 a truncated action label has no tooltip for sighted pointer users. The layout demos still hand-build their headers; moving them onto this block is a later change.
- **Drift and manual checks:** the deviations: five test-changes in `PageHeader.test.ts` (an axe check scoped to the open menu after its fade, then the review rounds' tests and behaviour names for its groups), `PageHeader.demo.test.ts` (new, then two changes), `DemoStates.test.ts`, `DemoStates.vue` (a `change` event), and `item.json`'s `@vueuse/core@15.1.0` dependency. `.sdlc/config.json` carries `review_rounds: 5`, which the user set mid-feature. No manual ACs. 12 baselines (`blocks-page-header-*`, default theme) await human approval at merge.
- **Lessons filed:** a recurring-defect line for an element ref inside `v-for` used as a live target.
