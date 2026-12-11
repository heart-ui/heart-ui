# 2026-12-11-m-p2-51-benchmark-specs
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-11-m-p2-51-benchmark-specs.md   (this feature's record for people)
Track: M   (sized up because: 20 new files; footprint: 24 files)
Risk: low   (documentation-like spec files and a test; no code runs from them yet)
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-11
Base: 69e3c60
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 69e3c60 tree 6585eb81c559de0cd7e8dcec8f7a91d41b4a3941
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Pattern: docs/agent-support.md Benchmark table; tests/agent-docs.test.ts for a repository test reading registry.json

## Tasks
1. **benchmark specs** — AC-001 AC-002 AC-003 AC-004
   - Files: `benchmark/specs/01..20-*.md`, `tests/benchmark-specs.test.ts`, `docs/questions.md`, `tasks/phase-2.md`

## Public Surface
- config `benchmark/specs frontmatter` — AC-002

## Test lock
- `tests/benchmark-specs.test.ts` sha256:43ef5dd837fbe68c9c1c24ecbea400caefc026c351da811abc829ece3895bda5

## Gate log
- 2026-12-11 Stage 1: pass
- 2026-12-11 Stage 2: pass
- 2026-12-11 Stage 3: fail — code review r1 FAIL: CR-001 CR-002 CR-004 (fix round also takes CR-003 CR-005..CR-009 CR-012)
- 2026-12-11 Stage 2: pass
- 2026-12-11 Stage 3: pass
- 2026-12-11 merged PR #72 (user approved merge)

## Deviations
- 2026-12-11 test-change tests/benchmark-specs.test.ts What: review round 1 tightened the checks: each mustInclude name must sit in Required elements with its kind of control said beside it (role words), no section may be empty, item names match with spaces or underscores too, and only folders with item.json count as items. Why: CR-004, CR-007, CR-009, CR-010; nothing loosened.
- 2026-12-11 docs/agent-support.md What: the Benchmark section now says the agent gets a spec's body only and how condition 5 matches names (1280 px, a visible match, equal or starting at a word boundary, ignoring case). Why: CR-002, CR-003, CR-008; P2-52 implements it.

## Open questions
-
