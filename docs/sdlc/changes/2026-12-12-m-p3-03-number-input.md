# P3-03 Number input

## Why

**Request (verbatim):** start P3-03

Task [P3-03](../../../tasks/phase-3.md#tier-3-components), Recipe C: `number-input`. Catalog row: Reka NumberField, no parts, "`size`, `invalid`, `min`, `max`, `step`, `formatOptions`." The spec is [registry/ui/number-input/number-input.md](../../../registry/ui/number-input/number-input.md), committed on its own (e84445c). Quantities, prices and measures need a field that steps by buttons and keys, clamps to limits and shows the value in the reader's locale, which a text `input` can't.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| The box matches `input` (same radius, border, sizes, focus ring on the box when the field has focus); minus and plus buttons sit at the trailing end, inside the box | Buttons on both sides; stacked chevrons | One shape with `input` in a form; stacked chevrons are too small to press. |
| `v-model` is a number, `undefined` when cleared | `null` | Reka's own empty value; the caller tests one thing. |
| Props `size`, `invalid`, `min`, `max`, `step`, `formatOptions`, `disabled`, `decreaseLabel`, `increaseLabel`, `class`: two past the soft limit of eight | Dropping the labels | Reka names the buttons "Increase" and "Decrease" in English, so the `*Label` rule needs both. Logged in docs/questions.md. |
| `name` and `readonly` are read from the attributes: `name` submits the raw number through our own `type="hidden"` input, which takes `form` as the visible field does (so `required` and Enter work in a form elsewhere); `readonly` goes to Reka's root and locks the buttons and keys too | Props for them; Reka's hidden input | They are native field attributes (as on `input`); the visible field holds formatted text, so it must not submit; Reka's hidden input fires `input` and `change` for every change, the page's included. |
| Reka's `aria-roledescription="Number field"` is removed unless the caller sets one | Keeping it; a `*Label` prop | An English literal; without it a screen reader announces "spin button" in its own language. |
| Mouse wheel changes off | Reka's default (on) | Scrolling a page over a focused field would change the value. |
| A step by a button or key fires `input` and `change` on the field (`registry/lib/form-control`'s `fireFormEvents`), only when the value moved; typing fires them natively. Every update Reka emits counts as a step except one inside the field's blur or `Enter` handler (a commit of typed text), marked in the capture phase and unmarked once the event has passed every listener (a timeout covers an `Enter` a caller stops) | No events on a step; marking steps by pointer and key events | A native number field's spinner fires both; dirty state and autosave rely on them. Review CR2-1: unmarking in a microtask came too soon, since the browser runs microtasks between a real event's listeners. Review CR-1 to CR-3: tracking presses missed touch taps (Reka steps on the window's `pointerup`) and a held button's repeats after the pointer left, and counted a commit after a press on the box's padding as a step. |
| Joins `form`'s `FormField` as `input` does: the field's id unless the caller set one, label and description ids after the caller's, `invalid` from the field | Leaving it out | The reference pattern for a text-like control; a number field in a form is its main use. |
| Locale from Reka's `ConfigProvider`, no `locale` prop | A prop | One place for the app's locale; keeps the props down. |
| Reka always gets a controlled value (`null` when empty) | `undefined` when empty | Review CR-4: given `undefined` at mount Reka keeps its own copy, so a parent that kept its empty value saw the field show a number it didn't hold. |
| The minus button uses a new `minus` icon (Fluent's regular subtract); the `icon` item moves to 0.4.0 | Checkbox's filled `minus-sm` | Review UI: the filled 12 px minus looked bold next to the regular `add`. |

## Acceptance criteria

- **AC-001** Spec, Props and Keyboard: the field is a `spinbutton` showing its value with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`; `ArrowUp` and `ArrowDown` step by `step`, `PageUp` and `PageDown` by ten steps, `Home` and `End` go to `min` and `max`, each emitting the number; the mouse wheel changes nothing.
- **AC-002** Spec, Props `min`, `max`, `step`: typed text commits on `Enter` or blur, parsed, clamped to `min` and `max` and snapped to the step; clearing the field emits `undefined`; a parent that keeps an empty value keeps the field empty; at a limit that button is disabled and its key does nothing.
- **AC-003** Spec, Props and Accessibility: the plus and minus buttons step the value, are named `increaseLabel` and `decreaseLabel` (`Increase`, `Decrease` by default), are out of the tab order, and are disabled with the field.
- **AC-004** Spec, Props `formatOptions`: the value shows formatted in the locale of a `ConfigProvider` (a currency, a percent) and typed formatted text is read back to the number.
- **AC-005** Spec, Props `size`, `invalid`, `disabled`, `class` and Tokens: three sizes match `input`'s heights; `invalid` sets `aria-invalid` and the danger border; `disabled` disables the field and buttons; `class` merges last on the wrapper; the ring is on the wrapper while the field has focus.
- **AC-006** Spec, Props (native attributes) and Accessibility: `placeholder`, `id` and `aria-*` go to the field; `readonly` stops buttons and keys; no `aria-roledescription` unless the caller sets one.
- **AC-007** Spec, Props (`name`) and Events: a named field submits the raw number, also to a form named by `form`; a step by a button (a click, a touch tap, each repeat of a held press) or key fires `input` and `change` on the field once; typed text fires only its native events, wherever the press that ends it lands; a change the page makes or the parent rejects fires nothing.
- **AC-008** Spec, Accessibility: inside `form`'s `FormField` the field takes the field's id, label, description and `invalid`.
- **AC-009** Definition of done 3: axe reports no violations in the demo, light and dark.
- **AC-010** Definition of done 1, 4–6 and the docs page: the registry build includes `number-input`, and the docs site builds its page and demo.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/ui/number-input/NumberInput.test.ts › NumberInput › keyboard | `pnpm test:browser registry/ui/number-input/ -t "keyboard"` |
| AC-002 | registry/ui/number-input/NumberInput.test.ts › NumberInput › typing and limits | `pnpm test:browser registry/ui/number-input/ -t "typing and limits"` |
| AC-003 | registry/ui/number-input/NumberInput.test.ts › NumberInput › buttons | `pnpm test:browser registry/ui/number-input/ -t "buttons"` |
| AC-004 | registry/ui/number-input/NumberInput.test.ts › NumberInput › format | `pnpm test:browser registry/ui/number-input/ -t "format"` |
| AC-005 | registry/ui/number-input/NumberInput.test.ts › NumberInput › variants | `pnpm test:browser registry/ui/number-input/ -t "variants"` |
| AC-006 | registry/ui/number-input/NumberInput.test.ts › NumberInput › attributes | `pnpm test:browser registry/ui/number-input/ -t "attributes"` |
| AC-007 | registry/ui/number-input/NumberInput.test.ts › NumberInput › form events | `pnpm test:browser registry/ui/number-input/ -t "form events"` |
| AC-008 | registry/ui/number-input/NumberInput.test.ts › NumberInput › form field | `pnpm test:browser registry/ui/number-input/ -t "form field"` |
| AC-009 | registry/ui/number-input/NumberInput.test.ts › NumberInput › axe | `pnpm test:browser registry/ui/number-input/ -t "axe"` |
| AC-010 | tests/registry-build.test.ts › writes valid items and index; tests/docs-pages.test.ts › demo pages: bare pages that mount the demo | `pnpm exec vitest run tests/registry-build.test.ts tests/docs-pages.test.ts` |

## Must never break

- Every other item, its baselines and its docs page stay as they are.
- The submitted value is the raw number, never the formatted text.

## Failure modes

- **Text typed and left uncommitted** (no `Enter`, no blur, the form submits by a shortcut): the hidden input still holds the last committed number. Native number fields behave the same.

## Out of scope

- `leading` and `trailing` slots (a unit belongs in `formatOptions`); a `locale` prop; `stepSnapping` and `allowInvalid` switches.

## Review

**What fired:** Security (the diff adds `.changeset/number-input.md`; `.changeset/**` is in `areas.sensitive`), Code (public surface: `NumberInput` and its variant helpers) and UI (`.vue` files). All ran without asking (low risk). The review cap is 3 rounds.

**Round 1.**

- **Security** (`sdlc:code-reviewer`, security section): PASS, no findings.
- **Dependency audit** (`pnpm audit --prod`): PASS. The lockfile is unchanged; the same playground-only advisories as P3-01 and P3-02.
- **UI** (`sdlc:ui-reviewer`): PASS, with three medium findings, all fixed:
  - The filled 12 px `minus-sm` looked bold beside the regular `add`. A new `minus` icon (Fluent's regular subtract) went into the `icon` item, which moves to 0.4.0.
  - The demo used raw `<label>` elements; it now uses `Label`.
  - The demo's error text was `text-danger`; it is now `text-danger-subtle-foreground`, as in `FormMessage`.
- **Code** (built-in `code-review high`): FAIL.

| Finding | Fix |
|---|---|
| CR-1 (high): a touch tap on plus or minus changed the value and fired no form events, since Reka steps a tap on the window's `pointerup`, after the root's capture handler had cleared the step mark | No pointer or key tracking. Every update Reka emits is a step, except a commit of typed text marked inside the field's blur or `Enter` handler (AC-007) |
| CR-2: a commit after a press on the box's padding fired `change` twice | Same fix (AC-007) |
| CR-3: a held button's repeats after the pointer left fired nothing | Same fix (AC-007) |
| CR-4: mounted empty, Reka kept its own copy of the value, so a parent that kept its value saw the field show a number | Reka always gets a controlled value, `null` when empty (AC-002) |
| CR-5: a `form` attribute missed the named hidden input | `form` goes to the hidden input (AC-007) |

**Round 2** (`sdlc:code-reviewer`): FAIL on CR2-1 (high). The commit mark was cleared in a microtask. The browser runs microtasks between a real event's listeners, so a real Tab or Enter still fired extra events; the tests had used a scripted `blur()`. The mark is now cleared after the event passes every listener (bubble `keydown` and `focusout`, with a timeout for a stopped event). New tests use a real Tab and Enter. CR2-2 (medium): with `form` only on the hidden input, `required` and Enter stopped working in that form; `form` now goes to both inputs.

**Round 3** (`sdlc:code-reviewer`): PASS. CR2-1 and CR2-2 are fixed in every instance, closing round 1's CR-2 class. CR3-1, two comments, was fixed in passing.

**Tickets**

- The `sm` buttons are smaller than a 44 px touch target. Chosen on purpose, as `input`'s `sm` is.
- With `invalid`, the button dividers keep the control border.

**Drift:** `registry/lib/icon` changed outside the plan, for the new `minus` icon; recorded in `## Deviations`. The test file was made stricter three times by the review, red again at Base each time. AC-002 and AC-007 were reworded after the review; the user accepted both changes.

**Lessons filed:** `knowledge/gotchas/registry-items.md` (Reka NumberField's hidden input, English literals, passive value, and touch steps), `knowledge/gotchas/test-harness.md` (microtasks between a real event's listeners; Enter submitting a test form; Reka listeners a tick after mount) and one line in `docs/sdlc/recurring-defects.md`.
