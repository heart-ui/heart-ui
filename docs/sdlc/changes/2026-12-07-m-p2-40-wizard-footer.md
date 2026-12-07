# P2-40 wizard-footer block

## Why

**Request (verbatim):** continue

The working loop's next ready task is P2-40 `wizard-footer` (tasks/phase-2.md, Recipe B). The [block catalog](../../layout-rules.md#block-catalog) lists it as a Forms block for the `footer` region, and `form-page`'s spec puts "a `wizard-footer` in a wizard" there. It moves a multi-step form back and forward: Back, then the step's primary button, last in reading order (layout-rules, Actions). Its spec is `registry/blocks/wizard-footer/wizard-footer.md`.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| The primary button is a submit button (`Next`, `Finish` on the last step) and the block emits nothing for it; Back is a plain button that emits `back`. | A `next` event | `form-page`'s spec: every step's primary button submits, so Enter and Next both move on after the step validates, and the last step saves. An event too would advance twice. |
| Props: `step` (from 1), `stepCount`, `loading`, `backLabel` ("Back"), `nextLabel` ("Next"), `finishLabel` ("Finish"), `class`; a `default` slot at the start of the row for a status such as "Draft saved". | `steps: string[]` like `form-page` | The footer only needs the count; the same name with another type would mislead. |
| Back is absent on the first step. | Back disabled on step 1 | `form-page`'s own pattern hides it; a disabled button is noise. |
| `step` outside 1 to `stepCount` shows the nearest end, and `NaN` the first; the block never emits it back. | Clamping through an emit | As `form-page` does (recurring defect: correcting a v-model by emitting). |
| While `loading`, the primary button shows its spinner and ignores clicks, and Back is `aria-disabled` and emits nothing. | Back usable during a save | The save may land; going back mid-save hides its result (recurring defect: a cancel during a save). |
| A mouse press on either button keeps focus in the field. | Letting the press blur the field | Leaving a field that validates on blur adds or clears a message above the footer and moves the button before mouseup, so the click was lost (review r1 CR-001). |
| **Scope cut, review round 2 (the user's choice):** the block has no focus hand-off of its own; it goes in `form-page`'s footer, which moves focus to the current step when the step changes. | Keying a hand-off to Back being pressed as well as focused | Round 1's fix (a press keeps focus in the field) left the hand-off keyed to Back's focus unreachable by mouse (CR2-005, high); rather than a third round, the hand-off went. Todo: a footer used outside `form-page` moves focus itself. |
| **Scope cut, review round 3 (the user's choice):** the primary button doesn't leave the field before the form submits, and the demo clears its form after a create without a new `Form`. | Committing the field only on a real mouse press; remounting the `Form` with focus and status moved by hand | Round 2's fixes for a field that writes only when left (CR2-001) and for the blank form's state after a create (CR2-002) each added bugs (CR3-001 high: Enter's implicit click left the field and dropped focus; CR3-004, CR3-005). Todo: a lazy field's value on a mouse press, and `Form` resetting its left and touched fields. |
| `meta.states` is `loading`; `demoStates` are `error` and `long`. The demo is `form-page`'s customer wizard in `app-shell`, footed by this block: `default` on step 1, `loading` mid-save on the last step, `error` on the last step after a failed save (a `danger` alert above the fields; Finish tries again), `long` on step 2 with long values. | Retry in the error state | Finish is the retry, so no control removes itself. |

## Acceptance criteria

- **AC-001** It renders one row: Back (`outline`, `type="button"`), then the primary button (`primary`, `type="submit"`), last. Step 1 has no Back. The primary reads `nextLabel` before the last step and `finishLabel` on it; defaults are "Back", "Next" and "Finish". The default slot sits at the row's start. Attributes and `class` go to the root. Nothing is emitted at mount.
- **AC-002** Back emits `back` once per click. Inside a `form`, the primary button and Enter in a field submit the form; the block emits nothing for them.
- **AC-003** With `loading`, the primary button shows loading and a click doesn't submit; Back is `aria-disabled` and a click emits nothing.
- **AC-005** A `step` past `stepCount` shows the last step's button, below 1 or `NaN` the first's, and nothing is emitted.
- **AC-006** In the demo, Next on a valid step moves on and focus lands on the current step in `form-page`'s list; Back returns; Finish on the last step saves and says so.
- **AC-007** Nothing scrolls sideways in any demo state at 375 px, and both buttons are at least `control-md` tall there.
- **AC-008** axe reports no violations in each demo state, in light and dark and at 375 px.
- **AC-009** `heart-ui audit` passes on the demo, and the registry build includes the block.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/wizard-footer/WizardFooter.test.ts › WizardFooter › structure | `pnpm test:browser registry/blocks/wizard-footer/ -t "structure"` |
| AC-002 | registry/blocks/wizard-footer/WizardFooter.test.ts › WizardFooter › moving | `pnpm test:browser registry/blocks/wizard-footer/ -t "moving"` |
| AC-003 | registry/blocks/wizard-footer/WizardFooter.test.ts › WizardFooter › loading | `pnpm test:browser registry/blocks/wizard-footer/ -t "loading"` |
| AC-005 | registry/blocks/wizard-footer/WizardFooter.test.ts › WizardFooter › step range | `pnpm test:browser registry/blocks/wizard-footer/ -t "step range"` |
| AC-006 | registry/blocks/wizard-footer/WizardFooter.test.ts › WizardFooter › demo | `pnpm test:browser registry/blocks/wizard-footer/ -t "demo"` |
| AC-007 | registry/blocks/wizard-footer/WizardFooter.test.ts › WizardFooter › responsive | `pnpm test:browser registry/blocks/wizard-footer/ -t "responsive"` |
| AC-008 | registry/blocks/wizard-footer/WizardFooter.test.ts › WizardFooter › axe | `pnpm test:browser registry/blocks/wizard-footer/ -t "axe"` |
| AC-009 | tests/layout-audit.test.ts › block demos; tests/registry-build.test.ts | `pnpm exec vitest run tests/layout-audit.test.ts tests/registry-build.test.ts` |

## Must never break

- Every other item's demo, baselines and SSR pages stay as they are; `form-page` and `button` are not changed.
- No token value or name changes, and no new dependency.

## Out of scope

- A field that writes its value only when left (`v-model.lazy`) keeping what was typed on a mouse press of Back, Next or Finish, and the demo's blank form after a create waiting for a blur before it validates: cut in review round 3 at the user's choice; no Heart control writes only when left, and `Form` has no reset yet.
- Moving focus when Back goes away outside `form-page` (back to the first step in a plain `Form`): cut in review round 2 at the user's choice; `form-page` moves focus to the current step, and the spec puts the footer there.
- Switching `form-page`'s own demo to this block, a Cancel or Save draft action, and a "Step 2 of 3" label: none is in the catalog row, and `form-page` already shows the steps.

## Review

- **Fired and ran** (low risk, not asked): security, because the diff touches `.changeset/**` (`areas.sensitive`); code, because `## Public Surface` exports `WizardFooter`; UI, because it touches `.vue` (`areas.ui`).
- **Verdicts:**
  - **Security** (`sdlc:code-reviewer`), `security-r1.md`: PASS, no findings.
  - **Dependency audit** (`pnpm audit --prod`), `dependency-audit-r1.md`: PASS. Lockfile unchanged; all 31 advisories sit in the private Nuxt playground's tooling.
  - **Code, round 1** (built-in `code-review high`), `code-reviewer-r1.md`: FAIL. My ratings: CR-001 high (a Back or Next click lost when leaving a field shows a message above the footer: a recurring defect, and it fails AC-002), CR-003 medium bug (stale status and failure alert in the demo), CR-002 low bug (the focus-yield test never reached its branch), CR-004 low (no `HWizardFooter` name).
  - **UI, round 1** (`sdlc:ui-reviewer`), `ui-reviewer-r1.md`: FAIL on M1 (the failure alert beside "Customer created." after a retry); M2, L1, L2 and L3 fixed too.
  - **Code, round 2** (`sdlc:code-reviewer`), `code-reviewer-r2.md`: FAIL on CR2-005 (high, from CR-001's fix: a mouse press never focuses Back, so the block's hand-off keyed to Back's focus never ran). **The user chose Cut scope:** the block's own focus hand-off and its criterion went, and the spec puts the footer in `form-page`, which moves focus. CR2-001 (medium), CR2-002, CR2-003 (low) were fixed; CR2-004 is a ticket.
  - **UI, round 2**, `ui-reviewer-r2.md`: PASS, every round 1 finding gone, nothing new.
  - **Code, round 3** (`sdlc:code-reviewer`), `code-reviewer-r3.md`: FAIL on CR3-001 (high, from CR2-001's fix: the primary button left the field on Enter's implicit click too). **The user chose Cut scope again:** the lazy-field commit and the demo's keyed `Form` remount went (CR3-003 to CR3-005, CR3-007 with them); CR3-002 and CR3-006 fixed.
  - **Code, round 4** (`sdlc:code-reviewer`), `code-reviewer-r4.md`: PASS. CR4-002 (low bug: a demo-state switch kept the last state's messages) fixed with a test; CR4-001 (Out of scope wording) fixed.
- **Fixed** (each test seen failing first, then `verify.py red --at` the base):
  - **CR-001:** both buttons keep focus in the field on mousedown. Tests: "keeps a Back click …" and "keeps a Next click when leaving the field shows a message above the footer".
  - **CR-002:** the test moves focus after the footer's watcher (later cut with the hand-off).
  - **CR-003, M1, L2, CR2-003:** the failure alert follows a `failed` ref the save clears; Back clears the status; a create clears the draft and returns to step 1; a state switch during a save drops its late result. **CR4-002:** a state switch clears the form's messages.
  - **CR-004:** `defineOptions({ name: 'HWizardFooter' })`.
  - **M2:** the `long` state shows a long draft status, which wraps the buttons onto their own line at 375 px. **L1:** a test of focus after Back to step 1. **L3:** straight apostrophes.
- **Tickets:**
  - **Todo (cut, round 2):** a footer used outside `form-page` moves no focus when Back goes away on the first step.
  - **Todo (cut, round 3):** a field that writes only when left (`v-model.lazy`) keeps its old value on a mouse press; `Form` has no reset for its left and touched fields, so a cleared form validates on input.
  - **CR2-004 (unconfirmed):** Firefox may show no pressed state on a button whose mousedown is prevented; shared with `inline-edit-row`.
  - **Test gap (rated 3):** nothing tests focus after a create; `form-page`'s step watcher handles it.
- **Lessons filed:** `docs/sdlc/recurring-defects.md` (a press-keeps-focus button whose hand-off keys on its focus, and a submit `click` handler that assumes a mouse); `knowledge/gotchas/registry-items.md` (the costs of `@mousedown.prevent` on a submit button).
- **Deviations:** listed in the state file: the component written before the red step (held aside while red was recorded), the forced clicks on busy buttons, the 24 baselines, the private props interface, each round's fixes and the two cuts.
