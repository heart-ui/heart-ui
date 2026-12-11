# 2026-12-11-m-p2-50-project-rule-files
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-11-m-p2-50-project-rule-files.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 11 files)
Risk: low   (init writes fetched Markdown as new files and only appends to AGENTS.md and CLAUDE.md; no credentials, no execution)
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-11
Base: c097b96
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: c097b96 tree 58667b3b0a394c94cd73b0c02ec45237b7eb3f21
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Pattern: packages/cli/src/commands/init.ts agentFiles (creates/edits, refuseOutside, writeSteps); packages/cli/src/registry.ts getJson and fetchIndex (folder beside r/); packages/cli/test/init.test.ts AC-008 tests and helpers/project.ts registryFetch; tests/cli-e2e.test.ts setUp

## Tasks
1. **rule files** — AC-001 AC-002 AC-003 AC-004
   - Files: `packages/cli/src/agents.ts`, `packages/cli/src/commands/init.ts`, `packages/cli/src/registry.ts`, `packages/cli/test/init.test.ts`, `packages/cli/test/helpers/project.ts`, `tests/cli-e2e.test.ts`, `docs/agent-support.md`, `docs/questions.md`, `tasks/phase-2.md`, `.changeset/init-agent-context.md`

## Public Surface
- export `fetchText` — AC-003

## Test lock
- `packages/cli/test/init.test.ts` sha256:b37a872ee2c9e23a4e64bdf4bb6a8708a5e65c41a8a4d462829cfa26b423e76c
- `tests/cli-e2e.test.ts` sha256:a6d7a8bd048430033ef26ba4e8b16357357109ce7731885dc6072dc8ce324fb3

## Gate log
- 2026-12-11 Stage 1: pass
- 2026-12-11 Stage 2: pass
- 2026-12-11 Stage 3: fail — review r1: CR-001 (high: linked skills folders fail init), CR-002 (skill writes through outward links), CR-003 (query/dir templates now fail init); security FAIL S-2 (=CR-001), S-1 (=CR-002), S-3 (=CR-003), S-4 low
- 2026-12-11 Stage 2: pass
- 2026-12-11 Stage 3: pass
- 2026-12-11 merged PR #71 (user approved merge)

## Deviations
- 2026-12-11 test-change packages/cli/test/init.test.ts What: two P1-14 tests changed. 'writes AGENTS.md with the rules, under 40 lines' now measures the rules part, up to the index heading; '--registry template' now expects every fetch from the mirror host (index and skill included), not only /r/. Why: AGENTS.md now carries the index after the rules (the 40-line limit is on the rules), and init fetches the two agent files from the same registry. Effect: the limit and the mirror rule are still asserted.
- 2026-12-11 packages/cli/test/helpers/project.ts What: registryFetch serves any file of the built registry by path, and an override may be a Response keyed by path. Why: init fetches agents/api-index.md and skills/heart-ui/SKILL.md, and AC-003 needs 404 and wrong-body answers for them. Effect: item behaviour unchanged.
- 2026-12-11 exports packages/cli/src/agents.ts agentsIndex; registry client fetchText (the planned surface). What: agentsIndex rewrites the index for AGENTS.md; agentsBlock takes the index as a third argument. Why: unit-tested apart from init; agentsBlock has one caller. Effect: internal to the CLI.
- 2026-12-11 .changeset/init-agent-context.md What: a heart-ui minor changeset. Why: packages.md requires one; init writes new files. Effect: release note.
- 2026-12-11 test-change tests/cli-e2e.test.ts What: AC-004's red run overlapped the first code edits, so it is recorded again against the base commit. Why: a red step must show the test failing without the feature; no test text changed. Effect: none on the tests.
- 2026-12-11 test-change packages/cli/test/init.test.ts (mirror test) What: recorded above; re-locked with the base run. Why: the lock must hold the edited file.
- 2026-12-11 apps/docs/.vitepress/theme/landing.data.ts What: passes an empty index to agentsBlock. Why: agentsBlock now takes the API index; the landing panel shows only the title to the rules. Effect: the landing page is unchanged.
- 2026-12-11 test-change packages/cli/test/init.test.ts What: review round 1 added AC-002 tests (.claude/skills linked to .agents/skills writes once; a skill folder linking outside, or dangling, stops init with nothing written) and AC-003 tests (an index holding the block's end marker is refused; a query-name template sets up without the index and skill, naming them as skipped); setup() gained a route option for that template. Why: CR-001/S-2, CR-002/S-1, CR-003/S-3 and S-4 were untested; no assertion loosened.

## Open questions
-
