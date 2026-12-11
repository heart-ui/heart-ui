# 2026-12-10-m-p2-47-profile-summary
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-10-m-p2-47-profile-summary.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 15 files)
Risk: low   (display only: shows a person's name, picture and fields the page passes)
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-10
Base: a2688c6
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: a2688c6 tree 1cdf83d2c66d2b35ddf794b5b256acd95bdd9a96
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reference blocks: registry/blocks/stats-row/StatsRow.vue (loading status, skeleton, error alert with retry, focus hand-off to the root when retry disappears); registry/blocks/user-menu/UserMenu.vue:54-70 (initials from a name); registry/blocks/activity-feed/ActivityFeed.demo.vue (AppShell + DetailPage demo)

## Tasks
1. **profile-summary block, spec, demo and tests** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009 AC-010
   - Files: `registry/blocks/profile-summary/profile-summary.md`, `registry/blocks/profile-summary/profile-summary.ts`, `registry/blocks/profile-summary/ProfileSummary.vue`, `registry/blocks/profile-summary/index.ts`, `registry/blocks/profile-summary/item.json`, `registry/blocks/profile-summary/profile-summary.api.json`, `registry/blocks/profile-summary/ProfileSummary.demo.vue`, `registry/blocks/profile-summary/ProfileSummary.test.ts`, `tests/layout-audit.test.ts`, `tests/registry-build.test.ts`, `.changeset/profile-summary.md`, `tasks/phase-2.md`, `docs/questions.md`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-default-default-light-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-default-default-light-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-default-default-light-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-default-default-dark-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-default-default-dark-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-default-default-dark-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-empty-default-light-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-empty-default-light-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-empty-default-light-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-empty-default-dark-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-empty-default-dark-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-empty-default-dark-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-loading-default-light-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-loading-default-light-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-loading-default-light-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-loading-default-dark-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-loading-default-dark-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-loading-default-dark-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-error-default-light-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-error-default-light-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-error-default-light-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-error-default-dark-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-error-default-dark-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-error-default-dark-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-long-default-light-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-long-default-light-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-long-default-light-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-long-default-dark-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-long-default-dark-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-profile-summary-long-default-dark-1280.png`

## Public Surface
- export `ProfileSummary` — AC-001

## Test lock
- `registry/blocks/profile-summary/ProfileSummary.test.ts` sha256:e7a1ed1f6bad54cf51c421de15e4f31033f3b551e09f7576dcd2174b91e7ba55

## Gate log
- 2026-12-10 Stage 1: pass — low-risk M: the build starts without approval
- 2026-12-10 Stage 2: pass
- 2026-12-10 review: security (areas.sensitive: .changeset/**), code (Public Surface: export ProfileSummary) and UI (areas.ui: .vue), by the trigger list (low risk, not asked)
- 2026-12-10 Stage 3: fail — review r1: security PASS (S-1 mailto encoding, S-2 test gap); UI FAIL UI-1 (high: skeleton lacks the actions row, 52 px jump), UI-2..UI-5; code CR-001 (empty heading without person), CR-002 (high: @container containment collapses a content-sized card)
- 2026-12-10 Stage 2: pass
- 2026-12-10 Stage 3: pass
- 2026-12-10 merged PR #68 (user approved merge and the 30 baselines)

## Deviations
- 2026-12-10 ProfileSummaryPerson What: registry/blocks/profile-summary/index.ts also exports the types ProfileSummaryPerson and ProfileSummaryField, the person and fields props' shapes. Why: a page types its data with them, as stats-row exports StatsRowStat. Effect: two type exports, in the API snapshot; no runtime code.
- 2026-12-10 ProfileSummaryField What: exported with ProfileSummaryPerson (see that entry). Why: the fields prop's shape. Effect: a type export only.
- 2026-12-10 test-change registry/blocks/profile-summary/ProfileSummary.test.ts What: review round 1 added tests for a card with no person (CR-001, UI-3), a card in a flex row keeping its content width (CR-002), the skeleton as tall as the loaded card with and without actions at 375/768/1280 px in a full and a narrow wrapper (UI-1); the text-not-HTML test now covers the name, subtitle and labels (S-2); the demo touch-target test no longer skips links in values (UI-2). Why: each path was untested; no assertion was loosened.

## Open questions
-
