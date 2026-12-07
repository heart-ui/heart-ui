# 2026-12-07-m-ci-parallel-check
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-07-m-ci-parallel-check.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 7 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-07
Base: 3ab24a2
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 3ab24a2 tree 9bb962f4fca8bceac560d81a687fbb4054daf239
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [ ] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- CI timings from PR #55: check run 47738240742 (lint 15s, typecheck 32s, unit 3m8s, browser 1m30s, visual 5m55s, ssr 2m55s, build 7s, cli-e2e 24s); sdlc verify run 47738240612 (5.5 min, duplicates lint/typecheck/unit)
- visual/run.ts passes its args to playwright test, so --shard=1/2 works; scripts/check.ts fullPlan is plain pnpm run <step>, no hooks

## Tasks
1. **Parallel check workflow** — AC-001 AC-002 AC-003
   - Files: `.github/workflows/check.yml`, `tests/check.test.ts`, `docs/conventions.md`
2. **Invariants-only sdlc workflow** — AC-004
   - Files: `.github/workflows/sdlc-verify.yml`, `.github/workflows/sdlc-invariants.yml`, `.sdlc/scaffold.lock.json`

## Public Surface
- none

## Test lock
- `tests/check.test.ts` sha256:2b6f1819b7fee456cc967fdf96dfa088d41bf83351f10b240d8bf4ce51329b12

## Gate log
- 2026-12-07 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-07 user approved the CI change before commit (.claude/rules/sdlc-ci.md)
- 2026-12-07 Stage 2: pass — no review: no trigger fired

## Deviations
-

## Open questions
-
