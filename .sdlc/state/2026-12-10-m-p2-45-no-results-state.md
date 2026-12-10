# 2026-12-10-m-p2-45-no-results-state
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-10-m-p2-45-no-results-state.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 14 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-10
Base: df25054
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: df25054 tree bf2bd0de36a074054d65d820981b555ac11d7061
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reference blocks: registry/blocks/first-run-state (built on empty-state, data-slot on the EmptyState root) and registry/blocks/error-state (focus hand-off to copy, demo shape)
- Status filled after a painted frame: registry/blocks/stats-row/StatsRow.vue (mounted flag, requestAnimationFrame then setTimeout); the block root needs relative for the sr-only status
- Demo: Customers in list-filters with FilterBar (v-model:search, v-model:values) from registry/blocks/filter-bar/FilterBar.demo.vue; customers fixture from ../_fixtures; search preset to a name matching nothing

## Tasks
1. **no-results-state block, spec, demo and tests** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008
   - Files: ``registry/blocks/no-results-state/no-results-state.md``, ``registry/blocks/no-results-state/NoResultsState.vue``, ``registry/blocks/no-results-state/index.ts``, ``registry/blocks/no-results-state/item.json``, ``registry/blocks/no-results-state/no-results-state.api.json``, ``registry/blocks/no-results-state/NoResultsState.demo.vue``, ``registry/blocks/no-results-state/NoResultsState.test.ts``, ``tests/layout-audit.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/no-results-state.md``, ``tasks/phase-2.md``, ``docs/questions.md``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-default-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-default-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-default-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-default-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-default-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-default-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-empty-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-empty-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-empty-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-empty-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-empty-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-empty-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-loading-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-loading-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-loading-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-loading-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-loading-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-loading-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-error-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-error-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-error-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-error-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-error-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-error-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-long-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-long-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-long-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-long-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-long-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-no-results-state-long-default-dark-1280.png``

## Public Surface
- export `NoResultsState` — AC-001

## Test lock
- `registry/blocks/no-results-state/NoResultsState.test.ts` sha256:21bd96cb524ef374bedc3b8ac09bd2963ebb761d31416c00dbe59e8ae5b577ef
- `tests/layout-audit.test.ts` sha256:d5157429f63c4ccd311af8914f2e682d023d8396785021a4c07eb69ab0c52fe4

## Gate log
- 2026-12-10 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-10 Stage 2: pass
- 2026-12-10 review: ran security (areas.sensitive: .changeset/**), code (Public Surface: export NoResultsState) and UI (areas.ui: .vue), not asked: low risk
- 2026-12-10 Stage 3: pass — review r1: security PASS, code PASS (no findings), UI PASS with UI-M1 (clear button not described by the title) and lows; fixing UI-M1 test first and UI-L1 copy
- 2026-12-10 Stage 2: pass
- 2026-12-10 Stage 3: pass

## Deviations
- 2026-12-10 test-change registry/blocks/no-results-state/NoResultsState.test.ts What: a test that the clear button is described by the title from the first render. Why: UI review r1 UI-M1; seen failing first.
- 2026-12-10 registry/blocks/no-results-state/NoResultsState.vue, no-results-state.md, no-results-state.api.json What: the button is aria-describedby a hidden copy of the title (empty-state's title takes no id); the spec and prop doc write the term in curly quotes as the demo does. Why: UI review r1 UI-M1, UI-L1. Effect: no-results-state only; baselines unchanged (hidden element), checked by the visual run.

## Open questions
-
