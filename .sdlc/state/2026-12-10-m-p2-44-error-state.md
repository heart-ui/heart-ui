# 2026-12-10-m-p2-44-error-state
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-10-m-p2-44-error-state.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 14 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-10
Base: d445fad
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: d445fad tree 32b1784e5f6d042efe608947d69db04b04d42bb2
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reference block: registry/blocks/first-run-state (structure, tests, demo in list-filters in app-shell with DemoStates)
- Focus hand-off precedent: registry/blocks/activity-feed/ActivityFeed.vue (activeIn via getRootNode, heading focusable only until blur)
- Demo loading: a real Table with Skeleton cells; ListFilters :loading sets aria-busy on [data-slot=list-filters-data], the parent the block hands focus to

## Tasks
1. **error-state block, spec, demo and tests** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007
   - Files: ``registry/blocks/error-state/error-state.md``, ``registry/blocks/error-state/ErrorState.vue``, ``registry/blocks/error-state/index.ts``, ``registry/blocks/error-state/item.json``, ``registry/blocks/error-state/error-state.api.json``, ``registry/blocks/error-state/ErrorState.demo.vue``, ``registry/blocks/error-state/ErrorState.test.ts``, ``tests/layout-audit.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/error-state.md``, ``tasks/phase-2.md``, ``docs/questions.md``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-default-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-default-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-default-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-default-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-default-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-default-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-empty-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-empty-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-empty-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-empty-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-empty-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-empty-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-loading-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-loading-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-loading-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-loading-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-loading-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-loading-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-long-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-long-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-long-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-long-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-long-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-error-state-long-default-dark-1280.png``

## Public Surface
- export `ErrorState` — AC-001

## Test lock
- `registry/blocks/error-state/ErrorState.test.ts` sha256:5c8621074636518713e920d3a400f46ad47aae74995faa83002b00541979c7ee
- `tests/layout-audit.test.ts` sha256:f9ddb0b8beb249b25fee24272bcb5b53c91582b754e6034c0c45658f7771d9d2

## Gate log
- 2026-12-10 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-10 Stage 2: pass
- 2026-12-10 review: ran security (areas.sensitive: .changeset/**), code (Public Surface: export ErrorState) and UI (areas.ui: .vue), not asked: low risk
- 2026-12-10 Stage 3: fail — review r1: code CR-001 CR-003 CR-004 (high, focus hand-off: window switch, leave transition, shadow root), CR-002 (medium bug, tabindex left when focus can't land); UI PASS with UI-M1 (demo loading status), UI-M2 (retry not tied to what failed), lows; security PASS
- 2026-12-10 Stage 2: pass
- 2026-12-10 Stage 3: pass — review r2 PASS; fixing CR-005 (medium bug) test first, CR-006 test, CR-008 doc comment in passing; CR-007 ticket
- 2026-12-10 verify after r2 fixes failed once on tests/toolchain.test.ts lint (ENOENT on a VitePress config.ts.timestamp temp file, a race with the docs build); rerun passed unchanged
- 2026-12-10 Stage 2: pass
- 2026-12-10 Stage 3: pass

## Deviations
- 2026-12-10 test-change registry/blocks/error-state/ErrorState.test.ts What: Prettier formatting only. Why: pnpm lint runs prettier --check.
- 2026-12-10 test-change registry/blocks/error-state/ErrorState.test.ts What: tests for the button described by the title (UI-M1 UI-M2 r1), the demo's loading status, and the focus hand-off through a window switch, a parent focus can't land in, a leave transition, and a page moving focus out of a shadow root during the leave. Why: code review r1 CR-001 to CR-004 and UI review r1 UI-M1, UI-M2; each seen failing first except the shadow-root case, which passes on the r1 code (it records focus before unmount) and guards the deferred hand-off.
- 2026-12-10 registry/blocks/error-state/ErrorState.vue, ErrorState.demo.vue, error-state.md What: the hand-off waits for the block to leave the page, checks the document's focus too, clears its tabindex when focus can't land, and survives a window switch through focusout; the button is aria-describedby the title; the demo gains a Loading orders status outside the busy region; spec lines for each. Why: code review r1 CR-001 to CR-004, UI review r1 UI-M1, UI-M2, UI-L2. Effect: error-state only; baselines checked by the visual run.
- 2026-12-10 test-change registry/blocks/error-state/ErrorState.test.ts What: tests that focus blurred to the page during a leave transition stays there (CR-005, seen failing first), and that the region stops being focusable once focus moves to the page (CR-006, coverage). Why: code review r2.
- 2026-12-10 registry/blocks/error-state/ErrorState.vue, error-state.api.json What: the deferred hand-off is cancelled when focus leaves the block to the page during its leave (not on a window switch); retryLabel has a doc comment, snapshot regenerated. Why: code review r2 CR-005, CR-008. Effect: error-state only.

## Open questions
-
