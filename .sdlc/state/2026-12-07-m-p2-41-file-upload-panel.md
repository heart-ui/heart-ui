# 2026-12-07-m-p2-41-file-upload-panel
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-07-m-p2-41-file-upload-panel.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 13 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-07
Base: 9a8b4f0
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 9a8b4f0 tree 98f42a4842419cad5c15d39731f41f17c5fae2aa
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
-

## Tasks
1. **Spec** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006
   - Files: ``registry/blocks/file-upload-panel/file-upload-panel.md``
2. **Block, types, index, item.json, API snapshot** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006
   - Files: ``registry/blocks/file-upload-panel/FileUploadPanel.vue``, ``registry/blocks/file-upload-panel/file-upload-panel.ts``, ``registry/blocks/file-upload-panel/index.ts``, ``registry/blocks/file-upload-panel/item.json``, ``registry/blocks/file-upload-panel/file-upload-panel.api.json``
3. **Demo and tests** — AC-007 AC-008 AC-009
   - Files: ``registry/blocks/file-upload-panel/FileUploadPanel.demo.vue``, ``registry/blocks/file-upload-panel/FileUploadPanel.test.ts``
4. **Item lists, baselines, changeset, task status, questions** — AC-010
   - Files: ``tests/layout-audit.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/file-upload-panel.md``, ``tasks/phase-2.md``, ``docs/questions.md``

## Public Surface
- export `FileUploadPanel` — AC-001
- export `FileUploadPanelFile` — AC-003
- export `FileUploadPanelRejection` — AC-002

## Test lock
- `registry/blocks/file-upload-panel/FileUploadPanel.test.ts` sha256:0e42e4a29ef77e6ff36e7e1f309d9c3a0368296eda6c8a44bcf93e6f7ff60d9b
- `tests/layout-audit.test.ts` sha256:e2e224982590c6f0ad94d8fccb13d80b06285c490f3b8e6411aefa01dd221158

## Gate log
- 2026-12-07 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-07 Stage 2: pass
- 2026-12-07 review: ran security, code and UI (.changeset in areas.sensitive; Public Surface exports FileUploadPanel; .vue in areas.ui), not asked: low risk
- 2026-12-07 Stage 3: fail — review r1: code CR-1 to CR-3 (FAIL), UI M-1 to M-3 (FAIL); security PASS
- 2026-12-07 Stage 2: pass
- 2026-12-07 Stage 3: fail — review r2: code CR2-1 (FAIL), UI M-1 (FAIL); the user chose a third round
- 2026-12-07 Stage 2: pass
- 2026-12-07 Stage 3: pass

## Deviations
- 2026-12-07 apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-default-default-dark-1280.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-default-default-dark-375.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-default-default-dark-768.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-default-default-light-1280.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-default-default-light-375.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-default-default-light-768.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-empty-default-dark-1280.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-empty-default-dark-375.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-empty-default-dark-768.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-empty-default-light-1280.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-empty-default-light-375.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-empty-default-light-768.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-error-default-dark-1280.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-error-default-dark-375.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-error-default-dark-768.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-error-default-light-1280.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-error-default-light-375.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-error-default-light-768.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-loading-default-dark-1280.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-loading-default-dark-375.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-loading-default-dark-768.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-loading-default-light-1280.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-loading-default-light-375.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-loading-default-light-768.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-long-default-dark-1280.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-long-default-dark-375.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-long-default-dark-768.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-long-default-light-1280.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-long-default-light-375.png apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-long-default-light-768.png  What: the 30 new baselines of the demo's default, empty, loading, error and long states, light and dark, at 375, 768 and 1280 px. Why: Recipe B step 4. Effect: they need human approval in the PR.
- 2026-12-07 test-change registry/blocks/file-upload-panel/FileUploadPanel.test.ts What: Prettier rewrapped lines after the first red run, so red was recorded again at the base. Why: the format check. Effect: no assertion changed.
- 2026-12-07 registry/blocks/file-upload-panel/FileUploadPanel.vue What: the block's code was written before the plain red step, which first ran only as red --at the base. Why: red --at is the re-red for a changed locked test, not the first red. Effect: the code was held aside while red was recorded with the tests as they are; every test failed without it.
- 2026-12-07 test-change registry/blocks/file-upload-panel/FileUploadPanel.test.ts What: review r1 tests: a caller's aria ids joined and Try again before remove (CR-3); the input cleared after a choice (CR-4); ignored accept tokens and */* (CR-6) and a maxSize that isn't a number (SEC-2); icon identity for done and failed files (CR-7); the progress track's colour (UI M-1) and the failed message under the buttons at 375 px (UI M-2); uploads ending close together, in one update, the same words twice, removal and unmount (CR-1, CR-2, CR-3); the empty line at the panel's start replaces the empty-state test (UI M-3); touch targets in every demo state (CR-8). Why: code, security and UI review round 1; each new test seen failing first except CR-3's join and order, CR-4, CR-7 and CR-8, which pass and stay as coverage; red recorded again at the base. Effect: no assertion weakened; the empty test checks the new line.
- 2026-12-07 registry/blocks/file-upload-panel/FileUploadPanel.vue What: uploads that end before the status is said are said together, one line each; accept ignores invalid tokens and takes */*; a maxSize that isn't a number rejects; the empty state is a muted line; the bar and error run the row's width; the track uses border-control; status icons size-3.5. Why: review r1 CR-1, CR-2, CR-6, SEC-2, UI M-1, M-2, M-3, L-2. Effect: empty-state is no longer a dependency; baselines regenerated.
- 2026-12-07 registry/blocks/file-upload-panel/FileUploadPanel.demo.vue registry/blocks/file-upload-panel/file-upload-panel.md registry/blocks/file-upload-panel/item.json docs/questions.md What: the demo's failure message is shorter; the spec and item.json say accept and maxSize are browser checks the server repeats, describe the token rules, the empty line, the full-width bar and message, and the unconfirmed remove; questions.md records inline row actions and no confirm. Why: review r1 UI L-3, SEC-1, CR-5, CR-6, CR-9. Effect: none on the API.
- 2026-12-07 test-change registry/blocks/file-upload-panel/FileUploadPanel.test.ts What: review r2 tests: focus after a remove and a retry the page makes in place (CR2-1); a typeless file rejected against type tokens (CR2-2); the unmount test checks the waiting frame is cancelled (CR2-3); other wildcards and parameterised types ignored (CR2-4); the bar runs the row's width (CR2-5); the track test now expects muted-hover (UI r2 M-1). Why: code and UI review round 2; CR2-1, CR2-4 and the track test seen failing first; CR2-2, CR2-3 and CR2-5 pass and stay as coverage. Effect: no assertion weakened; the track test names the new colour.
- 2026-12-07 registry/blocks/file-upload-panel/FileUploadPanel.vue registry/blocks/file-upload-panel/file-upload-panel.md registry/blocks/file-upload-panel/file-upload-panel.api.json .changeset/file-upload-panel.md What: the focus hand-off is keyed to the files' ids and statuses by a pre and a post watcher instead of the panel's update hooks; accept counts only extensions, audio, video and image wildcards, */* and types without parameters; the track is muted-hover; the prop docs, spec and changeset say accept and maxSize are browser checks; spec bullets split and reworded. Why: review r2 CR2-1, CR2-4, UI M-1, FP-1, FP-2. Effect: baselines regenerated; API docs text changed.
- 2026-12-07 docs/sdlc/todo.md docs/sdlc/recurring-defects.md knowledge/gotchas/registry-items.md knowledge/gotchas/sdlc-workflow.md registry/blocks/file-upload-panel/file-upload-panel.md What: the CR3-1 todo; Learn's recurring defects and gotchas; the spec's Built from paragraph re-wrapped (FP3-1). Why: review round 3 and Learn. Effect: docs only.

## Open questions
-
