# 2026-12-01-m-p2-29-breadcrumb-bar
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-01-m-p2-29-breadcrumb-bar.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 14 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-01
Base: 2dc2a58
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 2dc2a58 tree 78ba58a16ece99c45d7842775a9b5868f23e0fa0
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Second block: copy page-header's anatomy (registry/blocks/page-header). Demo is PageHeader in DetailPage's header with the bar in its header slot. Blocks screenshot in the default theme only: 12 baselines. DropdownMenuItem as-child falls through to Reka's item.

## Tasks
1. **BreadcrumbBar block, demo, baselines and docs** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009 AC-010
   - Files: ``registry/blocks/breadcrumb-bar/breadcrumb-bar.md``, ``registry/blocks/breadcrumb-bar/BreadcrumbBar.vue``, ``registry/blocks/breadcrumb-bar/breadcrumb-bar.ts``, ``registry/blocks/breadcrumb-bar/index.ts``, ``registry/blocks/breadcrumb-bar/item.json``, ``registry/blocks/breadcrumb-bar/breadcrumb-bar.api.json``, ``registry/blocks/breadcrumb-bar/BreadcrumbBar.demo.vue``, ``registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts``, ``tests/layout-audit.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/breadcrumb-bar.md``, ``docs/questions.md``, ``tasks/phase-2.md``, ``apps/playground-vite/visual/__screenshots__/blocks-breadcrumb-bar-default-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-breadcrumb-bar-default-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-breadcrumb-bar-default-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-breadcrumb-bar-default-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-breadcrumb-bar-default-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-breadcrumb-bar-default-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-breadcrumb-bar-long-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-breadcrumb-bar-long-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-breadcrumb-bar-long-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-breadcrumb-bar-long-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-breadcrumb-bar-long-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-breadcrumb-bar-long-default-dark-1280.png``

## Public Surface
- export `BreadcrumbBar` — AC-001
- export `BreadcrumbBarItem` — AC-001

## Test lock
- `registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts` sha256:01b8d64d4a44a31f1ac7cfdd5e068753699d09f84230a3527f2597dcf91fd239
- `tests/layout-audit.test.ts` sha256:a545361d7f8ac225d87bffd5bc7de3729d06e5f4594eca0f27c3fb63bf10eec0
- `tests/registry-build.test.ts` sha256:a82270a09797fcbadf02d4a53055ab6dfda7b45ac6d8d8c0b190c8edd1fd3825

## Gate log
- 2026-12-01 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-01 Stage 2: pass
- 2026-12-01 review: ran security (areas.sensitive: .changeset/**) and code (Public Surface: export BreadcrumbBar, BreadcrumbBarItem), not asked: low risk
- 2026-12-01 Stage 3: fail — code review r1: CR-001 high; CR-002..005 bugs; back to Build
- 2026-12-01 Stage 2: pass
- 2026-12-01 Stage 3: fail — code review r2: CR2-004 high; CR2-001..003, CR2-005 bugs; CR2-006 low; round 3 of 5
- 2026-12-01 Stage 2: pass
- 2026-12-01 Stage 3: pass — code review r3 PASS (no high); medium/low bugs CR3-001..004 fixed test first, verify closes them
- 2026-12-01 Stage 2: pass
- 2026-12-01 Stage 3: pass

## Deviations
- 2026-12-01 test-change registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts What: prettier reformatted lines after the red step. Why: formatting only, the project's lint requires it; no assertion changed.
- 2026-12-01 test-change registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts What: seven tests added (an ancestor without href skips the link slot; focus after a resize close goes to the parent, else into the trail; a fixed-size container; Escape after a resize close; items dropping to two while open; duplicate labels). Why: code review r1 CR-001 to CR-005; CR-001, CR-003 and CR-004 seen failing first; the CR-002, CR-005 and parent-link tests passed before the fix (not reproduced) and stay as guards.
- 2026-12-01 test-change registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts What: six tests added (the menu updates when items change while open, and when a fixed-size bar crosses 768 px; focus moves into the trail when items drop to two; the current page shows a focus ring when focus falls back to it and is never focusable by a click; slot links whose component drops attributes still fold and take focus); the link slot's test types take href as a string; the fixed container's size is a shared token-based constant. Why: code review r2 CR2-001 to CR2-006; all seen failing first except CR2-003's crossing test (not reproduced; kept as a guard).
- 2026-12-01 test-change registry/blocks/breadcrumb-bar/BreadcrumbBar.test.ts What: five tests added (focus moves into the trail when the closed, focused trigger unmounts or hides; focus is left alone when the user had left the trigger; the open menu follows in-place item changes, and crosses 768 px with equal control heights). Why: code review r3 CR3-001 to CR3-003; seen failing first except CR3-003's equal-heights test (not reproduced; kept as a guard).

## Open questions
-
