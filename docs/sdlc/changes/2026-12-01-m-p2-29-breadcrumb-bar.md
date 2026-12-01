# P2-29 Breadcrumb bar

## Why

**Request (verbatim):** P2-29 breadcrumb-bar block (tasks/phase-2.md), following P2-28 page-header as the reference block

Task [P2-29](../../../tasks/phase-2.md#blocks), Recipe B. Catalog row: `breadcrumb-bar`, Chrome, fits `topbar` and `header` ([layout-rules.md](../../../docs/layout-rules.md#block-catalog)). `page-header`'s spec already sends the trail of parent pages here ("use `breadcrumb-bar` in the `header` slot"), and its demo hand-builds one from `Breadcrumb` parts today. The block turns a list of pages into that trail and keeps it short: a long trail folds its middle into a menu, and below 768 px only the parent and the current page stay. The spec is [registry/blocks/breadcrumb-bar/breadcrumb-bar.md](../../../registry/blocks/breadcrumb-bar/breadcrumb-bar.md).

**The user's words:** None asked (decisions delegated, as for every task in this run).

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Data: `items: { label, href? }[]`; the last item is the current page (never a link); an ancestor without `href` renders as plain text | Slots of `BreadcrumbItem`s | The block must render each ancestor twice (in the trail and as a menu item); a slot can't be split. |
| A `link` scoped slot (`{ item }`) renders an ancestor's link, in the trail and in the menu, through `asChild`, for `RouterLink` or `NuxtLink` | A `linkAs` component prop that maps `href` to `to` | One slot works with any router link and its own props, as `BreadcrumbLink`'s `asChild` does; the block never binds `href` onto it. |
| From 768 px up to four items all show; past four, the first item, a "More pages" menu (`moreLabel`), the parent and the current page | Folding past three; never folding | Four levels fit a 768 px row; the root and the parent are the two links people use most. |
| Below 768 px up to two items show; past two, the menu, the parent and the current page | A lone "Back to parent" link | The menu keeps every level reachable, as page-header's menu keeps every action. |
| CSS picks which trail items and separators show (`max-md:hidden`, `md:hidden`); the menu lists the ancestors that are hidden when it opens | `matchMedia` or a 768 px literal in the block | The server renders the same markup at every width, and `registry/` takes no pixel literals. The menu's items mount only while it is open. |
| A menu left open closes when its trigger hides (the window grows past 768 px), and focus moves to the parent's link | Leaving it open | Same rule and reason as page-header (Reka would return focus to a hidden trigger). |
| The menu trigger is a ghost `Button` drawn as three dots, named by `moreLabel` | An ellipsis icon | The icon set has none, and adding one changes `icon`, which `add` can't upgrade (P2-08). |
| The menu items are links: `DropdownMenuItem` with `as-child`, which falls through to Reka's item | Changing `DropdownMenuItem` | No component changes; Enter on a menu item clicks its link. |
| `meta.states` is `long` only | `empty`, `loading`, `error` | The trail holds no data region, as page-header (docs/questions.md, P2-28). |
| The demo is `page-header` in `detail-page`'s `header`, with the bar in its `header` slot | The bar alone | Block demos are screens (A1); this is where the bar goes. |

**Proposals not asked for:** None.

## Acceptance criteria

- **AC-001** Spec, Data: the bar is a `nav` landmark named by `navLabel` holding an ordered list; ancestors with `href` are links to it, in order; the last item is the current page (`aria-current="page"`, not a link); an ancestor without `href` is plain text.
- **AC-002** Spec, Responsive: at 1280 and 768 px up to four items all show, with a separator between each two and no menu.
- **AC-003** Spec, Responsive: at 1280 px past four items only the first, the "More pages" menu, the parent and the current page show; the menu lists the hidden ones in order, as links to their pages.
- **AC-004** Spec, Responsive: at 375 px one or two items show with no menu; past two only the menu, the parent and the current page show, separators sit only between shown items, and the menu lists every earlier ancestor in order; choosing one by keyboard follows its link.
- **AC-005** Spec, Data: the `link` slot renders each ancestor's link in the trail and in the menu, and the block binds no `href` over it.
- **AC-006** Spec, Responsive: a menu open at 375 px closes when the window grows past 768 px with four items, and focus moves to the parent's link.
- **AC-007** layout-rules.md, Responsive: at 375 px every shown link and the menu trigger are at least `control-md` tall.
- **AC-008** Definition of done 3: axe reports no violations in each demo state, light and dark, and at 375 px with the menu open; nothing scrolls sideways at 375 px.
- **AC-009** Recipe B accept: `heart-ui audit` passes every check on the demo.
- **AC-010** Definition of done 1, 4–6: the registry build includes `breadcrumb-bar` as a block with every `meta` field.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts › BreadcrumbBar › content | `pnpm test:browser registry/blocks/breadcrumb-bar/ -t "content"` |
| AC-002 | registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts › BreadcrumbBar › from 768 px › shows up to four items | `pnpm test:browser registry/blocks/breadcrumb-bar/ -t "up to four items"` |
| AC-003 | registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts › BreadcrumbBar › from 768 px › past four | `pnpm test:browser registry/blocks/breadcrumb-bar/ -t "past four"` |
| AC-004 | registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts › BreadcrumbBar › at 375 px › one or two items; past two; by keyboard | `pnpm test:browser registry/blocks/breadcrumb-bar/ -t "one or two items|past two|by keyboard"` |
| AC-005 | registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts › BreadcrumbBar › link slot | `pnpm test:browser registry/blocks/breadcrumb-bar/ -t "link slot"` |
| AC-006 | registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts › BreadcrumbBar › at 375 px › closes the menu past 768 px | `pnpm test:browser registry/blocks/breadcrumb-bar/ -t "closes the menu"` |
| AC-007 | registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts › BreadcrumbBar › at 375 px › control-md tall | `pnpm test:browser registry/blocks/breadcrumb-bar/ -t "control-md tall"` |
| AC-008 | registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts › BreadcrumbBar › axe | `pnpm test:browser registry/blocks/breadcrumb-bar/ -t "axe"` |
| AC-009 | tests/layout-audit.test.ts › block demos › include every block built so far; pass heart-ui audit | `pnpm exec vitest run tests/layout-audit.test.ts -t "block"` |
| AC-010 | tests/registry-build.test.ts › writes valid items and index | `pnpm exec vitest run tests/registry-build.test.ts -t "valid items and index"` |

## Must never break

- Every other item, its baselines and its demo; the components the block uses are not changed.
- No token value or name changes, and `@heart-ui/theme` is not changed.
- No `window` or `document` at setup: the demo renders under Nuxt SSR with no hydration warning.

## Out of scope

- Moving the layout demos' hand-built breadcrumbs onto the block.
- Trailing actions in the bar (a topbar's own controls stay in the topbar).

## Review

- **Recommended and chosen:** security, because the diff touches `areas.sensitive` (`.changeset/**`); code, because `## Public Surface` adds `export BreadcrumbBar` and `export BreadcrumbBarItem`; chosen by the trigger table (low risk, not asked).
- **Verdicts:** security → `.sdlc/.work/findings/2026-12-01-m-p2-29-breadcrumb-bar/security-r1.md` → PASS (no findings); dependency audit (`pnpm audit --prod`) → `dependency-audit-r1.md` → PASS (DA-001, one moderate `minimatch` advisory only via `apps/playground-nuxt` > nuxt, on main before this change: low); code (built-in `code-review high`) → `code-reviewer-r1.md` FAIL — CR-001 (high), CR-002 to CR-005 (medium bugs); `code-reviewer-r2.md` FAIL — CR2-004 (high), CR2-001 to CR2-003 and CR2-005 (medium bugs), CR2-006 (low); `code-reviewer-r3.md` → PASS (no high; CR3-001 to CR3-003 medium bugs, CR3-004 low bug, CR3-005 and CR3-006 low, fixed or decided before Ship).
- **Fixed:** CR-001 (high) with a `link` slot, an ancestor without `href` went through the slot instead of text or a disabled menu item: the slot renders only for an `href` (and its prop is typed so, CR2-006), tested in › link slot › renders an ancestor without href as text. CR2-004 (high) focus that fell back to the current page showed no ring: it takes `tabindex` only while focused and has the links' `focus-visible` ring, tested › shows a focus ring on the current page. Medium and low bugs, each with a test first: CR-002 menu keys by position; CR-003, CR3-004 the focus fallback (parent, else the nearest earlier control, else the current page; Reka's own return only when nothing took focus); CR-004, CR2-001, CR3-001 focus on the menu or the closed trigger moves into the trail when it unmounts or hides, and the menu never remounts open; CR-005, CR2-003 the trigger itself is observed; CR2-002, CR3-002 the open menu re-reads its list when the items change, in place too; CR2-005 the position marker sits on each `li`, so a slot link that drops attributes still folds. CR-002, CR-005, CR2-003 and CR3-003's tests passed before their fixes (not reproduced) and stay as guards. A guard that focus is left alone once the user left the trigger failed first and passes.
- **Tickets:** CR3-006 a pointer user whose menu closes on a resize sees no ring on the current page: kept, logged in `docs/questions.md`. CR3-005 (the spec's focus line) is fixed in `breadcrumb-bar.md`.
- **Drift and manual checks:** four test-changes in `BreadcrumbBar.test.ts` (prettier after the red step, then each round's tests), each re-recorded red at the base. No manual ACs. 12 baselines (`blocks-breadcrumb-bar-*`, default theme) await human approval at merge; `pnpm check:item breadcrumb-bar` passed all 8 steps.
- **Security:** no findings; the hrefs come from the developer, as in `breadcrumb` and `page-header`.
- **Lessons filed:** a recurring-defect line for a focus fallback onto a non-interactive element with no visible ring.
