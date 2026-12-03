# P2-36 activity-feed

## Why

**Request (verbatim):** continue

The working loop's next ready task is P2-36 `activity-feed` (tasks/phase-2.md, Recipe B): the Data block for a record's history in the `aside` or `main` region of `detail-page` and `dashboard` ([block catalog](../../layout-rules.md#block-catalog)). Both layouts' specs already name it for their `aside`, and `notification-list` points to it for "a history of one record or account". Its spec is [activity-feed.md](../../../registry/blocks/activity-feed/activity-feed.md).

**The user's words:** None asked.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| A `Card as="section"` named by its title, like `chart-card` | A bare list with a heading, like `notification-list` | The feed sits in a page region, beside cards; `notification-list` is bare because it also lives in a popover. |
| The title is `headingLabel` (default "Activity") with `headingLevel` (2–6, default 2) | A required `title` prop | Only `*Label` props may carry English defaults (CLAUDE.md); the default is the usual name. |
| Each event: `summary` (a whole sentence), optional `actor`, `description`, `time` as shown and `datetime` for a `<time>` | Composing "{actor} {verb} {object}" in the block; icons per event kind | A sentence built from fragments can't be translated; event kinds differ per app. |
| Events are an `ol` named by the title, with a decorative marker and `separator` line | A `ul`; a marker per kind | Order is meaning (newest first). |
| `loading` wins over `error`, which wins over `empty`; three entry-shaped skeleton rows hidden from screen readers; a status mounted empty and filled after a painted frame says `loadingLabel`; no `aria-busy` anywhere | `aria-busy` on the card | Recurring defects on live regions and `aria-busy`; copies chart-card. |
| `error`: a danger alert and a retry button emitting `retry`; when the button goes away holding focus, focus moves to the title, focusable only until focus leaves (a window switch keeps it) | Focus falling to the page | Recurring defect: a control removed by its own choice; copies chart-card's hand-off. |
| `empty`: an `empty-state` titled `emptyLabel` with an `emptyActions` slot; no `empty` prop: an empty `events` list is empty | An `empty` prop | The block sees its data, unlike chart-card's slot. |
| No links, avatars, paging or "show more" | An `href` per event; a `loadMore` event | Not in the catalog row; a later item can add them without breaking this API. |
| The demo is `detail-page` in `app-shell` with a `page-header`, a details card in `main` and the feed in `aside` | The feed alone in `main` | Shows it where both layouts' specs put it. |

**Proposals not asked for:** None.

## Acceptance criteria

- **AC-001** The feed is a region named by `headingLabel` ("Activity"), shown as a heading of `headingLevel` (default 2), holding an ordered list named by the same heading with one item per event in the order given; each shows its summary, actor, description and time, the time as a `<time>` with `datetime` when one is given.
- **AC-002** While `loading`, three entry-shaped skeleton rows hidden from screen readers replace the list, the title stays, a status that was mounted empty says `loadingLabel` ("Loading activity") after a painted frame, no element is `aria-busy`, and loading shows over an error.
- **AC-003** With no events, an empty state titled `emptyLabel` ("No activity yet") holding the `emptyActions` slot replaces the list.
- **AC-004** With `error`, a danger alert says `errorLabel` ("Activity couldn't load") and a `retryLabel` ("Try again") button emits `retry`; when retry removes the button while it holds focus, focus moves to the title with a focus ring, which stops being focusable once focus leaves, but stays so when only the window loses focus; no focus moves when the error clears while focus is elsewhere.
- **AC-005** Long summaries, names and descriptions wrap inside the card; at 375, 768 and 1280 px nothing scrolls sideways, in any demo state at 375 px, and the retry button is at least `control-md` tall at 375 px.
- **AC-006** axe reports no violations in each demo state, light and dark, and at 375 px.
- **AC-007** `heart-ui audit` passes on the demo, and the registry build includes the block.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/activity-feed/ActivityFeed.test.ts › ActivityFeed › content | `pnpm test:browser registry/blocks/activity-feed/ -t "content"` |
| AC-002 | registry/blocks/activity-feed/ActivityFeed.test.ts › ActivityFeed › loading | `pnpm test:browser registry/blocks/activity-feed/ -t "loading"` |
| AC-003 | registry/blocks/activity-feed/ActivityFeed.test.ts › ActivityFeed › empty | `pnpm test:browser registry/blocks/activity-feed/ -t "empty"` |
| AC-004 | registry/blocks/activity-feed/ActivityFeed.test.ts › ActivityFeed › error | `pnpm test:browser registry/blocks/activity-feed/ -t "error"` |
| AC-005 | registry/blocks/activity-feed/ActivityFeed.test.ts › ActivityFeed › long content | `pnpm test:browser registry/blocks/activity-feed/ -t "long content"` |
| AC-006 | registry/blocks/activity-feed/ActivityFeed.test.ts › ActivityFeed › axe | `pnpm test:browser registry/blocks/activity-feed/ -t "axe"` |
| AC-007 | tests/layout-audit.test.ts › block demos; tests/registry-build.test.ts | `pnpm exec vitest run tests/layout-audit.test.ts tests/registry-build.test.ts` |

## Must never break

- Every other item's demo, baselines and SSR pages stay as they are.
- No token value or name changes; no new dependency.

## Out of scope

- Links from an event to what it is about, avatars, icons per event kind, paging or "show more": not in the catalog row; each can be added later as an optional field or event.
- Moving the `detail-page` and `dashboard` demos onto this block: a follow-up, so their baselines change in their own review.

## Review

- **Recommended and chosen:** three reviews, all chosen by the trigger table (low risk, not asked):
  - security, because the diff touches `areas.sensitive` (`.changeset/**`);
  - code, because `## Public Surface` exports `ActivityFeed` and `ActivityFeedEvent`;
  - UI, because the diff touches `areas.ui` (`.vue`).
- **Verdicts:**
  - **Security** (`sdlc:code-reviewer`), `security-r1.md`: PASS, no findings.
  - **Dependency audit** (`pnpm audit --prod`), `dependency-audit-r1.md`: PASS. The lockfile is unchanged, and all 27 advisories sit in the private Nuxt playground's tooling.
  - **UI** (`sdlc:ui-reviewer`), `ui-reviewer-r1.md`: PASS, with four lows: L1 (ticket), L2 (fixed with CR-004), L3 and L4 (fixed).
  - **Code, round 1** (built-in `code-review high`), `code-reviewer-r1.md`: FAIL on low bugs CR-002 to CR-005. CR-001, a medium, is not this change's bug.
  - **Code, round 2** (`sdlc:code-reviewer`), `code-reviewer-r2.md`: PASS. Every round 1 finding is gone, no fix added a bug, and nothing new was found.
- **Fixed:**
  - **No highs.**
  - **CR-002:** a dated P2-36 entry in `docs/questions.md`: actors are text only, with no `avatar` dependency.
  - **CR-003:** an empty `datetime` renders no attribute ("renders an empty datetime as a plain time with no datetime attribute", seen failing first).
  - **CR-004 with UI L2:** the timeline line stops as far from the next marker as it starts below its own, and the last event has none ("joins the markers with a line as far from the next marker as from its own", seen failing first).
  - **CR-005:** one wording for `datetime` in the spec and the source.
  - **UI L3 and L4:** the demo shows twelve distinct staff actions on the customer's record, and the long event's description is a comment.
- **Tickets:**
  - **CR-001:** `scripts/registry-api.ts` puts every prop default in single quotes, so a default with an apostrophe (`errorLabel` here; chart-card, notification-list and stats-row too) isn't valid TypeScript in the API snapshots and docs.
  - **UI L1:** the timeline line uses the `border` token, which barely shows on a dark card, as card edges do. A stronger divider colour needs a token task.
  - The `detail-page` and `dashboard` demos moving onto this block (Out of scope).
- **Drift and manual checks:** deviations cover:
  - the test changes for CR-003 and CR-004, each with a fresh red against the base;
  - the `docs/questions.md` entry;
  - the demo data.

  No `manual` AC. During Build, the full verify also caught a Prettier format issue in `item.json`, and `heart-ui audit` A2 flagged demo text (`#3320`, read as a hex colour), now `T-3320`.
- **Baselines:** 30 new activity-feed baselines, regenerated after the line and demo fixes, activity-feed only. They are listed in the PR for the owner's approval at merge (knowledge/conventions/agent-runs.md). No other item's baseline changed.
- **Security:** no findings. There is no new dependency and no `v-html`, and every caller string reaches the DOM through escaped interpolation or a component prop.
- **Lessons filed:** one line in [registry-items.md](../../../knowledge/gotchas/registry-items.md): demo text that looks like a colour fails audit A2.
