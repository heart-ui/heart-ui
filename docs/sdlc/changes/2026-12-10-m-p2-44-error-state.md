# P2-44 error-state

## Why

**Request (verbatim):** P2-44 error-state block (tasks/phase-2.md, Recipe B)

The working loop's next ready task is P2-44 `error-state` (tasks/phase-2.md, Recipe B): the States block a data region shows when its data couldn't load ([block catalog](../../layout-rules.md#block-catalog): States, any data region; [States](../../layout-rules.md#states): "Errors offer retry"). Today every layout demo and block demo hand-builds it as a `danger` alert followed by an outline Retry button, so the block gives that one shape a name and the parts they skip: the retry event and where focus goes when retry takes the block away. Its spec will be [error-state.md](../../../registry/blocks/error-state/error-state.md).

**The user's words:** None asked.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| A `danger` `alert` holding `title` (required) and `description` (optional), then an outline button labelled `retryLabel` (default "Try again") that emits `retry` | A centred `empty-state` look with an icon; a primary retry button; a `retry` slot | The shape every demo and `activity-feed`, `stats-row`, `chart-card`, `notification-list` already use, and "Try again" is their default; `danger` gives `role="alert"`, so a load failure is announced. An outline button keeps the view's one primary in the page header (recurring defect: two primary buttons). |
| When the block unmounts while focus is inside it (the page swapped it for its loading state after retry), focus moves to the block's parent element, made focusable with `tabindex="-1"` only until focus leaves it | Leaving focus to fall to the page; a `retrying` prop that keeps the block mounted; asking the page to move focus | The block is the control removed by its own action (recurring defect: no focus hand-off, high), and the region around it is the one element sure to stay. A `retrying` prop still drops focus when the data lands. |
| The parent shows the browser's own focus outline after keyboard use; the block adds no classes to it | Adding ring classes to an element the block doesn't own | The block can't style the page's element; the browser outline shows on `:focus-visible` (recurring defect: a focus fallback with no ring). |
| `meta.states` `long`; `demoStates` `empty` and `loading` | `error` as a state | The block is the region's error state itself, as `first-run-state` is its empty state. |
| Demo: an Orders page in `list-filters` inside `app-shell`; default shows the error-state; Try again shows the region's loading, a real `table` with skeleton cells and a status; empty shows a `first-run-state` | A skeleton of bars copied from another demo | A skeleton inside the real table header and rows can't drift from the loaded shape (recurring defect: skeleton copied, not measured). |

**Proposals not asked for:** None.

## Acceptance criteria

- **AC-001** The block shows its title, and its description under it when given, inside a `danger` alert (`role="alert"`), with no heading, and `data-slot="error-state"` on its root; with no description, no description part renders.
- **AC-002** A "Try again" button (its text from `retryLabel`) sits under the alert, outline and not primary, and emits `retry` once each time it is clicked or pressed with Enter or Space.
- **AC-003** When the block is removed while focus is on its button, focus moves to its parent element, which is focusable only until focus leaves it and shows a focus outline after keyboard use; a parent that was already focusable keeps its own `tabindex`; when focus was elsewhere, removing the block moves no focus. In the demo, choosing Try again shows the region's loading with focus on the region.
- **AC-004** Attributes and `class` go to the root; `class` is merged last.
- **AC-005** A long title and description, and a long unbroken word, wrap inside the region at 375, 768 and 1280 px; nothing scrolls sideways in any demo state at 375 px; the button is at least `control-md` tall there.
- **AC-006** axe reports no violations in each demo state, light and dark, and at 375 px.
- **AC-007** `heart-ui audit` passes on the demo, and the registry build includes the block.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/error-state/ErrorState.test.ts › ErrorState › content | `pnpm test:browser registry/blocks/error-state/ -t "content"` |
| AC-002 | registry/blocks/error-state/ErrorState.test.ts › ErrorState › retry | `pnpm test:browser registry/blocks/error-state/ -t "retry"` |
| AC-003 | registry/blocks/error-state/ErrorState.test.ts › ErrorState › focus | `pnpm test:browser registry/blocks/error-state/ -t "focus"` |
| AC-004 | registry/blocks/error-state/ErrorState.test.ts › ErrorState › attributes | `pnpm test:browser registry/blocks/error-state/ -t "attributes"` |
| AC-005 | registry/blocks/error-state/ErrorState.test.ts › ErrorState › long content | `pnpm test:browser registry/blocks/error-state/ -t "long content"` |
| AC-006 | registry/blocks/error-state/ErrorState.test.ts › ErrorState › axe | `pnpm test:browser registry/blocks/error-state/ -t "axe"` |
| AC-007 | tests/layout-audit.test.ts › block demos; tests/registry-build.test.ts | `pnpm exec vitest run tests/layout-audit.test.ts tests/registry-build.test.ts` |

## Must never break

- Every other item's demo, baselines and SSR pages stay as they are; `alert` and `button` are unchanged.
- No token value or name changes; no new dependency.
- The focus hand-off never takes focus from somewhere else: it acts only when focus was inside the block as it was removed.

## Out of scope

- Moving the layout and block demos' hand-built alert-and-Retry errors onto this block: a follow-up, so their baselines change in their own review.
- A `retrying` busy state, an extra action (contact support) or error details: not in the catalog row.

## Review

- **Recommended and chosen:** security, code and UI. They fired because the diff touches `.changeset/**` (`areas.sensitive`), `## Public Surface` adds `export ErrorState`, and the diff touches `.vue` files (`areas.ui`). The trigger list chose them (low risk, not asked).
- **Verdicts:**
  - **Round 1:**
    - Security → `.sdlc/.work/findings/2026-12-10-m-p2-44-error-state/security-r1.md` → PASS, no findings.
    - Code (built-in `code-review high --max-findings all`, rated by the agent) → `code-reviewer-r1.md` → FAIL, all four findings in the focus hand-off:
      - CR-001 (high): a window switch's `blur` dropped the region's tabindex.
      - CR-002 (medium bug): a tabindex was left behind when focus couldn't land.
      - CR-003 (high): a leave transition kept the block attached at `onUnmounted`, so focus fell to the page.
      - CR-004 (high): in a shadow root, focus the page had moved could be taken back.
    - UI → `ui-reviewer-r1.md` → PASS, with these findings:
      - UI-M1 (medium): the demo's loading had no status.
      - UI-M2 (medium): "Try again" wasn't tied to what failed.
      - Lows UI-L1 to UI-L3.
  - **Round 2:** code (`sdlc:code-reviewer`) → `code-reviewer-r2.md` → PASS; every round 1 finding is gone. It reported:
    - CR-005 (medium bug, added by the CR-003 fix): a blur to the page during the leave still handed focus to the region.
    - CR-006 (low, test gap).
    - CR-007 (low, unconfirmed).
    - CR-008 (doc comment).
- **Fixed** (`ErrorState.vue`, each with a test in `ErrorState.test.ts`):
  - **CR-001:** a `focusout` handler with a deferred `document.hasFocus()` check, as in `stats-row`. Test: "keeps the region focusable through a window switch".
  - **CR-002:** the tabindex is released when focus doesn't land. Test: "leaves no tabindex on a region that focus cannot land in".
  - **CR-003:** the hand-off waits, through a `MutationObserver`, until the block has left the page. Test: "moves focus to the region once a leave transition removes the block".
  - **CR-004:** focus counts as fallen only when the document's active element is body too. Test: "leaves focus where the page put it during the leave, in a shadow root". It passes on the round 1 code, which records focus before unmount, and guards the deferred hand-off.
  - **UI-M1:** a "Loading orders" status that mounts empty, outside the busy region. Test: "says the demo region is loading after Try again…".
  - **UI-M2:** the button is `aria-describedby` the title. Test: "describes the button with the title…".
  - **CR-005:** a `focusout` to the page during the leave cancels the hand-off. Test: "moves no focus when focus left the block during its leave transition", seen failing first.
  - **CR-006:** test "makes the region unfocusable once focus moves to the page".
  - **CR-008:** `retryLabel` doc comment, with the API snapshot regenerated.
  - **UI-L2:** a spec line on giving the region the ring utilities.
- **Tickets:**
  - UI-L1: the loading table's caption "Orders" repeats the page title.
  - UI-L3: the demo stays in loading after Try again until another state is picked.
  - CR-007: a block placed directly in a shadow root has no `parentElement` to hand focus to.
- **Drift and manual checks:**
  - Five deviations:
    - Prettier formatting of the locked test.
    - The round 1 test additions, each seen failing first except the shadow-root guard.
    - The round 1 fixes to the component, demo and spec.
    - The round 2 tests.
    - The round 2 fix with the API snapshot.
  - Each test change was re-locked with `verify.py red --at d445fad`.
  - One verify run failed on `tests/toolchain.test.ts` lint, an ENOENT on a VitePress temp file racing the docs build. It passed on rerun unchanged (Gate log).
  - `pnpm check:item error-state` passed all 8 steps.
  - No `manual` ACs.
- **Security:** no findings. No dependency changed, so no dependency audit ran.
- **Lessons filed:** [docs/sdlc/recurring-defects.md](../recurring-defects.md) (a focus hand-off run at `onUnmounted` while a leave transition still holds the element).
