# 2026-12-10-m-p2-48-agent-docs-build
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-10-m-p2-48-agent-docs-build.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 7 files)
Risk: low   (build output only: publishes the docs already in the repository)
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-10
Base: 8beba1c
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 8beba1c tree fc9223526d7a15c98586001f79417fb93a3b0f99
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Pattern: scripts/agent-context.ts (apiIndex, skillMarkdown) and scripts/registry-build.ts:481-525 (output map, agentFiles, marker owned() check at :160-172); tests/agent-context.test.ts (beforeAll build into a temp folder, fixture registry for a new item); tests/registry-publish.test.ts (publish --dry-run lines)

## Tasks
1. **agent docs in the registry build** — AC-001 AC-002 AC-003 AC-004 AC-005
   - Files: `scripts/agent-context.ts`, `scripts/registry-build.ts`, `tests/agent-docs.test.ts`, `docs/registry.md`, `tasks/phase-2.md`, `docs/questions.md`

## Public Surface
- config `llms.txt` — AC-003

## Test lock
- `tests/agent-docs.test.ts` sha256:fd3509e082e280ba71321839509bed5aa0d5648d3b10a034caa3e9f3a99d682b

## Gate log
- 2026-12-10 Stage 1: pass — low-risk M: the build starts without approval
- 2026-12-10 Stage 2: pass
- 2026-12-10 review: code only (Public Surface: llms.txt); security and UI triggers did not fire (no areas.sensitive or .vue path)
- 2026-12-10 Stage 3: fail — review r1: code CR-001 (high: a symlinked doc is followed and published), CR-002 (medium: a non-lib item without its doc builds silently)
- 2026-12-10 Stage 2: pass
- 2026-12-11 Stage 3: fail — review r2: code CR-003 (high: reserved names checked only with a doc), CR-004 (medium: blank useWhen/description), CR-005..CR-007 lows
- 2026-12-11 Stage 2: pass
- 2026-12-11 Stage 3: pass
- 2026-12-11 merged PR #69 (user approved merge)

## Deviations
- 2026-12-10 test-change tests/agent-docs.test.ts What: AC-003's item-line pattern matches lowercase names only, and a stray '+ 0' is gone. Why: the pattern also matched the '- [Tokens](...)' project-doc link, which isn't an item; item names are lowercase by the build's name rule. No assertion loosened.
- 2026-12-10 llmsTxt What: scripts/agent-context.ts exports llmsTxt, the llms.txt generator, beside apiIndex and skillMarkdown. Why: registry-build calls it and the tests may call it directly, as with the other generators. Effect: a build-script export; nothing in the published package.
- 2026-12-10 LlmsItem What: the input type of llmsTxt, exported with it. Why: registry-build builds the list. Effect: a type export in a build script.
- 2026-12-10 REGISTRY_HOST What: the registry's base URL as a constant in scripts/agent-context.ts. Why: llms.txt links are absolute, per llmstxt.org, so they work wherever the file is copied. Effect: a build-script export; the CLI keeps its own DEFAULT_REGISTRY_URL.
- 2026-12-10 test-change tests/agent-docs.test.ts What: review round 1 added two AC-001 tests: a component without its doc fails the build (CR-002), and a doc that is a link fails the build and publishes nothing it points at (CR-001). Why: both paths were untested; no assertion loosened.
- 2026-12-10 tests/registry-build.test.ts What: the block, layout and ui fixtures that build successfully now include their sample.md. Why: CR-002 makes a doc required outside lib, so a doc-less component no longer builds; no assertion changed. Effect: fixtures only.
- 2026-12-10 tests/agent-context.test.ts What: AC-003's new-item fixture includes ui/sample/sample.md. Why: CR-002 makes a doc required outside lib; no assertion changed. Effect: a fixture file only.
- 2026-12-10 CR-002 rule moved What: the build no longer fails on a missing doc; a repository test (AC-001 'gives every component, block and layout in the registry its doc') holds registry/ to having one, and the fixture edits in tests/registry-build.test.ts and tests/agent-context.test.ts were undone. Why: requiring it in the build broke nine fixture-built tests across five files for a rule about this repository's items, not about any registry the script builds. Effect: a missing or misnamed doc still fails CI; the build stays generic.
- 2026-12-11 test-change tests/agent-docs.test.ts What: review round 2 added AC-002's case of a reserved name with no doc (CR-003), two AC-003 cases where a block's useWhen or description is blank (CR-004), and AC-003 now expects the project-doc links under '## Docs' (CR-007). Why: each path was untested; no assertion loosened.

## Open questions
-
