# P2-47 profile-summary

## Why

**Request (verbatim):** continue (the working loop's next ready task: P2-47 `profile-summary`, tasks/phase-2.md, Recipe B)

P2-47 `profile-summary` is the last block in the [block catalog](../../layout-rules.md#block-catalog): an Account block for `detail-page`'s `summary` and `aside` regions. It shows one person: a picture, or initials when there is none, then their name and a line such as their role, a few labelled fields, and actions such as Edit. Today `detail-page`'s demo hand-builds its summary as a card holding a description list, and no block shows a person. The `user-menu` block shows the signed-in person, but only inside its menu. P2-48 (the agent docs build) depends on every block up to this one.

The block only displays what the page passes, so it is `Risk: low`.

**The user's words:** None asked.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| A `card` holding a header: an `avatar` (`lg`), then the person's name as a heading at `headingLevel` (default 2, under `page-header`'s `h1`), and an optional `subtitle` line (a role, a team). An `actions` slot sits beside them and wraps below when the card is narrow. | A bare header with no card; the name as the page's `h1` | It sits in `detail-page`'s regions beside other cards. The page's own heading is `page-header`'s. |
| `person`: `{ name, subtitle?, avatarUrl?, initials? }`. The initials default to the first letter or digit of the name's first and last words, leaving out a bracketed note, which is `user-menu`'s rule copied into this block. The avatar is hidden from screen readers, since the name follows it. | Importing `user-menu`'s code | Blocks are copied into projects one at a time, so a block can't import another. The rule matches, so one person gets the same initials in both blocks. |
| `fields`: `{ id, label, value }[]`, shown as a description list under the header. A `value` slot (`{ field }`) renders a value differently, for example a `mailto:` link. Values are text. | An `href` per field | A slot lets a page use its own link component, and it never puts page data into an `href`. Earlier blocks take links in slots. |
| The fields' columns follow the card's width, not the window's. There is one column in a narrow `aside`, two from the container's `sm` size and four from its `3xl` size, through Tailwind's container queries (`@container`, `@sm:`, `@3xl:`). | Viewport breakpoints (`sm:`, `lg:`) | At 1280 px the same block is wide in `summary` and narrow in `aside`; viewport breakpoints would give the `aside` four squeezed columns. Container queries are core Tailwind v4 classes, not raw values. This is the registry's first use of them, so it is logged in `docs/questions.md`. |
| The four data-region states ([layout rules](../../layout-rules.md#states)): `loading` shows a skeleton shaped like the card (a round avatar, two header lines, then label and value lines, one pair per field or four), hidden from screen readers, with a status that reads `loadingLabel`. `error` shows a `danger` alert reading `errorLabel` and an outline button reading `retryLabel` that emits `retry`. With no fields, the card shows `emptyLabel` under the header ("No details yet."), and the `actions` slot offers the next step. `long` wraps. | An empty state with its own action | The actions already name the next step (Add details). Same prop names and shapes as `stats-row`. |
| When retry removes the button that had focus, focus moves to the card, which is focusable only until focus leaves it. | Losing focus to the page | `stats-row`'s pattern. |
| `meta.states` `empty`, `loading`, `error` and `long` | — | The four required states, each with baselines. |
| Demo: `app-shell` and `detail-page` for a customer account ("Northwind Traders"). The `summary` region holds its main contact; the `aside` holds the account owner, the same block narrow. Fields: email (a `mailto:` link through the slot), phone, location and local time; Edit as the contact's action. | A demo without the layout | It shows both regions the catalog names, at every width. |

**Proposals not asked for:** None. A status badge, a cover image and a follow button are left out (see Out of scope).

## Acceptance criteria

- **AC-001** The block shows a card with the person's avatar, their name as a heading at `headingLevel` (default 2), and the `subtitle` under it when given. Without a `person`, no heading or avatar shows. `data-slot="profile-summary"` is on the root.
- **AC-002** The avatar shows `avatarUrl` and falls back to the initials. The initials default to the first letter or digit of the name's first and last words, leaving out a bracketed note, and `initials` overrides them. The avatar is hidden from screen readers.
- **AC-003** `fields` show in order as a description list: each label is a term and each value its description. The `value` slot replaces a value's text. The `actions` slot renders beside the name; without one, nothing renders there.
- **AC-004** The fields lay out in one column when the card is narrower than the container `sm` size, two from `sm`, and four from `3xl`, whatever the window's width. A parent that sizes the card by its content still gets the card's full content width.
- **AC-005** With no fields, `emptyLabel` shows under the header and the actions still show.
- **AC-006** `loading` shows a skeleton hidden from screen readers: a round avatar and two lines in the header, then one label and value pair per field, or four, and an action's place when the `actions` slot is set, so it is as tall as the loaded card. A status reads `loadingLabel`; it is mounted empty and filled after mounting, so screen readers announce it.
- **AC-007** `error` shows a `danger` alert reading `errorLabel` and a button reading `retryLabel` that emits `retry`. When the button that had focus goes away, focus moves to the card, which stops being focusable once focus leaves it.
- **AC-008** Attributes and `class` go to the root; `class` is merged last.
- **AC-009** A long name, subtitle, label and value wrap inside the card at 375, 768 and 1280 px, in `summary` and in `aside`. Nothing scrolls sideways at 375 px in any demo state. The actions are at least `control-md` tall there.
- **AC-010** axe reports no violations in each demo state, light and dark, and at 375 px. `heart-ui audit` passes on the demo, and the registry build includes the block.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/profile-summary/ProfileSummary.test.ts › ProfileSummary › header | `pnpm test:browser registry/blocks/profile-summary/ -t "header"` |
| AC-002 | registry/blocks/profile-summary/ProfileSummary.test.ts › ProfileSummary › avatar | `pnpm test:browser registry/blocks/profile-summary/ -t "avatar"` |
| AC-003 | registry/blocks/profile-summary/ProfileSummary.test.ts › ProfileSummary › fields | `pnpm test:browser registry/blocks/profile-summary/ -t "fields"` |
| AC-004 | registry/blocks/profile-summary/ProfileSummary.test.ts › ProfileSummary › columns | `pnpm test:browser registry/blocks/profile-summary/ -t "columns"` |
| AC-005 | registry/blocks/profile-summary/ProfileSummary.test.ts › ProfileSummary › empty | `pnpm test:browser registry/blocks/profile-summary/ -t "empty"` |
| AC-006 | registry/blocks/profile-summary/ProfileSummary.test.ts › ProfileSummary › loading | `pnpm test:browser registry/blocks/profile-summary/ -t "loading"` |
| AC-007 | registry/blocks/profile-summary/ProfileSummary.test.ts › ProfileSummary › error | `pnpm test:browser registry/blocks/profile-summary/ -t "error"` |
| AC-008 | registry/blocks/profile-summary/ProfileSummary.test.ts › ProfileSummary › attributes | `pnpm test:browser registry/blocks/profile-summary/ -t "attributes"` |
| AC-009 | registry/blocks/profile-summary/ProfileSummary.test.ts › ProfileSummary › long content | `pnpm test:browser registry/blocks/profile-summary/ -t "long content"` |
| AC-010 | registry/blocks/profile-summary/ProfileSummary.test.ts › ProfileSummary › axe; tests/layout-audit.test.ts; tests/registry-build.test.ts | `pnpm test:browser registry/blocks/profile-summary/ -t "axe" && pnpm exec vitest run tests/layout-audit.test.ts tests/registry-build.test.ts` |

## Definition of Done

Not configured (`brief.py` prints no `definition of done`); the project's own [definition of done](../../conventions.md#definition-of-done) applies through `pnpm check:item profile-summary`.

## Must never break

- Every other item's demo, baselines and SSR pages stay as they are; `card`, `avatar`, `button`, `alert`, `skeleton`, `user-menu` and `detail-page` are unchanged.
- No token value or name changes; no new dependency.

## Failure modes

- **Untrusted input:** the name, subtitle, labels and values are shown as text, never as HTML, and no page data reaches an `href` or `src` except `avatarUrl` in the avatar's image → AC-002, AC-003.
- **A picture that fails to load:** the initials show → AC-002 (`avatar`'s fallback).
- **A name with no letters, or a bracketed note:** the initials rule copied from `user-menu`; an empty result shows an empty circle, never "undefined" → AC-002.
- **Retry removing the focused button** → AC-007.
- Concurrency, persisted data, migration and deploy: none apply.

## Out of scope

- A status badge, a cover image, follow or message buttons as built-ins: a page puts its own in the `actions` slot.
- Moving `detail-page`'s demo summary onto this block: a follow-up, so its baselines change in their own review.
- Sharing the initials rule between `user-menu` and this block: the registry has no shared place for block helpers yet.

## Review

- **Recommended and chosen:** security, code and UI, because the diff touches `.changeset/**` (`areas.sensitive`), `## Public Surface` adds `export ProfileSummary`, and it touches `.vue` files (`areas.ui`). Chosen by the trigger list (low risk, not asked).
- **Verdicts:**
  - Round 1: security → `.sdlc/.work/findings/2026-12-10-m-p2-47-profile-summary/security-r1.md` → PASS with lows S-1 and S-2. Code (built-in `code-review high --max-findings all`) → `code-reviewer-r1.md` → CR-001 (medium bug) and CR-002 (high bug). UI → `ui-reviewer-r1.md` → FAIL (UI-1 high; UI-2, UI-3 and UI-4 medium; UI-5 low).
  - Round 2: code → `code-reviewer-r2.md` → PASS. UI → `ui-reviewer-r2.md` → PASS with lows UI-6 and UI-7.
- **Fixed:**
  - CR-002 (high): `@container` moved from the card to the content wrapping the fields, since containment collapsed a card its parent sizes by content. Test "keeps its content width in a parent sized by its content".
  - UI-1 (high): the skeleton header now has the loaded header's wrapping row and an action placeholder when `actions` is set. Test "is as tall as the loaded card…", at three widths in a full and a narrow wrapper.
  - CR-001 and UI-3: no header without a person; the actions still show. Test "shows no heading or avatar without a person".
  - UI-2: the demo's email link is a `control-md` touch target below 768 px, and the touch-target test checks it.
  - UI-4: the link uses `text-link`.
  - UI-5: the sidebar icon was dropped.
  - S-1: the demo and the spec encode the address in `mailto:`, and the spec says why.
  - S-2: the name, subtitle and labels are also tested as text.
  - UI-6: the spec says each value keeps one line in the skeleton.
  - UI-7 and CR-004: the `questions.md` entry names the fields' wrapper as the container.
- **Not fixed:**
  - CR-003 (medium, unconfirmed): the action placeholder's fixed width may wrap the header at a slightly different card width than the real actions. The height test passes at 375, 768 and 1280 px, in both wrappers.
  - CR-005: a test builds an unencoded `mailto:` example. Test code isn't copied, and the locked test would need another anchor change for a cosmetic edit.
  - The demo's loading card is 16 px shorter at 375 px, because its email link is a touch target (UI-6, judged acceptable in round 2).
- **Proposal for the user:** add a line to `docs/layout-rules.md` (Responsive) on container queries for blocks that sit in regions of different widths at one window size. It is recorded in `docs/questions.md` only.
- **Trust anchor:** the user accepted the round 1 criteria and test changes (AC-001, AC-004, AC-006 and the tests above).
- **Drift and manual checks:**
  - Deviations: the round 1 test change (re-locked with `verify.py red --at a2688c6`), and the `ProfileSummaryPerson` and `ProfileSummaryField` type exports.
  - `pnpm check:item profile-summary` passed all 8 steps before each review round.
  - No `manual` ACs.
- **Security:** no dependency changed, so no dependency audit ran.

