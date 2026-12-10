# P2-45 no-results-state

## Why

**Request (verbatim):** P2-45 no-results-state block (tasks/phase-2.md, Recipe B)

The working loop's next ready task is P2-45 `no-results-state` (tasks/phase-2.md, Recipe B): the States block a data region shows when a search or filter matched nothing ([block catalog](../../layout-rules.md#block-catalog): States, any data region; [States](../../layout-rules.md#states): "A first-use empty state differs from a no-results state"). `list-filters` and `filter-bar` already ask for one that "offers to clear the search", named apart from the bar's own "Clear filters" ([filter-bar.md](../../../registry/blocks/filter-bar/filter-bar.md)), and their demos hand-build it from `empty-state`. Its spec will be [no-results-state.md](../../../registry/blocks/no-results-state/no-results-state.md).

**The user's words:** None asked.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Built on `empty-state`: `title` required, `description` optional, and an outline button labelled `clearLabel` (default "Clear search and filters") that emits `clear` | A `actions` slot for any buttons; an icon slot | The catalog row and `filter-bar` name one action, clearing the search, with that label; outline keeps the view's one primary in the page header. `empty-state`'s look matches `first-run-state`, so the region's empty states read alike. |
| A status, mounted empty and filled with the title after a painted frame, says the title to screen readers; it follows the title when it changes | No announcement; `role="status"` on the whole block | The state appears in answer to typing, a status message (WCAG 4.1.3); a live region inserted with its text is often not announced (recurring defect). |
| When the block is removed while focus is inside it (clear brought the results back), focus moves to its parent, the region, as `error-state` does, with its hand-off copied into the block | Focus to the search field; a shared helper in `registry/lib` | The block can't reach the page's search field, and each registry item is copied into projects on its own, as `stats-row`, `activity-feed` and `error-state` each carry their own hand-off. |
| `meta.states` `long`; `demoStates` `empty`, `loading` and `error` | `empty` as the block's own state | The block is the region's no-results state; the demo shows the region's other states around it, with `first-run-state` and `error-state`. |
| Demo: a Customers page in `list-filters` with `filter-bar`, its search preset to a name that matches nothing; Clear search and filters brings back the table | A demo without a working search | It shows the case the block exists for, and the focus hand-off on clear. |

**Proposals not asked for:** None.

## Acceptance criteria

- **AC-001** The block shows its title, and its description under it when given, as text (no heading), with `data-slot="no-results-state"` on its root; with no description, no description part renders.
- **AC-002** A "Clear search and filters" button (its text from `clearLabel`) sits under the text, outline and not primary, and emits `clear` once each time it is clicked or pressed with Enter or Space.
- **AC-003** Screen readers hear the title from a status inside the block that is empty when the block first renders and holds the title after a painted frame, and that follows a changed title.
- **AC-004** When the block is removed while focus is on its button, focus moves to its parent element, which is focusable only until focus leaves it and shows a focus outline after keyboard use; this holds through a window switch and a leave transition; a parent that was already focusable keeps its `tabindex`; focus that was elsewhere, or moved to the page or out of a shadow root before the block left, stays where it is; a parent focus can't land in keeps no `tabindex`. In the demo, Clear search and filters shows the customers table with focus on the region.
- **AC-005** Attributes and `class` go to the root; `class` is merged last.
- **AC-006** A long title and description, and a long unbroken word, wrap inside the region at 375, 768 and 1280 px; nothing scrolls sideways in any demo state at 375 px; the button is at least `control-md` tall there.
- **AC-007** axe reports no violations in each demo state, light and dark, and at 375 px.
- **AC-008** `heart-ui audit` passes on the demo, and the registry build includes the block.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/no-results-state/NoResultsState.test.ts › NoResultsState › content | `pnpm test:browser registry/blocks/no-results-state/ -t "content"` |
| AC-002 | registry/blocks/no-results-state/NoResultsState.test.ts › NoResultsState › clear | `pnpm test:browser registry/blocks/no-results-state/ -t "clear"` |
| AC-003 | registry/blocks/no-results-state/NoResultsState.test.ts › NoResultsState › status | `pnpm test:browser registry/blocks/no-results-state/ -t "status"` |
| AC-004 | registry/blocks/no-results-state/NoResultsState.test.ts › NoResultsState › focus | `pnpm test:browser registry/blocks/no-results-state/ -t "focus"` |
| AC-005 | registry/blocks/no-results-state/NoResultsState.test.ts › NoResultsState › attributes | `pnpm test:browser registry/blocks/no-results-state/ -t "attributes"` |
| AC-006 | registry/blocks/no-results-state/NoResultsState.test.ts › NoResultsState › long content | `pnpm test:browser registry/blocks/no-results-state/ -t "long content"` |
| AC-007 | registry/blocks/no-results-state/NoResultsState.test.ts › NoResultsState › axe | `pnpm test:browser registry/blocks/no-results-state/ -t "axe"` |
| AC-008 | tests/layout-audit.test.ts › block demos; tests/registry-build.test.ts | `pnpm exec vitest run tests/layout-audit.test.ts tests/registry-build.test.ts` |

## Must never break

- Every other item's demo, baselines and SSR pages stay as they are; `empty-state`, `button` and `filter-bar` are unchanged.
- No token value or name changes; no new dependency.
- The focus hand-off never takes focus from somewhere else: it acts only when focus was inside the block as it was removed, and only when focus then fell to the page.

## Out of scope

- Moving the `list-filters` and `filter-bar` demos' hand-built no-results states onto this block: a follow-up, so their baselines change in their own review.
- Showing the search term apart from the title, or suggestions for other searches: not in the catalog row; the page puts the term in the title.

## Review

- **Recommended and chosen:** security, code and UI, because the diff touches `.changeset/**` (`areas.sensitive`), `## Public Surface` adds `export NoResultsState`, and it touches `.vue` files (`areas.ui`); chosen by the trigger list (low risk, not asked).
- **Verdicts:** Round 1: security → `.sdlc/.work/findings/2026-12-10-m-p2-45-no-results-state/security-r1.md` → PASS. Code (built-in `code-review high --max-findings all`) → `code-reviewer-r1.md` → PASS, no findings. UI → `ui-reviewer-r1.md` → PASS with UI-M1 (medium: the clear button wasn't described by what it clears, unlike `error-state`'s) and lows UI-L1 (the title's quote style differed between spec and demo) and UI-L2 (the demo's search stays live in the first-run state). No round 2: every review passed.
- **Fixed:** UI-M1: the button is `aria-describedby` a hidden copy of the title, since `empty-state`'s title takes no id and `empty-state` must not change (`NoResultsState.vue`); test "describes the button with the title from the first render…", seen failing first. UI-L1: the spec and prop doc write the term in curly quotes as the demo does.
- **Tickets:** UI-L2, the demo's search and filters stay live in its first-run state (the neighbouring demos share the shape).
- **Drift and manual checks:** two deviations, the UI-M1 test (re-locked with `verify.py red --at df25054`) and the UI-M1 and UI-L1 changes to the block, spec and API snapshot. `pnpm check:item no-results-state` passed all 8 steps before review. No `manual` ACs.
- **Security:** no findings; no dependency changed, so no dependency audit ran.
