# 2026-11-30-m-p2-26-detail-page
Status: done
Process: 3
Change: docs/sdlc/changes/2026-11-30-m-p2-26-detail-page.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 42 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-11-30
Base: 4fe42bc
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 4fe42bc tree 17308a854211848b8ae8f143930fcd00d751ff94
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Copy dashboard's anatomy (registry/layouts/dashboard): summary takes stats' place; layouts screenshot in the default theme only, so 30 baselines (5 states).

## Tasks
1. **Detail-page layout, demo, baselines and docs** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006
   - Files: ``registry/layouts/detail-page/detail-page.md``, ``registry/layouts/detail-page/DetailPage.vue``, ``registry/layouts/detail-page/index.ts``, ``registry/layouts/detail-page/item.json``, ``registry/layouts/detail-page/detail-page.api.json``, ``registry/layouts/detail-page/DetailPage.demo.vue``, ``registry/layouts/detail-page/DetailPage.test.ts``, ``tests/registry-build.test.ts``, ``tests/layout-audit.test.ts``, ``.changeset/detail-page.md``, ``docs/questions.md``, ``tasks/phase-2.md``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-default-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-default-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-default-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-default-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-default-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-default-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-empty-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-empty-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-empty-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-empty-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-empty-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-empty-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-error-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-error-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-error-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-error-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-error-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-error-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-loading-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-loading-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-loading-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-loading-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-loading-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-loading-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-long-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-long-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-long-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-long-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-long-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/layouts-detail-page-long-default-dark-1280.png``

## Public Surface
- export `DetailPage` — AC-001

## Test lock
- `registry/layouts/detail-page/DetailPage.test.ts` sha256:a2afc70c09ffe78ddcba042c0d7092b921b029bcc9cd6385661dc2188cbfb0c9
- `tests/layout-audit.test.ts` sha256:03b3ee7234c4cabaa8caaa58d19088d5f5f37c87c2c83efbef41bb328c38ad09
- `tests/registry-build.test.ts` sha256:d335cb3eed9f95f85f7c1dab4082527812d9bf89008ddebeab892dc84b31251e

## Gate log
- 2026-11-30 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-11-30 Stage 2: pass
- 2026-11-30 review: ran code, security (Public Surface export DetailPage; .changeset/** in areas.sensitive), not asked: low risk
- 2026-11-30 Stage 3: fail — review r1: C1-C5 low demo bugs
- 2026-11-30 Stage 2: pass
- 2026-11-30 Stage 3: pass — review r2: no highs; medium/low demo bugs fixed in Build, closed by verify
- 2026-11-30 Stage 2: pass
- 2026-11-30 Stage 3: pass

## Deviations
- 2026-11-30 registry/layouts/detail-page/DetailPage.demo.vue, baselines What: the demo shows Grace Hopper (team plan) with sign-ups left out of her activity, the breadcrumb moves into the header and names the record, the error state drops the order count, skeleton pairs lose their gap, break-words becomes wrap-break-word. Why: review r1 C1-C5. Effect: no AC changed; 30 baselines regenerated. Demo-only fixes: the baselines and audit cover them, no new test.
- 2026-11-30 registry/layouts/detail-page/DetailPage.demo.vue, baselines What: one upgrade event in the feed, an empty-state record that just signed up (free, trial), every total in euros, skeleton text bars half a line tall centred in a line box, and the error state keeps the Orders field reading Couldn't load. Why: review r2 R2-1 to R2-5. Effect: no AC changed; 30 baselines regenerated.

## Open questions
-
