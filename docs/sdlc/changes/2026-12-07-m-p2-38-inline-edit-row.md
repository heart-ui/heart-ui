# P2-38 inline-edit-row

## Why

**Request (verbatim):** continue

The working loop's next ready task is P2-38 `inline-edit-row` (tasks/phase-2.md, Recipe B). It is the Forms block for one field edited in place, and it fits the `default` and `summary` regions ([block catalog](../../layout-rules.md#block-catalog)). `form-section`'s `avoidWhen` already points to it: "One field edited in place on a summary". Its spec is `registry/blocks/inline-edit-row/inline-edit-row.md`.

**The user's words:** none were asked for.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| Read mode shows the label, the value and an Edit button on the trailing side. Edit swaps the row for a small unnamed `Form` holding one field (the label above the control, then its message) and Cancel and Save, with Save last. | A click on the value itself; a popover editor | A visible button is a keyboard and touch target. `form` already validates on blur and on submit and shows the message under the field, as layout-rules asks. |
| Save is `outline` and Cancel is `ghost`, both `md` | A `primary` Save | One primary button per view: the row sits under a page header that may have its own primary action. `form-section` asks the same of a second section that saves itself. |
| Props: `label` (required), `v-model` (the saved value), `v-model:editing` (works without a binding), `validate` (a value to a message or nothing, sync or async), `onSave` (bound as `@save`; awaited, and a returned string is shown as the field's error and keeps the row open), and `editLabel`, `saveLabel`, `cancelLabel` and `emptyLabel`. A `control` slot gets `{ field }`, the value binding for a control that takes `v-model` (`<Input v-bind="field" type="email" />`), and replaces the default `Input`, for `type="email"`, `autocomplete` or a `select`. | `type` and `autocomplete` props; an `error` prop; a rejected promise shown as a fixed message | The slot is one way to set any control, where props would grow with each input attribute. A returned message keeps server text in the caller's words, with no raw error shown. That makes nine props, one over the SHOULD of eight; four of them are `*Label` defaults the hard rules require. |
| A save that leaves the value unchanged closes the row without calling `onSave` | Saving every time | It avoids a request that changes nothing. |
| Focus moves into the control when the row opens from inside itself, and back to Edit when it closes by save, Cancel, Escape or the caller, but only when focus was inside the row. Blur validates and never saves or cancels. | Moving focus on every open or close | Without the hand-off, the focused control unmounts and focus falls to the page (recurring defect). Never steal focus from elsewhere. |
| Edit is described by the value (`aria-describedby`), so on return a screen reader reads the value just saved. No live region. | A "Saved" status | One less live-region timing trap (recurring defect); focus already lands on the updated row. |
| `meta.states` is `empty` (`emptyLabel` in muted text) and `long`. `demoStates` are `loading` and `error`. | `loading` and `error` props | As in `form-section`, the row loads nothing; the page waiting on its record shows skeletons or an alert in its region. |
| The demo is `settings` in `app-shell` with a `page-header`: a Profile card of rows for Name (required), Email (email control; `taken@example.com` returns "That email is already in use."), Phone (empty) and Job title. | A `detail-page` summary demo | `detail-page.md` says "Don't put the record's editable fields in the summary", which conflicts with the catalog's `summary`. This is logged in `docs/questions.md`. Settings has no such conflict. `detail-page.md` stays as it is until the owner answers. |

**Proposals not asked for:** none.

## Acceptance criteria

- **AC-001** Read mode shows `label`, then the value, or `emptyLabel` (default "Not set") when the value is empty. Edit (default text "Edit") is named "Edit" plus the label and described by the value. Attributes and `class` go to the root, and nothing is emitted at mount.
- **AC-002** Edit opens the row. The field is labelled by `label` and holds the saved value, and focus moves into it with the text selected. Cancel and Save follow, with Save last. A `control` slot replaces the default input, and a control bound with its `field` edits the value.
- **AC-003** Save, or Enter in the field, calls `onSave` with the new value, shows Save loading while it runs and ignores a second submit. When it settles without a message, the row emits `update:modelValue` and `update:editing` false, closes, and focus returns to Edit. An unchanged value closes the row without calling `onSave`.
- **AC-004** A `validate` message shows under the field on blur and on submit; the row stays open and `onSave` isn't called. A string that `onSave` returns shows under the field the same way, and the row stays open.
- **AC-005** Cancel and Escape close the row without emitting a value, and focus returns to Edit. A save still running when the row closes is dropped. The caller setting `editing` false moves focus to Edit only when focus was inside the row, and opening it from outside never moves focus.
- **AC-006** A long label and value wrap inside the row at 375, 768 and 1280 px. Nothing scrolls sideways in any demo state at 375 px. Edit, Cancel and Save are at least `control-md` tall there.
- **AC-007** axe reports no violations in each demo state, in light and dark and at 375 px, nor with a row open and showing an error.
- **AC-008** `heart-ui audit` passes on the demo, and the registry build includes the block.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/inline-edit-row/InlineEditRow.test.ts › InlineEditRow › read mode | `pnpm test:browser registry/blocks/inline-edit-row/ -t "read mode"` |
| AC-002 | registry/blocks/inline-edit-row/InlineEditRow.test.ts › InlineEditRow › opening | `pnpm test:browser registry/blocks/inline-edit-row/ -t "opening"` |
| AC-003 | registry/blocks/inline-edit-row/InlineEditRow.test.ts › InlineEditRow › saving | `pnpm test:browser registry/blocks/inline-edit-row/ -t "saving"` |
| AC-004 | registry/blocks/inline-edit-row/InlineEditRow.test.ts › InlineEditRow › errors | `pnpm test:browser registry/blocks/inline-edit-row/ -t "errors"` |
| AC-005 | registry/blocks/inline-edit-row/InlineEditRow.test.ts › InlineEditRow › closing | `pnpm test:browser registry/blocks/inline-edit-row/ -t "closing"` |
| AC-006 | registry/blocks/inline-edit-row/InlineEditRow.test.ts › InlineEditRow › long content | `pnpm test:browser registry/blocks/inline-edit-row/ -t "long content"` |
| AC-007 | registry/blocks/inline-edit-row/InlineEditRow.test.ts › InlineEditRow › axe | `pnpm test:browser registry/blocks/inline-edit-row/ -t "axe"` |
| AC-008 | tests/layout-audit.test.ts › block demos; tests/registry-build.test.ts | `pnpm exec vitest run tests/layout-audit.test.ts tests/registry-build.test.ts` |

## Must never break

- Every other item's demo, baselines and SSR pages stay as they are.
- No token value or name changes, and no new dependency.

## Out of scope

- Moving any existing demo (such as `detail-page`'s summary) onto this block.
- A read-only or `disabled` row, and editing several fields at once: neither is in the catalog row.

## Review

- **Recommended and chosen:** three reviews, all chosen by the trigger table (low risk, not asked):
  - security, because the diff touches `areas.sensitive` (`.changeset/**`);
  - code, because `## Public Surface` exports `InlineEditRow`;
  - UI, because the diff touches `areas.ui` (`.vue`).
- **Verdicts:**
  - **Security** (`sdlc:code-reviewer`), `security-r1.md`: PASS, no findings.
  - **Dependency audit** (`pnpm audit --prod`), `dependency-audit-r1.md`: PASS. The lockfile is unchanged, and all 31 advisories sit in the private Nuxt playground's tooling.
  - **Code, round 1** (built-in `code-review high`), `code-reviewer-r1.md`: FAIL. My ratings:
    - high: CR-001 (a Cancel click lost when the blur check moves it), CR-002 (Escape over a slotted control discards the edit) and CR-004 (Cancel during a save drops a save the server applied);
    - medium bugs: CR-003 (focus bookkeeping steals focus) and CR-005 (a rejected save gives no feedback);
    - low bugs: CR-006 to CR-009 (draft sync while open, a sticky Edit request, `novalidate`, FormField's `data-slot`).
  - **UI, round 1** (`sdlc:ui-reviewer`), `ui-reviewer-r1.md`: FAIL on UI-1 (high: a message from `@save` left focus on Save, so screen readers never read it). UI-2 and UI-7 were fixed; UI-3, UI-4, UI-6 and UI-8 are tickets; UI-5 is CR-002.
  - **Code, round 2** (`sdlc:code-reviewer`), `code-reviewer-r2.md`: FAIL. Both highs came from round 1's fixes:
    - R2-001: a Save click lost after the UI-1 focus move, the same class as CR-001;
    - R2-002: an Escape during a save reached an outer dialog.
    - R2-003 and R2-004 were fixed too, and R2-005 is a ticket.
  - **UI, round 2**, `ui-reviewer-r2.md`: PASS. UI-9 was fixed; UI-10 was kept on purpose (`wrap-anywhere` for text a user supplies, per `knowledge/gotchas/registry-items.md`).
  - **Code, round 3** (`sdlc:code-reviewer`), `code-reviewer-r3.md`: PASS. Every round 2 finding is gone; R3-001 and R3-002 are unconfirmed lows, filed as tickets.
- **Fixed** (each test seen failing first, then `verify.py red --at` the base):
  - **CR-001 and R2-001:** a press on any of the row's buttons keeps focus in the field (`@mousedown.prevent` on the action row), so no blur check moves a button mid-click. Tests: "closes on a Cancel click when leaving the field shows a message" and "saves on a second mouse click after a save message".
  - **CR-002 and R2-002:** Escape is left to the control when it is prevented, composing or on an expanded control. Otherwise the row always stops it, and it cancels only when no save is running.
  - **CR-004:** while a save runs, Cancel is `aria-disabled` and `data-disabled` (UI-9) and does nothing, and Escape waits too. Only a caller closing the row drops the save. This amends AC-005 and the Decisions: "Cancel and Escape close the row" holds except while a save runs, as the spec now says.
  - **CR-005:** a rejected `@save` shows the new `saveErrorLabel` ("Couldn't save. Try again.") under the field. That makes ten props with five `*Label` defaults, against the nine and four in Decisions, and it replaces the "rejected promise" alternative ruled out there.
  - **CR-003 and R2-003:** focus moves only when it is inside the row, or when Edit was pressed. The body fallback is gone.
  - **UI-1:** focus moves to the field after a message from `@save`.
  - **UI-2:** read mode is a `dl` term and description, with the value in `font-medium`.
  - **UI-7 and R2-004:** a blank or `null` value shows `emptyLabel`.
  - **CR-006 to CR-009:**
    - a value that arrives while the row is open and untouched fills the draft;
    - the Edit request clears after a tick;
    - the row's form is `novalidate`;
    - FormField keeps its own `data-slot`.
- **Tickets:**
  - **`form`:** a render-function slot that gives a FormField control a new function prop on each render loops ("Maximum recursive updates"). It's pre-existing, and it shows with FormField alone. The test makes its handlers once; filed in `knowledge/gotchas/test-harness.md`.
  - **R2-005:** `saveErrorLabel` also swallows a caller's programming error, so it no longer reaches `app.config.errorHandler`.
  - **R3-001:** a message added or cleared by the 300 ms input debounce, or by a slow async `validate`, during a held press can still move Save. The window is narrow, and the result is unconfirmed.
  - **R3-002:** Firefox drops `:active` on a button whose mousedown is prevented. This affects only the look.
  - **UI-3:** there's no baseline of an open row. The visual runner screenshots demo states only; axe covers an open row with an error.
  - **UI-4:** in dark mode, `border`, `muted` and `surface-raised` match, so the row dividers and loading skeletons barely show. A token task, the owner's call.
  - **UI-6:** the label's weight and colour change when the row opens.
  - **UI-8:** the demo sidebar's icons, copied from `form-section`.
  - The `detail-page` conflict, in `docs/questions.md`.
- **Drift and manual checks:**
  - The deviations cover:
    - the test changes: the loading demo state, the `field` slot, review rounds 1 and 2, and the stable Escape handlers, each with a fresh red against the base;
    - the slot change for audit A7;
    - the component changes from review.
  - There is no `manual` AC.
- **Baselines:** 30 new `inline-edit-row` baselines (default, empty, loading, error and long; light and dark; 375, 768 and 1280 px), regenerated after round 1 (the `dl` read mode), `inline-edit-row` only. They are listed in the PR for the owner's approval at merge. No other item's baseline changed.
- **Security:** no findings. There is no new dependency and no `v-html`, and every caller string and save message reaches the DOM through escaped interpolation.
- **Lessons filed:**
  - [registry-items.md](../../../knowledge/gotchas/registry-items.md): buttons under a field that validates on blur need `@mousedown.prevent`;
  - [test-harness.md](../../../knowledge/gotchas/test-harness.md): the render-function slot loop;
  - three lines in [recurring-defects.md](../../recurring-defects.md).
