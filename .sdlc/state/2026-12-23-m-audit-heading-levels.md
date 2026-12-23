# 2026-12-23-m-audit-heading-levels
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-23-m-audit-heading-levels.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 11 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-23
Base: 033e436
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 033e436 tree 24a0fa78d0a9ef3c5cf41f94867493ed1e83b5be
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Checks live in packages/cli/src/audit/checks.ts: checkIds (28), runners (720), helpers attr/stringValue/isBound/directive/componentName (76-112), isModal and a8 (≈700)
- Heading defaults: CardTitle as h3; PageHeader h1; SignInCard 1; ActivityFeed, ChartCard, FileUploadPanel, FormSection, NotificationList, ProfileSummary 2

## Tasks
1. **A9 check** — AC-001 AC-002 AC-003 AC-004 AC-005
   - Files: `packages/cli/src/audit/checks.ts`, `packages/cli/test/audit.test.ts`
2. **Docs and changesets** — AC-006
   - Files: `docs/agent-support.md`, `docs/registry.md`, `README.md`, `apps/docs/start/building-a-screen.md`, `packages/cli/src/commands/audit.ts`, `packages/mcp/src/server.ts`, `.changeset/audit-heading-levels.md`

## Public Surface

- export `A9` — AC-001
- export `checkIds` — AC-006

## Test lock
- `packages/cli/test/audit.test.ts` sha256:ec65eb6bac27255a813d26026b4ab9cfbbfa554a3760736f83b76cc6c626dc66

## Gate log
- 2026-12-23 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-23 Stage 2: pass
- 2026-12-23 review: ran security (.changeset/**), code (public surface: A9, checkIds), not asked: low risk
- 2026-12-23 Stage 2: pass
- 2026-12-23 Stage 2: pass
- 2026-12-23 Stage 2: pass
- 2026-12-23 Stage 3: pass

## Deviations
- 2026-12-23 test-change packages/cli/test/audit.test.ts What: AC-002 adds AccordionTrigger as an h3 and CardTitle with as p, div or span as no heading; AC-005 adds Drawer, Sheet, Accordion and Collapsible content. Why: review round 1 CR1-1 to CR1-3. Effect: stricter tests; AC-002 and AC-005 widened in the change file.
- 2026-12-23 test-change packages/cli/test/audit.test.ts What: AC-003 adds a CardTitle bound to a template literal (unknown); AC-005 adds tab panels; AC-002 asserts the AccordionTrigger message asks for a heading before it. Why: review round 2 CR2-1 to CR2-3. Effect: stricter tests; AC-005 names tab panels.
- 2026-12-23 test-change packages/cli/test/audit.test.ts What: AC-003 adds a template-literal heading-level; AC-005 adds that the heading after a Tabs passes. Why: review round 3 CR3-3 (a test gap) and CR3-1 (a local correction: a tab panel renders, so the next heading follows an unknown level). Effect: tighter tests; tab panels make the next heading unknown.

## Open questions
-
