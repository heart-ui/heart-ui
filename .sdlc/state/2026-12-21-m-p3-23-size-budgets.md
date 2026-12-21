# 2026-12-21-m-p3-23-size-budgets
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-21-m-p3-23-size-budgets.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 12 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-21
Base: 5b352e2
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 5b352e2 tree 401e98f1c71445d40a7ab1c4ba1bd43ae6aaf2b7
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Vite and @vitejs/plugin-vue are the playground's deps: resolve them with createRequire(apps/playground-vite/package.json), as tests/playgrounds.test.ts:160 does
- size-limit 14.3.0 API: default export (plugins, files[]) returns [{size}]; @size-limit/file measures Brotli by default; parseBytes uses 1000 for kB (node_modules/size-limit/bytes.js)
- check.ts item plan: scripts/check.ts:72; CI matrix: .github/workflows/check.yml:25 (tests/check.test.ts keeps both lists equal)

## Tasks
1. **Size script and budgets** — AC-001 AC-002 AC-003 AC-004 AC-006
   - Files: `scripts/size.ts`, `.size-limit.json`, `package.json`, `pnpm-lock.yaml`, `tests/size.test.ts`
2. **Check step and CI job** — AC-005
   - Files: `scripts/check.ts`, `tests/check.test.ts`, `.github/workflows/check.yml`
3. **Docs and task status** — AC-005
   - Files: `docs/conventions.md`, `docs/questions.md`, `tasks/phase-3.md`

## Public Surface

- command `size` — AC-006
- command `size:budgets` — AC-003
- dependency `size-limit` — AC-001
- dependency `@size-limit/file` — AC-001
- export `SizeCheck` — AC-001
- export `components` — AC-001
- export `bundle` — AC-002
- export `measure` — AC-002
- export `budgetFor` — AC-003
- export `budgets` — AC-003
- export `problems` — AC-004

## Test lock
- `tests/check.test.ts` sha256:f5643767cb58e9914e07d02ede98c82e53af0d70b119c74dde0bb3938c64cfa5
- `tests/size.test.ts` sha256:da58812455da84d9d751b32956798604f0942c63993fe3c6058afe3e2c6193b4

## Gate log
- 2026-12-21 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-21 Stage 2: pass
- 2026-12-21 review: ran code (public surface: size, size:budgets, size-limit, @size-limit/file, script exports), not asked: low risk
- 2026-12-21 Stage 2: pass
- 2026-12-21 Stage 2: pass
- 2026-12-21 user: accepted AC-003's reworded text (trust anchor) and allowed the CI matrix line
- 2026-12-21 Stage 3: pass

## Deviations
- 2026-12-21 test-change tests/size.test.ts What: AC-006 became a test that runs the size step, and the component list reads folders only. Why: verify needs a test file for each row, and registry/ui holds a .gitkeep file. Effect: same assertions; AC-006 now runs through vitest.
- 2026-12-21 docs/sdlc/changes/2026-12-21-m-p3-23-size-budgets.md What: AC-006's test row names tests/size.test.ts instead of the bare pnpm size command. Why: verify reads a test file per row. Effect: the same check, run through vitest.
- 2026-12-21 test-change tests/size.test.ts What: budgets() takes the current checks and the component names, with tests that it keeps unmeasured budgets, replaces a re-measured one and drops a removed one; the over-budget message names pnpm size:budgets --item. Why: review round 1 CR1-1, budgets crept up when one was added. Effect: stricter tests; one of them also caught a floating-point rounding bug in budgetFor.
- 2026-12-21 test-change tests/size.test.ts What: a test runs pnpm size:budgets with every component budgeted and expects .size-limit.json unchanged. Why: review round 2 CR2-1, the selection that fixes CR1-1 had no test. Effect: one more test; no assertion weakened.

## Open questions
-
