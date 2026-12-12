# 2026-12-12-m-p3-03-number-input
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-12-m-p3-03-number-input.md   (this feature's record for people)
Track: M   (sized up because: new item folder, two test lists, changeset, baselines; footprint: 27 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-12
Base: e84445c
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: e84445c tree 46fc6510c9dea39614c0675a5a35be5926dc4295
Current: Stage 4 – Ship

## Stages
- [ ] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Reka NumberFieldInput hard-codes aria-roledescription='Number field' (English) and the buttons' aria-label 'Increase'/'Decrease'; fallthrough attrs override them

## Tasks
1. **Number input component** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009 AC-010
   - Files: `registry/ui/number-input/number-input.md`, `registry/ui/number-input/NumberInput.vue`, `registry/ui/number-input/number-input.variants.ts`, `registry/ui/number-input/index.ts`, `registry/ui/number-input/item.json`, `registry/ui/number-input/number-input.api.json`, `registry/ui/number-input/NumberInput.demo.vue`, `registry/ui/number-input/NumberInput.test.ts`, `apps/playground-vite/visual/__screenshots__/ui-number-input-default-light-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-number-input-default-dark-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-number-input-forest-light-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-number-input-forest-dark-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-number-input-graphite-light-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-number-input-graphite-dark-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-number-input-rose-light-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-number-input-rose-dark-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-number-input-sunset-light-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-number-input-sunset-dark-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-number-input-violet-light-1024.png`, `apps/playground-vite/visual/__screenshots__/ui-number-input-violet-dark-1024.png`, `tests/docs-pages.test.ts`, `tests/registry-build.test.ts`, `.changeset/number-input.md`, `docs/questions.md`, `tasks/phase-3.md`

## Public Surface
- export `NumberInput` — AC-001
- export `numberInputVariants` — AC-005
- export `numberInputButtonVariants` — AC-003

## Test lock
- `registry/ui/number-input/NumberInput.test.ts` sha256:b70643092fcef54b303daf3299aa205a4de80edac2f010f4720477a79e92c366
- `tests/registry-build.test.ts` sha256:0ca6df6441ddda9d01bb2c61c4f38860fcfd05733c9a20f92ea8227dd240e105

## Gate log
- 2026-12-12 Stage 2: pass
- 2026-12-12 Stage 2: pass
- 2026-12-12 Stage 2: pass
- 2026-12-12 review: ran security, code, ui (changeset in sensitive areas, public exports, vue files), not asked: low risk
- 2026-12-12 Stage 2: pass
- 2026-12-12 Stage 3: pass

## Deviations
- 2026-12-12 test-change registry/ui/number-input/NumberInput.test.ts What: the currency test gives step 0.01 (step 1 snaps cents away, as the spec says); the class test expects rounded-none to replace rounded-input, which it had asserted both ways; the page-change test clears the spies after mount. Why: the tests were wrong, not the code. Effect: same strength.
- 2026-12-12 public export NumberInputVariants What: index.ts exports the NumberInputVariants type. Why: every variant component exports its variant props type with its cva helper (input, button). Effect: part of the copied item's API.
- 2026-12-12 test-change registry/ui/number-input/NumberInput.test.ts What: tests for a touch tap, a held button's repeats after the pointer leaves, typed text committed after a press on the box, a form attribute, and a parent keeping an empty value. Why: review round 1 (CR-1 to CR-5). Effect: stricter.
- 2026-12-12 extra file registry/lib/icon/sets/fluent.ts, registry/lib/icon/icon.ts, registry/lib/icon/item.json What: the icon item gains minus (fluent:subtract-20-regular) and moves to 0.4.0. Why: review UI finding, the filled minus-sm looked bold beside the regular add. Effect: one more icon name; no existing name changes.
- 2026-12-12 test-change registry/ui/number-input/NumberInput.test.ts What: typed text committed by a real Tab and a real Enter fires only native events; a step after an Enter a caller stopped still fires; the visible field joins a form named by form; the test form cancels its submit. Why: review round 2 (CR2-1, CR2-2). Effect: stricter.

## Open questions
-
