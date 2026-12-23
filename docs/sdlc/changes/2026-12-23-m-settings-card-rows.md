# Settings: a wide topic for card rows

## Why

**Request (verbatim):** "widen the settings layout for card rows"

A ticket from [P3-25](2026-12-21-m-p3-25-benchmark-rerun.md#review): benchmark spec 13 (billing) failed 3 of 5 runs after the docs fix, because a row of three plan cards doesn't fit in `settings` below 1280 px, so agents picked a wider layout. A probe inside `app-shell` with the topic nav measured the options column at 464 px at 768, 534 at 1024, 726 at 1280 and 768 at 1440 (capped). The `content-narrow` cap binds only from 1440; below that the sidebar (256 px) and the side nav column (a quarter of the row) take the room. The owner chose an optional `wide` prop over lifting the cap alone or dropping the side nav for every page.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| `wide` (boolean, default `false`): the nav sits above the options at every width, and the options fill the row up to `content-max`. Without it nothing changes | Lifting the cap only; nav above for every settings page | The owner's choice. The cap alone helps only from 1440 px; always stacking the nav changes every existing screen and its baselines. Forms keep the narrow column, as `layout-rules.md` asks |
| The demo and its baselines stay as they are; the browser tests measure `wide`, and `settings.md` shows it with a row of cards | A new demo state or a second demo | Demo states are data states (empty, loading, error, long); `wide` is a choice of the page, not a state |
| `settings` goes to 0.3.0 with a `heart-ui` minor changeset | A patch | A new prop is a new feature of the item |

## Acceptance criteria

- **AC-001** With `wide`, the nav sits above the options at every width, from 375 to 1920 px, side by side never.
- **AC-002** With `wide`, the options fill the row up to `content-max`, aligned to the start.
- **AC-003** Inside `app-shell` with the nav, a `wide` topic's options are wide enough for three cards side by side (at least 200 px each, `gap-md` apart) from 1024 px.
- **AC-004** `settings.md` lists `wide` in its Props and says a topic with a row of cards, such as billing's plans, sets it; the metadata agents read (`regions.default`) says the same; neither says the cards stack below 1280 px any more.
- **AC-005** `settings` is at 0.3.0, its API snapshot lists `wide`, and a pending changeset bumps `heart-ui` by a minor.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/layouts/settings/Settings.test.ts › the wide prop › stacks | `pnpm test:browser registry/layouts/settings/ -t "stacks the nav above the options"` |
| AC-002 | registry/layouts/settings/Settings.test.ts › the wide prop › fills | `pnpm test:browser registry/layouts/settings/ -t "fills the row up to content-max"` |
| AC-003 | registry/layouts/settings/Settings.test.ts › the wide prop › fits | `pnpm test:browser registry/layouts/settings/ -t "fits three cards side by side"` |
| AC-004 | tests/layout-guidance.test.ts › settings wide | `pnpm exec vitest run tests/layout-guidance.test.ts -t "settings wide"` |
| AC-005 | tests/layout-guidance.test.ts › settings version | `pnpm exec vitest run tests/layout-guidance.test.ts -t "settings version"` |

## Must never break

- Without `wide`, `settings` lays out exactly as before: every existing test and baseline passes unchanged.
- No token changes.

## Out of scope

- The app-shell sidebar's width at 768 px (cards stay narrow there); the benchmark rerun (spec 13 can be checked later with `pnpm benchmark --spec 13`).

## Review

**What fired:** Security, because the diff touches `.changeset/**` (`areas.sensitive`); Code, because `## Public Surface` adds `settings`' `wide` prop. UI didn't fire. Both ran without asking (low-risk M).

**Round 1.**
- Security (`sdlc:code-reviewer`, security section): **PASS**. The prop picks between fixed class strings; the changeset bumps only `heart-ui`; the metadata is static text. Two notes outside its scope, both fixed: the P3-25 test kept a title for guidance this change replaces (renamed; its dropped assertions are replaced by stricter ones under "settings wide"), and P3-25's pending changeset still said the cards stack below 1280 px (it now points to `wide`).
- Code (built-in `code-review high --max-findings all`): **FAIL — CR1-1, CR1-2**, each rated medium and a bug.
  - CR1-1: the `wide` example used `md:grid-cols-3`, three 144 px cards at 768 px. Fixed: `lg:grid-cols-3`, with a test that failed first.
  - CR1-2: the documented topic nav (`lg:flex-col`, full-width buttons) stacked vertically above the cards in a wide topic, and the nav moves between a normal topic and a wide one. Fixed: `settings.md` says a wide topic writes its nav as a row, that the nav moves above, and to set `wide` on every topic of the area if it shouldn't; the example's nav is a row. Tested.

**Round 2.** Code (`sdlc:code-reviewer`, closing check): **PASS**. Both are gone in every instance; no fix added a bug; without `wide` the classes are the old ones byte for byte. Fixed as local corrections: L2-1, `regions.nav` and the Responsive bullet now say the nav stays above in a wide topic; L2-2, the example's test also checks its nav is a row.

**Tickets:** none.

**Drift:** recorded in `## Deviations` in the state file: each change to the locked guidance test, and the edit to P3-25's pending changeset.

**Manual checks:** the 27 settings visual shots match their baselines (the demo doesn't use `wide`). A probe inside `app-shell` measured the options row at 720 px at 1024 and 976 at 1280 with the nav above, which AC-003's test checks.

**Lessons filed:** none; the width finding is in the P3-25 record and this one.
