# 2026-12-20-m-p3-16-echarts-adapter
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-20-m-p3-16-echarts-adapter.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 12 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-20
Base: ef8acd7
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: ef8acd7 tree 042fd8f14a22bf59a2d7a8377f49a5369e6d5da6
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Adapter contract: registry/ui/chart/chart.ts:37-51; the container renders adapter.component only after mount (ChartContainer.vue:148)
- Unovis adapter to mirror for look and motion: registry/ui/chart/ChartUnovis.vue (themed style, tooltipContent, duration from --h-duration-normal)
- Test harness mountDemo/render: apps/playground-vite/test/harness.ts; the package's vitest config merges the playground's vite config

## Tasks
1. **Adapter types and component** — AC-001 AC-002 AC-004 AC-005 AC-006 AC-007 AC-008
   - Files: `packages/chart-echarts/src/index.ts`, `packages/chart-echarts/src/types.ts`, `packages/chart-echarts/src/ChartECharts.ts`
2. **Package setup and browser tests** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008
   - Files: `packages/chart-echarts/package.json`, `packages/chart-echarts/vitest.config.ts`, `packages/chart-echarts/tsconfig.json`, `packages/chart-echarts/test/adapter.browser.test.ts`, `packages/chart-echarts/test/default-adapter.ts`, `pnpm-lock.yaml`
3. **Wire the tests into the gate** — AC-001
   - Files: `package.json`, `vitest.config.ts`
4. **Adapter guide** — AC-009
   - Files: `docs/chart-adapters.md`, `apps/docs/scripts/items.ts`, `tests/docs-pages.test.ts`
5. **Changeset, task status, questions** — AC-001
   - Files: `.changeset/chart-echarts.md`, `tasks/phase-3.md`, `docs/questions.md`, `docs/conventions.md`

## Public Surface
- export `echartsAdapter` — AC-001
- dependency `echarts 6.1.0` — AC-002

## Test lock
- `packages/chart-echarts/test/adapter.browser.test.ts` sha256:0a8da0fd520962065192c84106ba9e06172b41aa86dd8f56a495971cfccb10b0
- `tests/docs-pages.test.ts` sha256:ba81d6e68180ba4fc518b3366aaba67c6ec21d865528984630b839e3a87f69c4

## Gate log
- 2026-12-20 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-20 Build in progress: adapter written (packages/chart-echarts/src/ChartECharts.ts), red recorded for AC-001..AC-009; first package run: all 14 browser tests fail because nothing is drawn (no svg paths found). Next: debug that, fix the expectTypeOf(...).toExtend<ChartAdapter>() type error, write docs/chart-adapters.md and add it to guides, wire test:browser and the root unit-test exclude, changeset, task status.
- 2026-12-20 Stage 2: pass
- 2026-12-20 review: ran security (diff touches areas.sensitive: .changeset/**) and code (Public Surface not none), not asked: low risk
- 2026-12-20 Stage 3: fail — review round 1: CR1-1..CR1-5 (code), S-1 test gap (security)
- 2026-12-20 Stage 2: pass
- 2026-12-20 Stage 3: pass — review: security PASS r1, code PASS r2

## Deviations
- 2026-12-20 test-change packages/chart-echarts/test/adapter.browser.test.ts What: the type check of AC-001 is a typed assignment instead of expectTypeOf(...).toExtend, and Prettier reformatted the file. Why: toExtend can't compare two Vue Component types, and the assignment is what vue-tsc checks in typecheck. Effect: none on what the tests prove.
- 2026-12-20 test-change tests/docs-pages.test.ts What: the regex reading ChartRenderProps's fields runs to the interface's closing line. Why: the tooltip field's inline type closed the old match early, so it saw four fields. Effect: the test checks every field.
- 2026-12-20 apps/playground-vite/tsconfig.json apps/playground-vite/vitest.config.ts What: the playground's tsconfig type-checks the package's src and tests, and its vitest config runs the package's config as a second project. Why: one test:browser run, filters included, covers the package, as CI and check:item call it; passing extra arguments to a chained filter command would break check:item. Effect: pnpm test:browser runs 15 more tests; a path filter for an item matches none of them.
- 2026-12-20 ChartAdapter ChartColor ChartDatum ChartMark ChartRenderProps ChartValue ClassValue What: the package exports its copy of the adapter contract's types. Why: an adapter written against the package needs them without the registry item's path. Effect: type exports only.
- 2026-12-20 guides What: chart-adapters joins the docs site's guides list in apps/docs/scripts/items.ts. Why: that list publishes docs/<name>.md at /guide/<name>. Effect: one more guide page.
- 2026-12-20 echarts @vitest/browser-playwright playwright tsdown vitest vue What: echarts 6.1.0 is the package's dependency; vue a peer and dev dependency; vitest, @vitest/browser-playwright, playwright and tsdown dev dependencies, all at the versions the workspace already pins. Why: the task's engine, plus the tools to build and test the package. Effect: echarts is the one new third-party package.
- 2026-12-20 acceptance-tests What: the package tests' Run commands call vitest in the package folder instead of pnpm --filter's test script. Why: at the base the package has no test script, so pnpm --filter exited 0 and the red step at the base proved nothing. Effect: the same tests, run the same way.
- 2026-12-20 test-change packages/chart-echarts/test/adapter.browser.test.ts What: a review round 1 describe adds tests for CR1-1 (the caller's tooltip class wins), CR1-2 (a scoped theme switch redraws), CR1-3 (rows changed in place redraw), CR1-5 (an all-zero donut is an empty muted ring) and S-1 (markup in an index value and a donut tooltip shows as text); mount copies the rows, and the token helper takes the element to read inside. Why: review round 1's findings, each proven by a failing test before its fix (S-1 guards code already safe); the old mount shared one rows array that the in-place test mutated. Effect: 5 more tests; the earlier ones prove the same.

## Open questions
-
