# P2-46 sign-in-card

## Why

**Request (verbatim):** P2-46 sign-in-card block (tasks/phase-2.md, Recipe B)

The working loop's next ready task is P2-46 `sign-in-card` (tasks/phase-2.md, Recipe B). It is the Account block that fills `auth`'s `default` region ([block catalog](../../layout-rules.md#block-catalog)): the card with the sign-in form, whose title is the page's `h1` ([questions.md](../../questions.md), 2026-11-30 P2-27: "the job `sign-in-card` takes over"). Today the `auth` demo and the `auth.md` examples hand-build it from `card`, `form`, `input`, `button` and `alert`. This block gives that one shape a name and handles the parts they leave to each page: validation messages, an awaited submit, a rejected sign-in shown above the fields, and a pending button.

It collects an email and a password, so it is `Risk: high` (auth). It authenticates nothing itself: the page's handler does. The risk lies in how the block handles the password on its way to that handler, and in what the block shows when sign-in fails.

**The user's words:** None asked.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| A `card` whose title is a heading at `headingLevel` (default 1, the page's `h1` in `auth`), showing `headingLabel` (default "Sign in") and an optional `description`, above a `form` with Email and Password fields and a full-width primary submit button (`submitLabel`, default "Sign in") | A page-supplied form in a slot; extra fields | The `auth` demo's shape. A slot would leave each page to wire validation and errors again. |
| The handler is a prop, `onSubmit` (bound as `@submit`), called with `{ email, password }` and awaited, as `confirm-dialog`'s `@confirm` is. While it runs, the button shows its loading state and a second submit is ignored (`form` already ignores one). A non-empty string it returns shows in a `danger` alert above the fields. A rejection shows `submitErrorLabel` (default "Couldn't sign in. Try again."), never the error's own text. | An emitted `submit` event the block can't await; showing the rejection's message | The same contract as `confirm-dialog`, so pages learn it once. A raw error can hold internals (recurring defect: a raw system error reaching the user). Only a non-empty string is a message (recurring defect: `[object Object]`). |
| An `error` prop shows a message in the same alert before any submit, for a page that arrives with one ("That link has expired"). A submit's result replaces it, and the next submit clears it; a changed `error` shows again, for a page that reports refusals through it. | A separate notice slot | One alert slot above the fields, as `auth.md`'s `error` state describes. |
| Email via `v-model:email` (optional, so a page can prefill it from an invitation). The password lives only in the block's own state and leaves it only in the submit payload: it is never emitted on input, never shown in an attribute, never logged. Both fields keep what was typed after a rejection. | `v-model:password` | Fewer places a password can leak. `auth.md` says the fields keep what was typed. |
| Validation through `form`: a full email address (`emailInvalidLabel`) and a password that isn't empty (`passwordRequiredLabel`). No rule on password length or format at sign-in. | Password strength rules | Sign-in checks the password the account already has; the server decides. |
| `type="email"` with `autocomplete="username"`, and `type="password"` with `autocomplete="current-password"` | `autocomplete="email"` | Password managers pair `username` with `current-password` when they fill a sign-in. |
| A `forgotPassword` slot beside the Password label, for a link (a `RouterLink` or `NuxtLink`) | An `href` prop | Pages route with their own link; earlier blocks take links in slots. |
| `meta.states` `error` and `long`; no `demoStates` | `empty` or `loading` | `auth`'s decision: a sign-in form has no empty view and loads nothing, and a submit shows on its button. |
| Demo: the `auth` layout holding the block, a footer link to sign up, and a handler that rejects one address and accepts the rest | A demo that signs in for real | It shows the whole contract without a back end. |

**Proposals not asked for:** None. A "show password" toggle, single sign-on buttons and "remember me" are left out (see Out of scope).

## Acceptance criteria

- **AC-001** The block shows a card whose title is a heading at `headingLevel` (default 1) reading `headingLabel`, with the description under it when given. Its form is named by the title. `data-slot="sign-in-card"` is on the root.
- **AC-002** The form has an Email field (`type="email"`, `autocomplete="username"`) and a Password field (`type="password"`, `autocomplete="current-password"`), each named by its visible label and marked required, followed by a full-width primary submit button reading `submitLabel`. A `forgotPassword` slot renders beside the Password label; with none, nothing renders there.
- **AC-003** Submitting with an email that isn't a full address, or with an empty password, shows `emailInvalidLabel` or `passwordRequiredLabel` under that field and never calls the handler.
- **AC-004** A valid submit calls the handler once with `{ email, password }`: the email without outer spaces, as its field shows it, and the password as typed. While it runs, the button shows loading and a second submit doesn't call it again.
- **AC-005** When the handler returns a non-empty string, that string shows in a `danger` alert above the fields. When it rejects, `submitErrorLabel` shows instead of the error's text. Any other result (nothing, an object) shows no alert. In every case both fields keep what was typed.
- **AC-006** The `error` prop shows in the same alert before any submit; a submit's result replaces it, the next submit clears it, and a changed `error` shows again; whichever came last shows.
- **AC-007** The password never leaves the block except in the handler's payload: no event carries it, and no attribute but the input's own value holds it. Email works through `v-model:email`.
- **AC-008** Attributes and `class` go to the root; `class` is merged last.
- **AC-009** A long heading, description and alert wrap, and a long email stays inside its field, at 375, 768 and 1280 px. Nothing scrolls sideways at 375 px in any demo state. The button and fields are at least `control-md` tall there.
- **AC-010** axe reports no violations in each demo state, light and dark, and at 375 px. `heart-ui audit` passes on the demo, and the registry build includes the block.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | registry/blocks/sign-in-card/SignInCard.test.ts › SignInCard › heading | `pnpm test:browser registry/blocks/sign-in-card/ -t "heading"` |
| AC-002 | registry/blocks/sign-in-card/SignInCard.test.ts › SignInCard › fields | `pnpm test:browser registry/blocks/sign-in-card/ -t "fields"` |
| AC-003 | registry/blocks/sign-in-card/SignInCard.test.ts › SignInCard › validation | `pnpm test:browser registry/blocks/sign-in-card/ -t "validation"` |
| AC-004 | registry/blocks/sign-in-card/SignInCard.test.ts › SignInCard › submit | `pnpm test:browser registry/blocks/sign-in-card/ -t "submit"` |
| AC-005 | registry/blocks/sign-in-card/SignInCard.test.ts › SignInCard › result | `pnpm test:browser registry/blocks/sign-in-card/ -t "result"` |
| AC-006 | registry/blocks/sign-in-card/SignInCard.test.ts › SignInCard › error prop | `pnpm test:browser registry/blocks/sign-in-card/ -t "error prop"` |
| AC-007 | registry/blocks/sign-in-card/SignInCard.test.ts › SignInCard › password | `pnpm test:browser registry/blocks/sign-in-card/ -t "password"` |
| AC-008 | registry/blocks/sign-in-card/SignInCard.test.ts › SignInCard › attributes | `pnpm test:browser registry/blocks/sign-in-card/ -t "attributes"` |
| AC-009 | registry/blocks/sign-in-card/SignInCard.test.ts › SignInCard › long content | `pnpm test:browser registry/blocks/sign-in-card/ -t "long content"` |
| AC-010 | registry/blocks/sign-in-card/SignInCard.test.ts › SignInCard › axe; tests/layout-audit.test.ts; tests/registry-build.test.ts | `pnpm test:browser registry/blocks/sign-in-card/ -t "axe" && pnpm exec vitest run tests/layout-audit.test.ts tests/registry-build.test.ts` |

## Definition of Done

Not configured (`brief.py` prints no `definition of done`); the project's own [definition of done](../../conventions.md#definition-of-done) applies through `pnpm check:item sign-in-card`.

## Must never break

- The password is never emitted, logged, put in an attribute, or shown in the alert or any other text.
- A rejected or thrown sign-in never shows the error's own message to the user.
- Every other item's demo, baselines and SSR pages stay as they are; `card`, `form`, `input`, `button`, `alert` and `auth` are unchanged.
- No token value or name changes; no new dependency.

## Failure modes

- **Untrusted input:** the handler's returned string and the `error` prop are shown as text, never as HTML → AC-005, AC-006 (rendered with text interpolation).
- **A handler that throws, or rejects with an object:** `submitErrorLabel` shows → AC-005.
- **A double submit while the first is pending** (an impatient click, or Enter twice) → AC-004.
- **A password leaking through an event, attribute or message** → AC-007, must-never-break.
- **A handler that returns a non-string** (`{ ok: true }`) → AC-005 shows nothing.
- Concurrency, persisted data, migration and deploy: none apply. The block keeps no state across loads and talks to no server.

## Out of scope

- A "show password" toggle, single sign-on buttons, "remember me", a CAPTCHA and multi-factor steps: not in the catalog row; a page can put such steps around the card.
- Sign-up and reset-password cards: their own blocks if the catalog adds them; `auth.md` shows the reset form hand-built.
- Moving the `auth` demo and `auth.md` examples onto this block: a follow-up, so their baselines change in their own review.

## Review

- **Chosen by the user** (high risk): security, code and UI. Triggers: `Risk: high` (auth: collects an email and password) and `.changeset/**` (`areas.sensitive`), `## Public Surface` adds `export SignInCard`, and `.vue` files (`areas.ui`). A dependency audit ran for the security row.
- **Verdicts:**
  - Round 1: security → `.sdlc/.work/findings/2026-12-10-m-p2-46-sign-in-card/security-r1.md` → FAIL (S-2). Code (built-in `code-review high --max-findings all`) → `code-reviewer-r1.md` → FAIL (CR-001). UI → `ui-reviewer-r1.md` → PASS with UI-M1. Dependency audit (`pnpm audit --prod`) → `dependency-audit-r1.md` → PASS.
  - Round 2: security → `security-r2.md` → PASS (its M-1 is CR-003). Code → `code-reviewer-r2.md` → FAIL (CR-003).
  - Round 3: code → `code-reviewer-r3.md` → PASS, with CR-009 fixed in passing.
- **Fixed:**
  - CR-001 (high): `novalidate` on the form, so the browser's own check no longer cancels a submit of a partial address before the card's message and focus move; test "shows its own message when Enter submits a partial address, without a blur".
  - CR-002, CR-003 (high), CR-004: the alert has one owner, `message`, written by each submit and by a changed `error`, so the latest shows; the `error` prop's doc and the spec say to return a refusal from the handler, or clear `error` as each submit starts; three tests in "error prop, changed".
  - S-1: the email check is capped at 254 characters and built from classes that don't overlap (probe: the old pattern took 396 ms on 1,601 characters, cubic); test "checks a long crafted email quickly", with one input past the cap and one under it.
  - S-2: AC-007's test captured no events (a spread `Proxy` copies nothing); it now builds listeners from the declared emits and pins them to `update:email`.
  - S-3, S-4: the spec's Security section covers lockout messages and URL text in `error`; the demo's refusal is the generic line.
  - CR-005, CR-006: the timing test reaches the pattern under the cap; the Enter test presses Enter from Password, so it proves the focus move.
  - CR-007: a prefilled email with outer spaces, shown trimmed by the field, is checked and sent trimmed (AC-004 updated).
  - CR-008, CR-009: a duplicate Form class removed; the spec's Data line for `error` matches its contract.
  - UI-M1: the demo's status line is `sr-only`, so the footer spacing matches `auth`'s. UI lows fixed: the `long` state shows a long heading, and messages use `AlertDescription`. AC-009's wording now says a long email stays inside its field.
- **Not fixed:** UI low, the alert clears as each submit starts, so the fields shift on a refused sign-in. AC-006 asks for that clear.
- **Tickets:** the dependency audit's advisories (cross-spawn, tar, ws, minimatch, glob, terser, node-forge) all come through `apps/playground-nuxt`'s Nuxt toolchain. It is a dev playground, not published, and the advisories predate this change: upgrade that toolchain.
- **Trust anchor:** the user accepted the criteria and test changes after rounds 1 and 2 (AC-004, AC-006, AC-009 and the tests above).
- **Drift and manual checks:** deviations: the three test changes (re-locked with `verify.py red --at 1acbfc9`), `apps/gallery-rules.ts` (auth-hosted block demos get no second `main`), and the `SignInCardCredentials` type export. `pnpm check:item sign-in-card` passed all 8 steps after each fix round. No `manual` ACs.

