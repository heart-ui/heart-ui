# 2026-12-24-s-upload-focus-resort
Status: done
Process: 3
Track: S   (footprint: 3 files)
Risk: low
Top model: opus
Base: 5bdb786
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 5bdb786 tree 15c10d797712808ba7a37f875a52980a8f9b8438
Current: Stage 4 – Ship

## Tasks
1. **Refocus a moved button that lost focus** — AC-001
   - Files: `registry/blocks/file-upload-panel/FileUploadPanel.vue`, `registry/blocks/file-upload-panel/FileUploadPanel.test.ts`, `docs/sdlc/todo.md`

## Public Surface
- none

## Gate log
- 2026-12-24 Stage 1: pass
- 2026-12-24 Stage 2: pass — security review PASS; S-2 test added

## Deviations
- 2026-12-24 registry/blocks/file-upload-panel/item.json, .changeset/file-upload-panel-resort-focus.md What: version 0.2.1 and a patch changeset. Why: a registry item fix ships as a patch release. Effect: none on behaviour.
- 2026-12-24 registry/blocks/file-upload-panel/file-upload-panel.api.json What: regenerated for version 0.2.1. Why: the snapshot records the item version. Effect: none on the API.

## Open questions
-
