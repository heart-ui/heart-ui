# 2026-12-13-m-p3-09-file-upload
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-13-m-p3-09-file-upload.md   (this feature's record for people)
Track: M   (sized up because: new item folder, block switch, test lists, changeset, baselines; footprint: 64 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-13
Base: 6d28478
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 6d28478 tree fa8496406a4884f6e13ec95e6416d4a4ec855f93
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Accept/size rules move verbatim from registry/blocks/file-upload-panel/FileUploadPanel.vue (fits, onChange) into FileUpload; the panel forwards select/reject. Panel focus code finds rows by data-slot file-upload-panel-file and data-file-id, and falls back to the Choose files button: pass those data-slots onto FileUploadItem's root (fallthrough wins) and find the button by data-slot file-upload-trigger.
- Drag marking: count dragenter/dragleave on the zone (children fire their own), only when dataTransfer.types includes Files and not disabled; preventDefault on dragover and drop to allow the drop.

## Tasks
1. **File upload component** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-008
   - Files: ``registry/ui/file-upload/file-upload.md``, ``registry/ui/file-upload/FileUpload.vue``, ``registry/ui/file-upload/FileUploadList.vue``, ``registry/ui/file-upload/FileUploadItem.vue``, ``registry/ui/file-upload/file-upload.ts``, ``registry/ui/file-upload/index.ts``, ``registry/ui/file-upload/item.json``, ``registry/ui/file-upload/file-upload.api.json``, ``registry/ui/file-upload/FileUpload.demo.vue``, ``registry/ui/file-upload/FileUpload.test.ts``, ``tests/docs-pages.test.ts``, ``tests/registry-build.test.ts``, ``.changeset/file-upload.md``, ``tasks/phase-3.md``, ``apps/playground-vite/visual/__screenshots__/ui-file-upload-default-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-file-upload-default-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-file-upload-forest-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-file-upload-forest-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-file-upload-graphite-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-file-upload-graphite-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-file-upload-rose-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-file-upload-rose-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-file-upload-sunset-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-file-upload-sunset-dark-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-file-upload-violet-light-1024.png``, ``apps/playground-vite/visual/__screenshots__/ui-file-upload-violet-dark-1024.png``
2. **file-upload-panel on the component** — AC-007
   - Files: ``registry/blocks/file-upload-panel/FileUploadPanel.vue``, ``registry/blocks/file-upload-panel/file-upload-panel.ts``, ``registry/blocks/file-upload-panel/file-upload-panel.md``, ``registry/blocks/file-upload-panel/item.json``, ``registry/blocks/file-upload-panel/file-upload-panel.api.json``, ``registry/blocks/file-upload-panel/FileUploadPanel.test.ts``, ``docs/questions.md``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-default-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-default-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-default-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-default-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-default-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-default-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-empty-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-empty-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-empty-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-empty-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-empty-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-empty-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-error-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-error-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-error-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-error-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-error-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-error-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-loading-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-loading-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-loading-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-loading-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-loading-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-loading-default-light-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-long-default-dark-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-long-default-dark-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-long-default-dark-768.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-long-default-light-1280.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-long-default-light-375.png``, ``apps/playground-vite/visual/__screenshots__/blocks-file-upload-panel-long-default-light-768.png``

## Public Surface
- export `FileUpload` — AC-001
- export `FileUploadList` — AC-005
- export `FileUploadItem` — AC-005
- export `FileUploadRejection` — AC-002
- export `FileUploadPanelRejection` — AC-007

## Test lock
- `registry/blocks/file-upload-panel/FileUploadPanel.test.ts` sha256:aad3ff913637f89d09bd8f38a68734cb31e0fb254516eb500c651d2a2c73fe34
- `registry/ui/file-upload/FileUpload.test.ts` sha256:80b8f9d09174c83541729729bd7616b90e0f40785ccbf97a5f00f094e17cb24a
- `tests/registry-build.test.ts` sha256:f250694b55e4fd293b8997df6f3eb5b872eec508f189666b30b51f21f3f5dd70

## Gate log
- 2026-12-13 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-13 Stage 2: pass
- 2026-12-13 review: ran code, security, UI (Public Surface; .changeset/** sensitive and untrusted file input; registry/ui and blocks), not asked: low risk
- 2026-12-13 Stage 3: fail — review r1: CR-2 high (disabled drop opens the file), UI-1 high (stuck drag mark), UI-2 high (disabled/dark drag uncovered); CR-1, CR-3, CR-4, UI-3 medium fixed with them; security PASS
- 2026-12-13 Stage 2: pass
- 2026-12-13 Stage 3: pass — round 2 PASS (code, UI); fixing CR2-1 medium (a drop fires no change for the form field) and UI-4 medium (invalid edge over the drag edge)
- 2026-12-13 Stage 2: pass
- 2026-12-13 Stage 3: pass

## Deviations
- 2026-12-13 test-change registry/blocks/file-upload-panel/FileUploadPanel.test.ts What: the empty line's start is measured against the drop zone's edge, not the Choose files button. Why: the button now sits centred in the zone; the zone's edge is the panel's start, which the test checks. Effect: same behaviour checked; logged in docs/questions.md.
- 2026-12-13 test-change registry/ui/file-upload/FileUpload.test.ts What: a disabled zone now prevents the drop's default (dropEffect none) instead of ignoring the events; new tests for a form field's label, description and error, invalid, disabling mid-drag, a dropped folder, slot props, and axe for dragging in dark and for disabled and invalid zones. Why: review round 1 (CR-1, CR-2, CR-3, CR-4, UI-1, UI-2). Effect: stricter.
- 2026-12-13 dependency reka-ui@2.11.0 in registry/ui/file-upload/item.json What: FileUpload reads Reka's field context (injectFieldRootContext), as input does. Why: review round 1 CR-1, so a form field labels the button. Effect: the same pinned version 30+ items use.
- 2026-12-13 invalid What: a new FileUpload prop and slot props disabled and invalid. Why: review round 1 (CR-1, CR-4). Effect: additive.
- 2026-12-13 test-change registry/ui/file-upload/FileUpload.test.ts What: a drop fires a bubbling change (not when disabled); an invalid zone shows the dragged-over edge. Why: review round 2 (CR2-1, UI-4). Effect: stricter.
- 2026-12-13 knowledge/gotchas/registry-items.md What: a drop zone's traps. Why: Learn. Effect: docs only.
- 2026-12-13 knowledge/log.md What: one line for the drop zone gotcha. Why: Learn. Effect: docs only.
- 2026-12-13 docs/sdlc/recurring-defects.md What: one line on input paths besides the native one. Why: Learn, from CR-2 and CR2-1. Effect: docs only.

## Open questions
-
