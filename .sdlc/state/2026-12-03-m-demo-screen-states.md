# 2026-12-03-m-demo-screen-states
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-03-m-demo-screen-states.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 10 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-03
Base: f2255d9
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: f2255d9 tree b14a0de40644390669ffb3531702c107833d70c9
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- statesFor (apps/demo-states.ts:10) is the only place demo states are computed; demo-files.ts:56 (Node runners) and gallery-rules.ts:68 (browser) call it with item meta.
- Meta is validated by scripts/registry-schemas/meta.schema.json (additionalProperties false) and per-kind allowed/required lists in scripts/registry-build.ts:44.

## Tasks
1. **demoStates in the schema, build and statesFor** — AC-001 AC-002
   - Files: ``apps/demo-states.ts``, ``scripts/registry-schemas/meta.schema.json``, ``scripts/registry-build.ts``, ``tests/demo-states.test.ts``, ``docs/registry.md``
2. **filter-bar demo loading and error** — AC-003 AC-004
   - Files: ``registry/blocks/filter-bar/item.json``, ``registry/blocks/filter-bar/FilterBar.demo.vue``, ``registry/blocks/filter-bar/FilterBar.test.ts``, ``registry/blocks/filter-bar/filter-bar.md``, ``docs/questions.md``, ``knowledge/gotchas/test-harness.md``, ``.changeset/filter-bar-demo-states.md``, ``apps/playground-vite/visual/__screenshots__/blocks-filter-bar-loading-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-filter-bar-loading-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-filter-bar-loading-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-filter-bar-loading-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-filter-bar-loading-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-filter-bar-loading-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-filter-bar-error-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-filter-bar-error-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-filter-bar-error-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-filter-bar-error-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-filter-bar-error-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-filter-bar-error-default-dark-1280.png``

## Public Surface
- config `meta.demoStates` — AC-002

## Test lock
- `registry/blocks/filter-bar/FilterBar.test.ts` sha256:312227b32d3a03725c51ef2e26ce2151e3f3960cf83669361339e508aa56e525
- `tests/demo-states.test.ts` sha256:3a59bc769bc968f08cc75857422b840311cf1e65f2bfbdffaa7f133e4e213d24

## Gate log
- 2026-12-03 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-03 Stage 2: pass
- 2026-12-03 review: ran security (areas.sensitive: .changeset/**) and code (Public Surface: config meta.demoStates), not asked: low risk
- 2026-12-03 Stage 3: fail — code review r1: CR-001 high (recurring defect: focus hand-off); CR-005 bug; back to Build
- 2026-12-03 Stage 2: pass
- 2026-12-03 Stage 3: pass

## Deviations
- 2026-12-03 test-change registry/blocks/filter-bar/FilterBar.test.ts What: the demo data-state tests also check that pagination hides while loading and on error, and returns after Retry; prettier reformatted. Why: the first error and loading baselines showed pagination under a region with no rows (list-filters: pagination only while there are rows to page); seen failing first.
- 2026-12-03 apps/playground-vite/visual/__screenshots__/blocks-filter-bar-default-* and blocks-filter-bar-long-* What: the 12 default and long baselines change. Why: the demo's state switch now offers four states, so its row of buttons differs. Effect: 12 changed baselines join the 12 new ones for approval; knowledge/log.md records the gotcha update.
- 2026-12-03 apps/playground-vite/visual/__screenshots__/blocks-filter-bar-default-default-dark-1280.png What: baseline regenerated. Why: the demo's state switch now offers four states. Effect: a changed baseline for approval at merge.
- 2026-12-03 apps/playground-vite/visual/__screenshots__/blocks-filter-bar-default-default-dark-375.png What: baseline regenerated. Why: the demo's state switch now offers four states. Effect: a changed baseline for approval at merge.
- 2026-12-03 apps/playground-vite/visual/__screenshots__/blocks-filter-bar-default-default-dark-768.png What: baseline regenerated. Why: the demo's state switch now offers four states. Effect: a changed baseline for approval at merge.
- 2026-12-03 apps/playground-vite/visual/__screenshots__/blocks-filter-bar-default-default-light-1280.png What: baseline regenerated. Why: the demo's state switch now offers four states. Effect: a changed baseline for approval at merge.
- 2026-12-03 apps/playground-vite/visual/__screenshots__/blocks-filter-bar-default-default-light-375.png What: baseline regenerated. Why: the demo's state switch now offers four states. Effect: a changed baseline for approval at merge.
- 2026-12-03 apps/playground-vite/visual/__screenshots__/blocks-filter-bar-default-default-light-768.png What: baseline regenerated. Why: the demo's state switch now offers four states. Effect: a changed baseline for approval at merge.
- 2026-12-03 apps/playground-vite/visual/__screenshots__/blocks-filter-bar-long-default-dark-1280.png What: baseline regenerated. Why: the demo's state switch now offers four states. Effect: a changed baseline for approval at merge.
- 2026-12-03 apps/playground-vite/visual/__screenshots__/blocks-filter-bar-long-default-dark-375.png What: baseline regenerated. Why: the demo's state switch now offers four states. Effect: a changed baseline for approval at merge.
- 2026-12-03 apps/playground-vite/visual/__screenshots__/blocks-filter-bar-long-default-dark-768.png What: baseline regenerated. Why: the demo's state switch now offers four states. Effect: a changed baseline for approval at merge.
- 2026-12-03 apps/playground-vite/visual/__screenshots__/blocks-filter-bar-long-default-light-1280.png What: baseline regenerated. Why: the demo's state switch now offers four states. Effect: a changed baseline for approval at merge.
- 2026-12-03 apps/playground-vite/visual/__screenshots__/blocks-filter-bar-long-default-light-375.png What: baseline regenerated. Why: the demo's state switch now offers four states. Effect: a changed baseline for approval at merge.
- 2026-12-03 apps/playground-vite/visual/__screenshots__/blocks-filter-bar-long-default-light-768.png What: baseline regenerated. Why: the demo's state switch now offers four states. Effect: a changed baseline for approval at merge.
- 2026-12-03 statesFor What: its meta parameter also takes demoStates. Why: AC-001; it is the one place demo states are computed (internal to apps/, not a published API). Effect: the gallery, browser tests, visual and SSR runners all see demoStates.
- 2026-12-03 knowledge/log.md What: one line for the gotcha update. Why: the knowledge log records each knowledge change. Effect: docs only.
- 2026-12-03 test-change tests/demo-states.test.ts What: a test that a layout's demoStates is ignored. Why: code review r1 CR-005; seen failing first.
- 2026-12-03 test-change registry/blocks/filter-bar/FilterBar.test.ts What: a test that Retry, chosen by keyboard, hands focus to the search field. Why: code review r1 CR-001; seen failing first.
- 2026-12-03 registry/blocks/_fixtures/DemoStates.vue What: comment or meta type names demoStates beside states. Why: code review r1 CR-002 (stale wording). Effect: comments and types only.
- 2026-12-03 registry/blocks/_fixtures/demo-state.ts What: comment or meta type names demoStates beside states. Why: code review r1 CR-002 (stale wording). Effect: comments and types only.
- 2026-12-03 apps/gallery-rules.ts What: comment or meta type names demoStates beside states. Why: code review r1 CR-002 (stale wording). Effect: comments and types only.
- 2026-12-03 apps/demo-files.ts What: comment or meta type names demoStates beside states. Why: code review r1 CR-002 (stale wording). Effect: comments and types only.

## Open questions
-
