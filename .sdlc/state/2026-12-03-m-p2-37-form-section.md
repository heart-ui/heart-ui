# 2026-12-03-m-p2-37-form-section
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-03-m-p2-37-form-section.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 14 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-03
Base: 26bd9ad
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 26bd9ad tree a0c0487dfeabea65f0a92def909dcd61ca9f8b40
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reference block: registry/blocks/chart-card/ChartCard.vue (Card header with title/description, headingLevel, useId title id)
- Demo: settings layout in app-shell with DemoStates and page-header; meta.states long, demoStates loading and error (like filter-bar); port registry/layouts/settings/Settings.demo.vue's cards onto FormSection

## Tasks
1. **form-section block, spec, demo and tests** — AC-001 AC-002 AC-003 AC-004 AC-005
   - Files: ``registry/blocks/form-section/form-section.md``, ``registry/blocks/form-section/FormSection.vue``, ``registry/blocks/form-section/index.ts``, ``registry/blocks/form-section/item.json``, ``registry/blocks/form-section/form-section.api.json``, ``registry/blocks/form-section/FormSection.demo.vue``, ``registry/blocks/form-section/FormSection.test.ts``, ``tests/layout-audit.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/form-section.md``, ``tasks/phase-2.md``, ``docs/questions.md``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-default-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-default-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-default-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-default-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-default-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-default-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-loading-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-loading-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-loading-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-loading-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-loading-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-loading-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-error-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-error-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-error-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-error-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-error-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-error-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-long-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-long-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-long-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-long-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-long-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-form-section-long-default-dark-1280.png``

## Public Surface
- export `FormSection` — AC-001

## Test lock
- `registry/blocks/form-section/FormSection.test.ts` sha256:34560a6b49df590d0214d2a1fd934988fbb02e1eabad38ff694959bc196eae4b
- `tests/layout-audit.test.ts` sha256:01da3b9349c98c9f716e251bb5dc3c5750637eedacd4f719c5f529ffb66cb585

## Gate log
- 2026-12-03 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-03 Stage 2: pass
- 2026-12-03 review: ran security (areas.sensitive: .changeset/**), code (Public Surface: export FormSection) and UI (areas.ui: .vue), not asked: low risk
- 2026-12-03 Stage 3: fail — review r1: code FAIL on CR-001..CR-005 (demo status and errors across states, aria merge, empty content band); UI FAIL on UI-1 (=CR-001), lows UI-3 (with CR-003), UI-4, UI-5 (=CR-005), UI-2 ticket; security PASS, dependency audit PASS
- 2026-12-03 Stage 2: pass
- 2026-12-03 Stage 3: pass

## Deviations
- 2026-12-03 test-change registry/blocks/form-section/FormSection.test.ts What: the 375 px no-sideways-scroll test expects the alert, not a section, in the error demo state. Why: the spec and demo show the record's error alert in place of the sections; the test assumed a section in every state.
- 2026-12-03 test-change registry/blocks/form-section/FormSection.test.ts What: Prettier formatting only. Why: pnpm lint's format check.
- 2026-12-03 test-change registry/blocks/form-section/FormSection.test.ts What: review r1 tests: a caller's aria-labelledby and aria-describedby join the section's ids (CR-004); no fields part without a default slot (CR-005, UI-5); the demo clears its saved message and errors when the demo state changes (CR-001, UI-1, CR-002). Why: code review r1 and UI review r1; each seen failing first.
- 2026-12-03 registry/blocks/form-section/FormSection.demo.vue What: the workspace Form is keyed by state and unnamed (no aria-label or class contents); the long descriptions end in a period. Why: code review r1 CR-002, CR-003; UI review r1 UI-3, UI-4. Effect: form-section baselines regenerated, form-section only.

## Open questions
-
