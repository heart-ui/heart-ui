# 2026-12-10-m-p2-46-sign-in-card
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-10-m-p2-46-sign-in-card.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 14 files)
Risk: high   (auth: collects an email and password)
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-10
Base: 1acbfc9
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 1acbfc9 tree 8c58ba50e019990d094d455eea2820c79fa5f95d
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reference demo: registry/layouts/auth/Auth.demo.vue (Card, Form with validate, FormField/FormLabel/FormMessage, Input autocomplete, Button :loading from Form's slot, danger Alert above fields)
- Awaited handler prop pattern: registry/blocks/confirm-dialog/ConfirmDialog.vue:24 (onConfirm prop), :107-114 (await, rejection label, only a non-empty string is a message)
- Heading level pattern: registry/blocks/activity-feed/ActivityFeed.vue:119-122 (CardTitle :as h<level>); auth.md: the card title is the page's h1

## Tasks
1. **sign-in-card block, spec, demo and tests** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009 AC-010
   - Files: ``registry/blocks/sign-in-card/sign-in-card.md``, ``registry/blocks/sign-in-card/SignInCard.vue``, ``registry/blocks/sign-in-card/index.ts``, ``registry/blocks/sign-in-card/item.json``, ``registry/blocks/sign-in-card/sign-in-card.api.json``, ``registry/blocks/sign-in-card/SignInCard.demo.vue``, ``registry/blocks/sign-in-card/SignInCard.test.ts``, ``tests/layout-audit.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/sign-in-card.md``, ``tasks/phase-2.md``, ``docs/questions.md``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-default-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-default-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-default-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-default-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-default-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-default-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-error-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-error-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-error-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-error-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-error-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-error-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-long-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-long-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-long-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-long-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-long-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-sign-in-card-long-default-dark-1280.png``

## Public Surface
- export `SignInCard` — AC-001

## Test lock
- `registry/blocks/sign-in-card/SignInCard.test.ts` sha256:f3104b65bc992e1f99bdd97309209ec64e49990d03f2dbb89409a7085bbec632

## Gate log
- 2026-12-10 Stage 1: pass — plan approved by the user (high-risk M)
- 2026-12-10 Stage 2: pass
- 2026-12-10 review: ran security (Risk: high; areas.sensitive: .changeset/**), code (Risk: high; Public Surface: export SignInCard) and UI (areas.ui: .vue), chosen by the user
- 2026-12-10 Stage 3: fail — review r1: code CR-001 (high, no novalidate), CR-002 (medium bug, error prop after submit); security FAIL S-2 (medium, AC-007 test captured no events), S-1 unconfirmed regex backtracking, S-3 S-4 lows; UI PASS with UI-M1 (demo spacing) and lows; dependency audit PASS (playground-only advisories, ticket)
- 2026-12-10 Stage 2: pass
- 2026-12-10 Stage 3: fail — review r2: security PASS (M-1 = CR-003, L-1 = CR-005); code FAIL CR-003 (high: error cleared during the handler hides its message), CR-004 doc, CR-005/006 test gaps, CR-007 trimmed email, CR-008 duplicate class
- 2026-12-10 Stage 2: pass
- 2026-12-10 Stage 3: pass
- 2026-12-10 merged PR #67 as a2688c6 (user approved merge and the 18 baselines)

## Deviations
- 2026-12-10 test-change registry/blocks/sign-in-card/SignInCard.test.ts What: fields are found by /^Email/ and /^Password/ (their accessible names end in the required marker's words), and the 375 px height test measures each field's box rather than the bare input inside its border. Why: both tests were wrong, not the block: auth's tests match the names the same way, and the box is the tap target.
- 2026-12-10 apps/gallery-rules.ts What: a block demo hosted in auth, like one hosted in app-shell, is not wrapped in a second main by the galleries and the test harness. Why: sign-in-card's demo renders auth, which has its own main; axe found two mains. Effect: no other demo renders auth, so no other baseline changes; checked by the visual and SSR runs.
- 2026-12-10 SignInCardCredentials What: registry/blocks/sign-in-card/index.ts also exports the type SignInCardCredentials ({ email, password }), the submit handler's payload. Why: a page types its handler with it, as filter-bar exports FilterBarFilter. Effect: one more type export, in the API snapshot; no runtime code.
- 2026-12-10 test-change registry/blocks/sign-in-card/SignInCard.test.ts What: review round 1 added tests for an Enter submit of a partial address without a blur (CR-001), a crafted 3000-character email checked within 250 ms (S-1), a changed error prop shown after a submit (CR-002), and rebuilt AC-007's event capture from the component's declared emits, pinned to ['update:email'] (S-2: the Proxy spread captured nothing). Why: the review found each path untested; no existing assertion was loosened.
- 2026-12-10 test-change registry/blocks/sign-in-card/SignInCard.test.ts What: review round 2 added tests for a handler that clears error and then returns a message (CR-003), the same refusal shown twice through error when the page clears it as each submit starts (CR-004), a prefilled email with outer spaces accepted and sent trimmed (CR-007), a crafted address under the 254 cap that reaches the pattern (CR-005), and the Enter test now presses Enter from Password so it proves the focus move (CR-006). Why: each path was untested; no assertion was loosened.

## Open questions
-
