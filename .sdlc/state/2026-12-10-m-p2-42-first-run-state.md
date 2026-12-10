# 2026-12-10-m-p2-42-first-run-state
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-10-m-p2-42-first-run-state.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 14 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-10
Base: db1e688
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: db1e688 tree f61938aea675519b86b7655561fca766d5a8dc2c
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reference block: registry/blocks/form-section (structure, tests); built on registry/ui/empty-state/EmptyState.vue (rendersSomething skips empty icon/actions)
- Demo: Orders page in list-filters in app-shell with DemoStates and page-header (no header action); meta.states long, demoStates loading and error

## Tasks
1. **first-run-state block, spec, demo and tests** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007
   - Files: ``registry/blocks/first-run-state/first-run-state.md``, ``registry/blocks/first-run-state/FirstRunState.vue``, ``registry/blocks/first-run-state/index.ts``, ``registry/blocks/first-run-state/item.json``, ``registry/blocks/first-run-state/first-run-state.api.json``, ``registry/blocks/first-run-state/FirstRunState.demo.vue``, ``registry/blocks/first-run-state/FirstRunState.test.ts``, ``tests/layout-audit.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/first-run-state.md``, ``tasks/phase-2.md``, ``docs/questions.md``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-default-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-default-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-default-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-default-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-default-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-default-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-loading-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-loading-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-loading-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-loading-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-loading-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-loading-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-error-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-error-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-error-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-error-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-error-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-error-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-long-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-long-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-long-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-long-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-long-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-first-run-state-long-default-dark-1280.png``

## Public Surface
- export `FirstRunState` — AC-001

## Test lock
- `registry/blocks/first-run-state/FirstRunState.test.ts` sha256:f0ee71f0733c0c01582fbaf883028c9d837df0ba2b20d20371416d2ddb8a634a
- `tests/layout-audit.test.ts` sha256:0c802f02877b3e425fea25d9148a26ad1e7c225c1cf0ae86dadb6f9f2ae11c30

## Gate log
- 2026-12-10 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-10 Stage 2: pass
- 2026-12-10 review: ran security (areas.sensitive: .changeset/**), code (Public Surface: export FirstRunState) and UI (areas.ui: .vue), not asked: low risk
- 2026-12-10 Stage 3: fail — review r1: code FAIL CR-001 (high, help overflow) CR-002 (empty help); UI FAIL UI-1 (=CR-002), UI-2 (=CR-001), UI-3 help link focus ring, lows UI-4 UI-5; security PASS
- 2026-12-10 correction to the demo deviation: the 24 baselines still match after the fixes, so none were regenerated
- 2026-12-10 Stage 2: pass
- 2026-12-10 Stage 3: pass

## Deviations
- 2026-12-10 test-change registry/blocks/first-run-state/FirstRunState.test.ts What: review r1 tests: a help slot rendering nothing leaves no help part or actions row (CR-002, UI-1); a long unbroken word in the help line breaks to fit (CR-001, UI-2); the help line is capped at content-narrow (UI-4); the demo help link shows the system focus ring (UI-3). Why: code and UI review r1; each seen failing first.
- 2026-12-10 registry/blocks/first-run-state/FirstRunState.demo.vue, first-run-state.md What: the help link carries the system focus ring; the spec documents the cap, the focus ring and the root's data-slot. Why: UI review r1 UI-3, UI-4, UI-5. Effect: first-run-state baselines regenerated, first-run-state only.

## Open questions
-
