# 2026-12-01-m-p2-28-page-header
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-01-m-p2-28-page-header.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 13 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-01
Base: 59c6752
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 59c6752 tree 5400c47262e4dc2e337b4d0ea466d6b9563e6758
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- First block: copy detail-page's item anatomy under registry/blocks/; galleries wrap block demos in a main. The demo's root is DetailPage so heart-ui audit A1 sees a layout. Blocks screenshot in the default theme only (59c6752): 12 baselines (2 states x 2 modes x 3 widths).

## Tasks
1. **PageHeader block, demo, baselines and docs** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009
   - Files: `registry/blocks/page-header/page-header.md`, `registry/blocks/page-header/PageHeader.vue`, `registry/blocks/page-header/page-header.ts`, `registry/blocks/page-header/index.ts`, `registry/blocks/page-header/item.json`, `registry/blocks/page-header/page-header.api.json`, `registry/blocks/page-header/PageHeader.demo.vue`, `registry/blocks/page-header/PageHeader.test.ts`, `tests/layout-audit.test.ts`, `tests/registry-build.test.ts`, `.changeset/page-header.md`, `docs/questions.md`, `tasks/phase-2.md`, `apps/playground-vite/visual/__screenshots__/blocks-page-header-default-default-light-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-page-header-default-default-light-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-page-header-default-default-light-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-page-header-default-default-dark-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-page-header-default-default-dark-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-page-header-default-default-dark-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-page-header-long-default-light-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-page-header-long-default-light-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-page-header-long-default-light-1280.png`, `apps/playground-vite/visual/__screenshots__/blocks-page-header-long-default-dark-375.png`, `apps/playground-vite/visual/__screenshots__/blocks-page-header-long-default-dark-768.png`, `apps/playground-vite/visual/__screenshots__/blocks-page-header-long-default-dark-1280.png`

## Public Surface
- export `PageHeader` — AC-001
- export `PageHeaderAction` — AC-003

## Test lock
- `registry/blocks/page-header/PageHeader.test.ts` sha256:d05ae58836baf8fc831fbb84e5e93dc880d17ac4707d3c8a53006bd315a4f6a0
- `tests/layout-audit.test.ts` sha256:31d8bbc25ee63470269e06b203121944c0df19946286015458c9079d4d301d41
- `tests/registry-build.test.ts` sha256:9b2657b062224f8b1b1c5fcf8920dc73a7880cb0408b5302d8a24ad8efb016ea

## Gate log
- 2026-12-01 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-01 Stage 2: pass
- 2026-12-01 review: ran security (areas.sensitive: .changeset/**) and code (Public Surface: export PageHeader, PageHeaderAction), not asked: low risk
- 2026-12-01 Stage 3: fail — code review r1: CR-002 high; CR-001 CR-003 CR-005 CR-006 bugs; back to Build
- 2026-12-01 Stage 2: pass
- 2026-12-01 Stage 3: fail — code review r2: CR2-001 high (user chose one more fix round); CR2-002..004 bugs
- 2026-12-01 Stage 2: pass
- 2026-12-01 Stage 3: fail — code review r3: CR3-001 high (CR2-001 reproduced); CR3-002..006 bugs; round 4 of 5
- 2026-12-01 Stage 2: pass
- 2026-12-01 Stage 3: pass — code review r4 PASS (no high); medium/low bugs CR4-001..003 and nits CR4-004..005 fixed test first, verify closes them
- 2026-12-01 Stage 2: pass
- 2026-12-01 Stage 3: pass

## Deviations
- 2026-12-01 test-change registry/blocks/page-header/PageHeader.test.ts What: the 375 px axe test waits out the menu's 400 ms fade and checks the open menu itself. Why: axe over the whole page mid-animation flagged Reka's modal aria-hidden and a fading item's contrast, as dropdown-menu's own tests avoid.
- 2026-12-01 test-change registry/blocks/page-header/PageHeader.test.ts What: three tests added (actions stay trailing when they wrap, a long label never scrolls sideways at 375 px, the menu closes past 768 px). Why: failing tests first for code review r1 CR-002, CR-005, CR-003.
- 2026-12-01 registry/blocks/page-header/PageHeader.demo.test.ts What: new browser test file for the demo's chosen label and status badge. Why: failing tests first for code review r1 CR-001 and CR-006. Effect: one more test file in the block folder.
- 2026-12-01 registry/blocks/page-header/item.json What: dependency @vueuse/core@15.1.0 (useResizeObserver). Why: CR-003, close the menu when its trigger hides; VueUse is approved in conventions.md. Effect: the CLI installs it with the block, as with form.
- 2026-12-01 test-change registry/blocks/page-header/PageHeader.test.ts What: three tests added (the menu closes past 768 px after its trigger mounts again, focus moves to the kept action, a squeezed trigger keeps the menu open). Why: code review r2 CR2-001, CR2-003, CR2-004; CR2-001 and CR2-004 passed before the fix (not reproduced) and stay as guards.
- 2026-12-01 test-change registry/blocks/page-header/PageHeader.demo.test.ts What: a test that the chosen action clears when the demo state changes. Why: failing test first for code review r2 CR2-002.
- 2026-12-01 test-change registry/blocks/page-header/PageHeader.test.ts What: the remount test now really remounts the trigger (four, two, four actions); two tests added (Escape after the menu unmounted while open, a disabled kept action). Why: code review r3 CR3-001 to CR3-004, each seen failing first.
- 2026-12-01 test-change registry/blocks/page-header/PageHeader.demo.test.ts What: the state-switch test also switches back. Why: code review r3 CR3-006, seen failing first.
- 2026-12-01 registry/blocks/_fixtures/DemoStates.vue What: a change event when the demo state switches. Why: CR3-006, the page-header demo clears its status line on a switch. Effect: other demos ignore it; DemoStates' own tests pass.
- 2026-12-01 test-change registry/blocks/page-header/PageHeader.test.ts What: groups renamed by behaviour; three tests added (a loading action is skipped for focus, the menu stays closed when the kept action is replaced while open, focus moves to an action when the menu unmounts with focus in it). Why: code review r4 CR4-001 to CR4-004, the three seen failing first.
- 2026-12-01 registry/blocks/_fixtures/DemoStates.test.ts What: a test that change carries the new state and fires nothing for the current one. Why: code review r4 CR4-005, cover for the new event. Effect: the fixture's own tests guard it.

## Open questions
-
