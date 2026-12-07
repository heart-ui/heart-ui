# P2-39 confirm-dialog block

## Why

**Request (verbatim):** continue

The working loop's next ready task is P2-39 `confirm-dialog` (tasks/phase-2.md, Recipe B). `layout-rules.md` says "Destructive actions use the `danger` variant and a `confirm-dialog`", and the [block catalog](../../layout-rules.md#block-catalog) lists it as a Forms block that fits an overlay. Its spec is `registry/blocks/confirm-dialog/confirm-dialog.md`.

**The user's words:** none were asked for.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Built from `dialog` (`DialogContent` size `sm`, no corner close) with `role="alertdialog"` passed through its attributes, which Reka applies after its own `role="dialog"`. | A new `alert-dialog` component in `registry/ui/` wrapping Reka's AlertDialog | No task names one, and blocks are built from registry components only. Logged in `docs/questions.md`. |
| Props: `title` (required), `description`, `variant` (`danger` default, or `primary`), `onConfirm` (bound as `@confirm`; awaited; a returned string shows in a `danger` alert in the dialog and keeps it open), `confirmLabel` (default "Confirm"), `cancelLabel` (default "Cancel"), `confirmErrorLabel` (default "Couldn't finish. Try again.", shown when `@confirm` rejects), `class`. `v-model:open` works without a binding. An optional `trigger` slot is wrapped in `DialogTrigger`. A `close` event, after the dialog has closed, lets a caller move focus when the confirmed action removed the control that opened it. | A default body slot; a typed confirmation field | Same shape as `inline-edit-row`'s save. A typed confirmation isn't in the catalog row. |
| Opened from a menu item (the active element is in a `role="menu"`), closing returns focus to the menu's button (the menu's `aria-labelledby`), since the item is gone by then. | Leaving every caller to fix focus in `@close` | Seen in the build: Reka returned focus to the removed menu item, so it fell to the page. A row menu is the catalog's way in. |
| Focus starts on Cancel, the least destructive action (Cancel comes first in the footer, the confirm last). Escape cancels; a click outside does nothing. | Focus on the confirm; outside click cancels | WAI-ARIA alert dialog practice: a stray Enter or click must not destroy anything. |
| While `@confirm` runs, the confirm shows loading and ignores clicks, Cancel is `aria-disabled`, and Escape is blocked. The caller setting `open` false still closes it, and a result that lands after that is dropped. | Letting Cancel close during the request | The server may already be deleting; a cancel that drops the result is a recurring defect. |
| `meta.states` is `long`; `demoStates` are `empty`, `loading` and `error`, the projects table around it. The demo is a projects table in `app-shell` under a `page-header`, each row with a trailing menu whose Delete opens one shared dialog. "Billing portal" fails with "Billing portal has open invoices. Close them, then delete the project." After a delete, the demo moves focus to a remaining row's menu in `@close`. In `default` and `long` the dialog is open on load, so baselines and axe see it. | A dialog-only demo | Shows the layout rule it exists for: a row action in a trailing menu, `danger`, confirmed. |

**Proposals not asked for:** none.

## Acceptance criteria

- **AC-001** Closed, only the `trigger` slot renders and nothing is emitted at mount. Open, it is an alert dialog named by `title` and described by `description` (no `aria-describedby` without one). The footer holds Cancel then the confirm, last, `danger` by default and `primary` when asked, with no corner close. Default labels are "Confirm" and "Cancel". Attributes and `class` go to the dialog box.
- **AC-002** Opening from the trigger or from `v-model:open` puts focus on Cancel. Cancel and Escape close it without calling `@confirm`, emit `update:open` false, return focus to the trigger, and emit `close`. A click outside leaves it open. Opened from a menu item, it returns focus to that menu's button.
- **AC-003** The confirm calls `@confirm` once and shows loading; a second click is ignored; Cancel is `aria-disabled`, and Cancel, Escape and a click outside leave it open until it settles. Settled without a message, it closes, emits `update:open` false and returns focus to the trigger. Without `@confirm` it closes at once.
- **AC-004** A string `@confirm` returns shows in an alert in the dialog, which stays open with focus on the confirm. A rejection shows `confirmErrorLabel`, never the error's text. The message clears on the next confirm and on reopening.
- **AC-005** The caller closing it while `@confirm` runs closes it; the late result is dropped, so reopening shows no message and no loading.
- **AC-006** In the demo, Cancel returns focus to the row's menu button, and after a delete the row goes and focus lands on another row's menu button.
- **AC-007** A long title and description wrap inside the dialog, which stays on screen at 375, 768 and 1280 px. Nothing scrolls sideways in any demo state at 375 px. Both buttons are at least `control-md` tall there.
- **AC-008** axe reports no violations in each demo state, in light and dark and at 375 px, with the dialog closed, and with the demo's dialog showing a message.
- **AC-009** `heart-ui audit` passes on the demo, and the registry build includes the block.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/confirm-dialog/ConfirmDialog.test.ts › ConfirmDialog › structure | `pnpm test:browser registry/blocks/confirm-dialog/ -t "structure"` |
| AC-002 | registry/blocks/confirm-dialog/ConfirmDialog.test.ts › ConfirmDialog › opening and cancelling | `pnpm test:browser registry/blocks/confirm-dialog/ -t "opening and cancelling"` |
| AC-003 | registry/blocks/confirm-dialog/ConfirmDialog.test.ts › ConfirmDialog › confirming | `pnpm test:browser registry/blocks/confirm-dialog/ -t "confirming"` |
| AC-004 | registry/blocks/confirm-dialog/ConfirmDialog.test.ts › ConfirmDialog › messages | `pnpm test:browser registry/blocks/confirm-dialog/ -t "messages"` |
| AC-005 | registry/blocks/confirm-dialog/ConfirmDialog.test.ts › ConfirmDialog › caller close | `pnpm test:browser registry/blocks/confirm-dialog/ -t "caller close"` |
| AC-006 | registry/blocks/confirm-dialog/ConfirmDialog.test.ts › ConfirmDialog › demo focus | `pnpm test:browser registry/blocks/confirm-dialog/ -t "demo focus"` |
| AC-007 | registry/blocks/confirm-dialog/ConfirmDialog.test.ts › ConfirmDialog › long content | `pnpm test:browser registry/blocks/confirm-dialog/ -t "long content"` |
| AC-008 | registry/blocks/confirm-dialog/ConfirmDialog.test.ts › ConfirmDialog › axe | `pnpm test:browser registry/blocks/confirm-dialog/ -t "axe"` |
| AC-009 | tests/layout-audit.test.ts › block demos; tests/registry-build.test.ts | `pnpm exec vitest run tests/layout-audit.test.ts tests/registry-build.test.ts` |

## Must never break

- Every other item's demo, baselines and SSR pages stay as they are; `dialog` itself is not changed.
- No token value or name changes, and no new dependency.

## Out of scope

- An `alert-dialog` component in `registry/ui/`, a typed confirmation field, and a body slot: none is in the catalog row.

## Review

- **Recommended and chosen:** three reviews, all chosen by the trigger table (low risk, not asked):
  - security, because the diff touches `areas.sensitive` (`.changeset/**`);
  - code, because the block exports `ConfirmDialog`;
  - UI, because the diff touches `areas.ui` (`.vue`).
- **Verdicts:**
  - **Security** (`sdlc:code-reviewer`), `security-r1.md`: PASS, no findings.
  - **Dependency audit** (`pnpm audit --prod`), `dependency-audit-r1.md`: PASS. The lockfile is unchanged, and all 31 advisories sit in the private Nuxt playground's tooling.
  - **Code, round 1** (built-in `code-review high`), `code-reviewer-r1.md`: FAIL. My ratings:
    - high: CR-001 (any truthy `@confirm` result became a message, so `{ ok: true }` showed "[object Object]" and kept the dialog open);
    - medium: CR-002 (a trigger inside the row its action removes unmounts the dialog, so `close` never fires) and CR-006 (`includeHidden` loosened the visual state-switch check for every demo);
    - low: CR-003 (the message vanished on the first frame of the exit animation), CR-004 (menu focus return took a submenu's trigger, didn't split `aria-labelledby`, kept a detached button), CR-005 (deleting the last project dropped focus to the page) and CR-007 (nine props, over the soft limit of eight).
  - **UI, round 1** (`sdlc:ui-reviewer`), `ui-reviewer-r1.md`: FAIL on UI-1 (high: Retry removed itself with focus on it). UI-2 and UI-3 (medium) and UI-4 (low) were fixed; UI-5 was fixed after the PR opened, at the user's choice; UI-6 is a ticket.
  - **Code, round 2** (`sdlc:code-reviewer`), `code-reviewer-r2.md`: PASS. CR2-001 (low) was fixed; CR2-002 is a ticket.
  - **UI, round 2** (`sdlc:ui-reviewer`), `ui-reviewer-r2.md`: PASS. UI-1 to UI-3 fixed; UI-4's leftover (the skeleton's actions column as wide as the others) was fixed after it.
- **Fixed** (each test seen failing first, then `verify.py red --at` the base):
  - **CR-001:** only a non-empty string from `@confirm` is a message; anything else closes. Test: "closes when onConfirm resolves to a value that is not a string".
  - **CR-002:** the spec's Do not names a trigger inside a row its own action removes, and points to one shared dialog bound with `v-model:open`, as the demo does.
  - **CR-003:** the message clears on opening, not on closing.
  - **CR-004 and CR2-001:** focus returns to the outermost menu's button, from the first id in `aria-labelledby`. Each menu is read once, so menus that label themselves or each other can't hang the page, and an unlabelled outer menu keeps the inner menu's button. The record clears on every close.
  - **CR-005:** with no rows left after a delete, the demo moves focus to New project.
  - **CR-006:** the visual check uses `includeHidden` only while a dialog or alert dialog is on the page.
  - **CR-007:** the prop count is justified in `docs/questions.md`; three of the nine are `*Label` defaults the hard rules require.
  - **UI-1:** Retry with focus moves it to the first row's menu button once the rows load.
  - **UI-2:** the empty state's description names New project; no second primary button.
  - **UI-3:** the loading area is `aria-busy`; it holds no live region.
  - **UI-5 (the user chose horizontal, in this PR):** the `icon` item gains `more`, Fluent's `more-horizontal-20-regular`, and moves to 0.3.0; the demo's row menus use it instead of `chevron-down`, matching `breadcrumb-bar`'s three dots. Only the demo uses it, so a project with `icon` 0.2.0 can still add the block. Test: `tests/registry-helpers.test.ts` › "maps more to fluent:more-horizontal-20-regular".
  - **UI-4:** the loading skeleton has a header row and four columns, the last as narrow as the menu button (`w-control-md`).
- **Tickets:**
  - **CR2-002:** any `role="dialog"` on the page turns on `includeHidden` in the visual state-switch check; checking `aria-modal` would be tighter. Low, unconfirmed.
  - **`inline-edit-row`:** its `onSave` treats any truthy result as a message, the same bug as CR-001. Code this change didn't touch.
  - **UI-6:** the demo's nav icons (`info`, `search`) are stand-ins from the small icon set, as in the sibling demos. Pre-existing.
- **Deviations:** listed in the state file: the test harness fixes (array slot, `settle` waiting for finite animations), menu focus return added in Build after AC-006 failed, the visual check's `includeHidden`, Prettier-only test changes, and each review round's tests and fixes.
