# P2-31 Notification list

## Why

**Request (verbatim):** P2-31 notification-list block (tasks/phase-2.md). Unattended run per memory: decide in-flow, open a PR, follow the same pattern as P2-28..P2-30.

Task [P2-31](../../../tasks/phase-2.md#blocks), Recipe B. Catalog row: `notification-list`, Chrome, fits a `topbar` popover and an `aside` ([layout-rules.md](../../../docs/layout-rules.md#block-catalog)); `app-shell`'s spec puts it "in a popover" in the topbar. The spec is [registry/blocks/notification-list/notification-list.md](../../../registry/blocks/notification-list/notification-list.md).

**The user's words:** None asked (decisions delegated, as for every task in this run).

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| The block is the list only; the app puts it in a `Popover` or an aside | A block that owns the bell trigger and its popover | One block fits both regions the catalog names; the popover's trigger and count belong to the topbar. |
| Data: `notifications: { id, title, description?, time, datetime?, href?, read? }[]`, `loading`, `error`; events `select`, `markAllRead`, `retry` | Formatting dates in the block | User-facing text enters by prop; the app owns locale and relative time. `datetime` feeds `<time datetime>`. |
| A `link` scoped slot (`{ notification }`) renders a notification's link, as in `breadcrumb-bar` and `user-menu` | A `linkAs` prop | Same pattern as the earlier blocks. |
| Unread: a dot plus `unreadLabel` read to screen readers; "Mark all as read" shows only while one is unread | A count in the block's header | Colour never carries meaning alone; the count belongs to the trigger. |
| The title is a heading, level by `headingLevel` (default 2) | A fixed `h2` | The aside of a page under an `h1` and a popover want different levels. |
| `meta.states`: `empty`, `loading`, `error`, `long` | `long` only | Unlike the other chrome blocks this one holds a data region. |
| Demo: `AppShell`; the topbar's "Notifications (n)" button opens the list in a popover; the page shows the list in a card as an aside would, following the state switch | A demo with the popover open on load | Screenshots and axe see every state without an overlay; the popover is tested in the browser tests. The icon set has no bell, so the trigger is text. |

**Proposals not asked for:** None.

## Acceptance criteria

- **AC-001** Spec, Data: the list shows a heading (`headingLabel`, at `headingLevel`), then each notification in order as a list item with its title, description and time (`<time datetime>` when `datetime` is set); an unread one has a dot and `unreadLabel` for screen readers, a read one neither.
- **AC-002** Spec, Data: a notification with `href` is a link to it, and following it emits `select` with the notification; the `link` slot renders the link instead, and the block binds no `href` over it; one without `href` is plain text.
- **AC-003** Spec, States: "Mark all as read" (`markAllReadLabel`) shows only while a notification is unread, and choosing it emits `markAllRead` once.
- **AC-004** Spec, States: with no notifications, an empty state titled `emptyLabel` shows, and no "Mark all as read".
- **AC-005** Spec, States: `loading` shows three skeleton rows in a busy list and no empty state; `error` shows a danger alert with `errorLabel` and a `retryLabel` button that emits `retry`.
- **AC-006** Spec, Responsive and States: at 375 px in a popover, long titles and descriptions wrap, the panel fits the window and nothing scrolls sideways; rows and "Mark all as read" are at least `control-md` tall.
- **AC-007** Definition of done 3: axe reports no violations in each demo state, light and dark, and at 375 px with the popover open.
- **AC-008** Recipe B accept: `heart-ui audit` passes every check on the demo.
- **AC-009** Definition of done 1, 4–6: the registry build includes `notification-list` as a block with every `meta` field.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/notification-list/NotificationList.test.ts › NotificationList › list | `pnpm test:browser registry/blocks/notification-list/ -t "list"` |
| AC-002 | registry/blocks/notification-list/NotificationList.test.ts › NotificationList › links | `pnpm test:browser registry/blocks/notification-list/ -t "links"` |
| AC-003 | registry/blocks/notification-list/NotificationList.test.ts › NotificationList › mark all read | `pnpm test:browser registry/blocks/notification-list/ -t "mark all read"` |
| AC-004 | registry/blocks/notification-list/NotificationList.test.ts › NotificationList › empty | `pnpm test:browser registry/blocks/notification-list/ -t "empty"` |
| AC-005 | registry/blocks/notification-list/NotificationList.test.ts › NotificationList › loading and error | `pnpm test:browser registry/blocks/notification-list/ -t "loading and error"` |
| AC-006 | registry/blocks/notification-list/NotificationList.test.ts › NotificationList › at 375 px | `pnpm test:browser registry/blocks/notification-list/ -t "at 375 px"` |
| AC-007 | registry/blocks/notification-list/NotificationList.test.ts › NotificationList › axe | `pnpm test:browser registry/blocks/notification-list/ -t "axe"` |
| AC-008 | tests/layout-audit.test.ts › block demos › include every block built so far; pass heart-ui audit | `pnpm exec vitest run tests/layout-audit.test.ts -t "block"` |
| AC-009 | tests/registry-build.test.ts › writes valid items and index | `pnpm exec vitest run tests/registry-build.test.ts -t "valid items and index"` |

## Must never break

- Every other item, its baselines and its demo; the components the block uses are not changed.
- No token value or name changes, and `@heart-ui/theme` is not changed.
- No `window` or `document` at setup: the demo renders under Nuxt SSR with no hydration warning.

## Out of scope

- A bell icon in `registry/lib/icon` and an unread count badge on the trigger.
- Read and unread tabs, filters and paging (agent-support scenario 18 uses `list-filters` for a notification center).

## Review

- **What fired and why:**
  - Security, because the diff touches `areas.sensitive` (`.changeset/**`).
  - Code, because `## Public Surface` adds `export NotificationList` and `NotificationListItem`.
  - Both chosen by the trigger table (low risk, not asked).
- **Verdicts:**
  - Security: `.sdlc/.work/findings/2026-12-01-m-p2-31-notification-list/security-r1.md` PASS. SEC-1 is low and a ticket.
  - Dependency audit (`pnpm audit --prod`): `dependency-audit-r1.md` PASS. DA-001 (critical `cross-spawn`) and DA-002 (moderate `minimatch` and `glob`) reach the code only through the private Nuxt playground's tooling, were on main before, and are rated low.
  - Code (built-in `code-review high`):
    - `code-reviewer-r1.md` FAIL: CR-001 (high); CR-002 to CR-007 (bugs); CR-008 (docs gap).
    - `code-reviewer-r2.md` FAIL: CR2-001 (high); CR2-002 to CR2-008 (bugs).
    - `code-reviewer-r3.md` FAIL: CR3-001 and CR3-002 (high, a regression from the CR2-006 fix); CR3-003 to CR3-007 (bugs).
    - `code-reviewer-r4.md` PASS: no high; CR4-001 to CR4-005 and CR4-007 (bugs, fixed before Ship); CR4-006 (ticket).
  - The first code-review call targeted the base commit itself; it was rerun on the working-tree diff and only that run counts as round 1.
- **Fixed (high):**
  - CR-001, CR2-001, CR2-004: a choice that removes the focused control ("Mark all as read", "Try again" whether `error` clears or `loading` turns on, or a row its `select` drops) dropped focus to the page and out of a popover. Now one structural fix: an update that removes the focused element moves focus to the heading, which is focusable only until focus leaves it. It works inside a popover and inside a shadow root (CR4-002).
  - CR3-001, CR3-002: hiding the unread words on linked rows left a slot link carrying unread by colour alone, and browse mode skipped them. The block's own link now starts its name with the words. A plain row or a slot link reads them as text before the title, never hidden.
- **Fixed (medium and low bugs), each with a test first:**
  - CR-002, CR2-008: the demo's retry no longer fights the state switch. It counts each choice in a status line.
  - CR-003, CR2-005, CR3-004, CR4-005: `select(notification, elsewhere)` fires for a middle-button click too. `elsewhere` is true for a modified click, a download, a new tab or another named window. `_top`, `_parent` and this window's name stay in this tab.
  - CR-004: the demo and the Do recipe close the popover only on an in-tab follow.
  - CR-005: the unread words reach the link: by its name, or by the slot's `describedby`.
  - CR-006: a time without `datetime` is a `span`.
  - CR-007, CR2-002, CR2-003, CR3-003, CR4-001: loading hides the placeholder list. An always-mounted status announces `loadingLabel`, filled after the first frame.
  - CR2-006: superseded by CR3-001.
  - CR2-007, CR3-005: tests for focus inside a popover, retry with `error` set, and the demo.
  - CR3-006, CR4-003, CR4-004: `item.json` and the spec describe the loading status, where the unread words are read, and the double reading when a slot binds `describedby`.
  - CR3-007, CR4-007: the heading drops its tabindex when focus can't land.
  - Self-found while building: the touch-target test measured the inline link, and the first focus fix pulled focus off a link whose `select` marked the last unread one read. Both have tests.
- **Tickets:**
  - SEC-1: blocks bind item `href`s without a scheme check (`breadcrumb-bar`, `user-menu` and this one). A note in the block specs or a shared `safeHref` helper, library-wide.
  - CR4-006: no test reaches the heading tabindex cleanup when focus can't land, because an inert or hidden container blurs the element first.
  - CR-008: an empty notification list names no next action; logged in `docs/questions.md`.
- **Drift and manual checks:**
  - Deviations: each round's test changes (each recorded red at the base); prettier reformatting; `docs/questions.md`.
  - No manual ACs.
  - 30 baselines (`blocks-notification-list-*`, 5 states, default theme) await human approval at merge.
  - `pnpm check:item notification-list` passed all 8 steps.
- **Security:** no high or critical findings, no secrets. Hrefs come from the developer, as in the other blocks (SEC-1).
- **Lessons filed:** recurring-defect lines for a control removed by its own choice with no focus hand-off, for hiding screen-reader words on the assumption that a slot binds an optional prop, and for a live region inserted with its text.
