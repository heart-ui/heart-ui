# P2-42 first-run-state

## Why

**Request (verbatim):** P2-42 first-run-state block (tasks/phase-2.md, Recipe B)

The working loop's next ready task is P2-42 `first-run-state` (tasks/phase-2.md, Recipe B): the States block a data region shows the first time it has nothing, before the user has created anything ([block catalog](../../layout-rules.md#block-catalog): States, any data region; [States](../../layout-rules.md#states): "A first-use empty state differs from a no-results state"). It builds on `empty-state` (P2-17). Its spec is [first-run-state.md](../../../registry/blocks/first-run-state/first-run-state.md).

**The user's words:** None asked.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Built on `empty-state`: `title` and `description` both required, slots `icon`, `actions` and `help` | A frame (card, dashed border) of its own; a `create` event with an `actionLabel` | A first-use state teaches what the region is for (ui-ontology `pat.empty-state`, first-use variant), so the description is required; the region already frames it, and buttons in a slot keep variant and router links with the page. |
| `help` slot: one line under the actions for a link to the docs, on its own line | A link put in `actions` | The pattern's structure lists "an optional secondary link to docs" apart from the action; its own line keeps it from reading as a second button. Logged in `docs/questions.md`. |
| The title stays the `empty-state` title, a `div` | A heading with `headingLevel` | `empty-state` decided the title never breaks the page outline; a no-results or error state in the same region should read the same way. |
| `meta.states` is `long`; `demoStates` `loading` and `error` | `empty` as a state | The block is the empty state; the demo screen shows the region's loading and error around it, as `form-section` does. |
| Demo: an Orders page in `list-filters` inside `app-shell` with a `page-header` and no header action; the first-run state holds the one primary action (Create order), an outline Connect shop and a help link | A header Create button with an outline action in the state | One primary per view; on a first run the region's own action is where the user looks. The spec's Do covers the case where the header keeps the create action. |

**Proposals not asked for:** None.

## Acceptance criteria

- **AC-001** The block shows its title and its description, text only (no heading, no live role), with `data-slot="first-run-state"` on its root.
- **AC-002** An `icon` slot renders above the title, hidden from screen readers; the `actions` slot renders its buttons in order under the description; with neither slot given, no icon or actions part renders.
- **AC-003** A `help` slot renders on its own line below the actions, in muted small text, and its link follows the actions in the Tab order; with no `help` slot, no help part renders.
- **AC-004** Attributes and `class` go to the root; `class` is merged last.
- **AC-005** A long title, description and help line wrap inside the region at 375, 768 and 1280 px; nothing scrolls sideways in any demo state at 375 px; the demo's buttons are at least `control-md` tall there.
- **AC-006** axe reports no violations in each demo state, light and dark, and at 375 px.
- **AC-007** `heart-ui audit` passes on the demo, and the registry build includes the block.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/first-run-state/FirstRunState.test.ts › FirstRunState › content | `pnpm test:browser registry/blocks/first-run-state/ -t "content"` |
| AC-002 | registry/blocks/first-run-state/FirstRunState.test.ts › FirstRunState › slots | `pnpm test:browser registry/blocks/first-run-state/ -t "slots"` |
| AC-003 | registry/blocks/first-run-state/FirstRunState.test.ts › FirstRunState › help | `pnpm test:browser registry/blocks/first-run-state/ -t "help"` |
| AC-004 | registry/blocks/first-run-state/FirstRunState.test.ts › FirstRunState › attributes | `pnpm test:browser registry/blocks/first-run-state/ -t "attributes"` |
| AC-005 | registry/blocks/first-run-state/FirstRunState.test.ts › FirstRunState › long content | `pnpm test:browser registry/blocks/first-run-state/ -t "long content"` |
| AC-006 | registry/blocks/first-run-state/FirstRunState.test.ts › FirstRunState › axe | `pnpm test:browser registry/blocks/first-run-state/ -t "axe"` |
| AC-007 | tests/layout-audit.test.ts › block demos; tests/registry-build.test.ts | `pnpm exec vitest run tests/layout-audit.test.ts tests/registry-build.test.ts` |

## Must never break

- Every other item's demo, baselines and SSR pages stay as they are; `empty-state` is unchanged.
- No token value or name changes; no new dependency.

## Out of scope

- Moving the layout demos' first-use empty states (`list-filters`, `list-detail`, `dashboard`, `detail-page`) onto this block: a follow-up, so their baselines change in their own review.
- An illustration, a dismiss button or a checklist of setup steps: not in the catalog row.

## Review

- **Recommended and chosen:** security, code and UI, because the diff touches `.changeset/**` (`areas.sensitive`), `## Public Surface` adds `export FirstRunState`, and it touches `.vue` files (`areas.ui`); chosen by the trigger list (low risk, not asked).
- **Verdicts:**
  - Round 1: security → `.sdlc/.work/findings/2026-12-10-m-p2-42-first-run-state/security-r1.md` → PASS (no findings). Code (built-in `code-review high --max-findings all`, rated by the agent) → `code-reviewer-r1.md` → FAIL on CR-001 (high: a long unbroken word in the help line overflowed, against AC-005) and CR-002 (medium bug: a help slot rendering nothing left an empty line and actions row). UI → `ui-reviewer-r1.md` → FAIL on UI-1 (= CR-002) and UI-2 (= CR-001); UI-3 (medium: the demo's help link had no system focus ring), lows UI-4 (help line not capped at `content-narrow`) and UI-5 (spec silent on the root's `data-slot`).
  - Round 2: code (`sdlc:code-reviewer`) → `code-reviewer-r2.md` → PASS, every round 1 finding gone; CR2-002 (spec wording "the system's other links") fixed in passing, CR2-001 below. UI → `ui-reviewer-r2.md` → PASS.
- **Fixed:** CR-001/UI-2: the help line sits in a centred `content-narrow` column with `min-w-0 wrap-anywhere` (`FirstRunState.vue`); test "breaks a long unbroken word in the help line to fit". CR-002/UI-1: the help part renders only when the slot renders something, the check `empty-state` uses; test "renders no help part, and no actions row, for a help slot that renders nothing". UI-3: the demo's and the spec Do example's help link take `Button`'s focus-ring classes; test "shows the system focus ring on the demo help link". UI-4: test "caps the help line at content-narrow". UI-5 and CR2-002: spec wording.
- **Tickets:** UI design-system proposal: document an inline text-link style (text-link colour, underline, offset, focus ring) in `docs/sdlc/design-system.md`, since `no-results-state` and `error-state` will need it too; the user's call, listed in the PR.
- **Drift and manual checks:** two deviations: the test file changed for review r1's tests (each seen failing first, then `verify.py red --at db1e688`), and the demo and spec changed for UI-3 to UI-5. That second line says the baselines were regenerated; they weren't, since all 24 still match after the fixes (corrected in the Gate log; CR2-001). No `manual` ACs.
- **Security:** no findings; no dependency changed, so no dependency audit ran. The round 2 code reviewer couldn't run shell commands under auto mode and checked the fixes by reading the files.
- **Lessons filed:** [docs/sdlc/recurring-defects.md](../recurring-defects.md) (a wrapper with user text inside another component's flex row needs its own `min-w-0 wrap-anywhere`).
