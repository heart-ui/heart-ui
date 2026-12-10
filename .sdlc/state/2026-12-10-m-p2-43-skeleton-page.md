# 2026-12-10-m-p2-43-skeleton-page
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-10-m-p2-43-skeleton-page.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 14 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-10
Base: 24c727c
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 24c727c tree 304b888fc9d00c39ba3f76b39e0be8bd0d60f91d
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reference block: registry/blocks/first-run-state (structure, tests); layouts' grid classes: registry/layouts/dashboard/Dashboard.vue, detail-page, form-page (max-w-content-narrow), list-filters
- Demo: Orders page in list-filters in app-shell with DemoStates; default = loaded table, loading = SkeletonPage with a variant group, error = alert + Retry; meta.states loading, demoStates error
- Token CSS vars in tests: var(--h-<name>) (section-gap, control-md, content-narrow)

## Tasks
1. **skeleton-page block, spec, demo and tests** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007
   - Files: ``registry/blocks/skeleton-page/skeleton-page.md``, ``registry/blocks/skeleton-page/SkeletonPage.vue``, ``registry/blocks/skeleton-page/index.ts``, ``registry/blocks/skeleton-page/item.json``, ``registry/blocks/skeleton-page/skeleton-page.api.json``, ``registry/blocks/skeleton-page/SkeletonPage.demo.vue``, ``registry/blocks/skeleton-page/SkeletonPage.test.ts``, ``tests/layout-audit.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/skeleton-page.md``, ``tasks/phase-2.md``, ``docs/questions.md``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-default-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-default-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-default-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-default-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-default-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-default-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-loading-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-loading-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-loading-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-loading-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-loading-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-loading-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-error-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-error-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-error-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-error-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-error-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-error-default-dark-1280.png``

## Public Surface
- export `SkeletonPage` — AC-001

## Test lock
- `registry/blocks/skeleton-page/SkeletonPage.test.ts` sha256:e5259e2ffc36b462a9a4edf653b7d5a136f18dd118823acf2921db2a49e646f2
- `tests/layout-audit.test.ts` sha256:d745858bde571432751ece6d1849886402978a8dc08431a544ac59523e574f2c

## Gate log
- 2026-12-10 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-10 Stage 2: pass
- 2026-12-10 review: ran security (areas.sensitive: .changeset/**), code (Public Surface: export SkeletonPage) and UI (areas.ui: .vue), not asked: low risk
- 2026-12-10 Stage 3: fail — review r1: code FAIL CR-001 (high, detail shape), CR-003 (high, form cap), CR-002 CR-004 (medium bugs, dashboard heights); UI PASS with UI-M1 table rows, UI-M2 (=CR-001), UI-M3 (=CR-003), lows; security PASS
- 2026-12-10 Stage 2: pass
- 2026-12-10 Stage 3: pass — review r2 PASS; fixing CR2-001 (unconfirmed, test first), CR2-002, CR2-003, CR2-005 in passing; CR2-004 ticket
- 2026-12-10 Stage 2: pass
- 2026-12-10 Stage 3: pass

## Deviations
- 2026-12-10 test-change registry/blocks/skeleton-page/SkeletonPage.test.ts What: the demo-state loops (375 px overflow, axe light, dark and 375 px) include the new empty state. Why: heart-ui audit A5 requires the demo's data region to render an empty state.
- 2026-12-10 registry/blocks/skeleton-page/SkeletonPage.demo.vue, item.json, apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-empty-default-{light,dark}-{375,768,1280}.png What: the demo shows a first-run-state when the workspace has no customers, and meta.demoStates is empty and error (the change file's Decisions said error only). Why: heart-ui audit A5 (every data region renders four states). Effect: six more baselines, skeleton-page only.
- 2026-12-10 apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-empty-default-light-375.png apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-empty-default-light-768.png apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-empty-default-light-1280.png apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-empty-default-dark-375.png apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-empty-default-dark-768.png apps/playground-vite/visual/__screenshots__/blocks-skeleton-page-empty-default-dark-1280.png What: baselines of the demo's new empty state. Why: heart-ui audit A5 needs the empty state, and the visual runner shows every demo state. Effect: skeleton-page baselines only.
- 2026-12-10 test-change registry/blocks/skeleton-page/SkeletonPage.test.ts What: Prettier formatting only. Why: pnpm lint runs prettier --check.
- 2026-12-10 test-change registry/blocks/skeleton-page/SkeletonPage.test.ts What: AC-002's tests measure the shapes against what they stand in for: table rows as tall as a real table row and stacked, detail's fields in one summary card (one per row at 375 px), dashboard stat cards as tall as stats-row's, main holding table rows, the whole form block capped at content-narrow with the action section-gap below the fields. Why: code review r1 CR-001 to CR-004 and UI review r1 UI-M1 to UI-M3; each seen failing first.
- 2026-12-10 docs/sdlc/changes/2026-12-10-m-p2-43-skeleton-page.md, registry/blocks/skeleton-page/SkeletonPage.vue, skeleton-page.md, SkeletonPage.demo.vue What: AC-002 reworded to the layouts' real shapes; the shapes, spec lines and demo changed to match (variant switcher moved below the skeleton, UI-L1; the Decisions' demo named a Customers page, UI-L4). Why: review r1 CR-001 to CR-004, UI-M1 to UI-M3. Effect: the skeleton-page loading baselines regenerated, skeleton-page only.
- 2026-12-10 test-change registry/blocks/skeleton-page/SkeletonPage.test.ts What: the dashboard stat-card test compares with a loaded stats-row card instead of stats-row's loading skeleton. Why: code review r2 CR2-001 (confirmed: 4 px short); seen failing first.
- 2026-12-10 registry/blocks/skeleton-page/SkeletonPage.vue, skeleton-page.md What: stat card change line as tall as a Badge and value line leading-snug (CR2-001), card-title bars leading-snug (CR2-003), aside entries two text-sm lines (CR2-002), spec 1280 px line (CR2-005). Why: code review r2. Effect: skeleton-page loading baselines unchanged (list variant only), checked by the visual run.

## Open questions
-
