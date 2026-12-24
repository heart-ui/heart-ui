# 2026-12-24-s-audit-screen-roots
Status: done
Process: 3
Track: S   (footprint: 5 files)
Risk: low
Top model: opus
Base: d12fbfc
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: d12fbfc tree 601980c3827193d6944e6a0322b56901f9f3b0ea
Current: Stage 4 – Ship

## Tasks
1. **Screens by name** — AC-001
   - Files: `packages/cli/src/commands/audit.ts`, `packages/cli/test/audit-parts.test.ts`, `docs/registry.md`, `docs/sdlc/todo.md`, `.changeset/audit-screen-roots.md`

## Public Surface
- none

## Gate log
- 2026-12-24 Stage 1: pass
- 2026-12-24 Stage 2: pass — security PASS

## Deviations
- 2026-12-24 test-change packages/cli/test/audit-parts.test.ts What: the cycle test's files are Panel.vue and Chart.vue instead of App.vue and Chart.vue. Why: App.vue is now always a screen, so a file it imports is its part; the test is about files that only import each other, which still holds for any other names. Effect: same rule tested; App.vue's case is in the new test.

## Open questions
-
