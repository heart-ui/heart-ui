# 2026-12-11-l-p2-52-benchmark-runner
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-11-l-p2-52-benchmark-runner.md   (this feature's record for people)
Track: L   (sized up because: several distinct parts: project setup, agent run, five-condition scorer, CLI, self-test fixtures; footprint: 20 files)
Risk: high   (runs a headless agent and builds its generated code on the user's machine (commands reach a shell))
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-11
Base: e8403a9
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: e8403a9 tree 4d02124d12fd7645d5bb96b23ab41094fbc84bcf
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Pattern: tests/cli-e2e.test.ts serve/startPreview/run with tracked children; registry/layouts/list-filters/ListFilters.demo.vue for the passing screen

## Tasks
1. **benchmark runner** — AC-001 AC-002 AC-003 AC-004 AC-005 AC-006
   - Files: `benchmark/{spec`, `project`, `agent`, `score`, `run}.ts`, `benchmark/self-test/*`, `benchmark/package.json`, `package.json`, `tests/benchmark-runner.test.ts`, `tests/benchmark-specs.test.ts`, `tasks/phase-2.md`

## Public Surface
- command `benchmark` — AC-004
- dependency `axe-core` — AC-005
- export `readSpec` — AC-001
- export `namePattern` — AC-002
- export `layoutsUsed` — AC-003
- export `parseArgs` — AC-004

## Test lock
- `benchmark/self-test.ts` sha256:c92804a556d9e8f9ba37aafa02fa5e92d9de8e5136418705e9fc51a4e086a07f
- `tests/benchmark-runner.test.ts` sha256:d1b872f69e5f70229d8c59414dc39cd2aa0b2761c293d3c6131c288ab0fcd720

## Gate log
- 2026-12-11 Stage 1: pass
- 2026-12-11 AC-005 red recorded with benchmark/score.ts moved aside (the scorer absent), after verify.py red --at e8403a9 AC-005 showed it fails at base; the self-test was written before its red was recorded
- 2026-12-11 Stage 2: pass
- 2026-12-11 Stage 3: fail — security+code r1 FAIL: S-1 S-3 CR-001..CR-005 CR-007 CR-008; user chose Harden + document for S-1
- 2026-12-11 Stage 2: pass
- 2026-12-11 Stage 3: fail — r2 FAIL: CR-011 S-12; user chose one more round (also S-9 S-10 CR-016 CR-014 FP-3 FP-4; tickets CR-012 CR-015 CR-013 S-11 S-13)
- 2026-12-11 Stage 2: pass
- 2026-12-11 Stage 3: fail — r3 FAIL: CR-017; user chose fix and ship without another round (CR-017 CR-019 CR-018 S-14 FP-5 FP-6)
- 2026-12-11 Stage 2: pass
- 2026-12-11 Stage 3: pass
- 2026-12-11 merged PR #73 (user approved merge, then stop)

## Deviations
- 2026-12-11 test-change tests/benchmark-runner.test.ts What: AC-003's fixture project now writes heart-ui.json with aliases.layouts '@/layouts', as init writes, in place of components.json. Why: the CLI's config file is heart-ui.json; the first self-test run showed it. Nothing loosened.
- 2026-12-11 dependency benchmark/package.json What: axe-core 4.14.0 and playwright 1.65.0 (the versions the workspace already pins); no workspace:* entries, since run.ts builds the CLI and MCP server itself. Why: agent-support.md names axe; Playwright drives the render and role checks.
- 2026-12-11 test-change tests/benchmark-specs.test.ts What: reads specs with benchmark/spec.ts's readSpec in place of its own parser (same rules). Why: AC-001; one reader for the runner and the test (P2-51 CR-011).
- 2026-12-11 scope docs/agent-support.md and tsconfig.json What: two lines on running the benchmark and its sandbox; benchmark/**/*.ts added to the root tsconfig. Why: users of the benchmark need the command; the runner must typecheck.
- 2026-12-11 scope benchmark/spec.ts benchmark/score.ts benchmark/run.ts benchmark/project.ts benchmark/agent.ts benchmark/process.ts benchmark/self-test.ts benchmark/self-test/PassingScreen.vue benchmark/self-test/spec.md What: the plan's brace pattern named spec, project, agent, score and run; the build added process.ts (run, startPreview, stopAll, Ran: tracked children, as in the e2e test) and self-test.ts (selfTest), and the module exports Element, Spec, Condition, Score, conditions, passed, scoreProject, Tools, buildTools, serve, shimFolder, createProject, AgentRun, model, budgetUsd, prompt, runAgent and Args. Why: run.ts imports each from its module; one module per step of the run. Effect: benchmark-internal only; nothing outside benchmark/ and its tests imports them.
- 2026-12-11 dependency playwright axe-core pnpm-lock.yaml What: benchmark/package.json depends on axe-core 4.14.0 and playwright 1.65.0, the versions the workspace already pins, and pnpm-lock.yaml records them for the benchmark package. Why: agent-support.md names axe; Playwright drives the render and role checks. Effect: no new package enters the workspace's store.
- 2026-12-11 scope tsconfig.json docs/agent-support.md benchmark/results/2026-12-11-spec-8.json What: benchmark/**/*.ts joins the root tsconfig; agent-support.md says how to run the benchmark and what the agent may do; the one-spec results file from AC-006's manual run is kept. Why: the runner must typecheck; users need the command; the results file is AC-006's evidence. Effect: typecheck now covers benchmark/; no change to any other check.
- 2026-12-11 export layoutCondition What: benchmark/score.ts exports layoutCondition(used, accepted), the layout check apart from reading the files. Why: AC-003 tests the one-accepted-layout rule, app-shell left out, without a browser. Effect: benchmark-internal; only score.ts and its test use it.
- 2026-12-11 scope benchmark/shim.ts benchmark/results.ts What: review round 1 added shim.ts (shimRefusal: the agent's heart-ui refuses init, --cwd and --registry) and results.ts (resultsFile, redact, redactAll); process.ts exports scrubbedEnv and agent.ts exports allowedTools. Why: S-1, S-3, S-4, CR-003 and AC-007/AC-008 test them. Effect: benchmark-internal; nothing outside benchmark/ and its tests imports them.
- 2026-12-11 test-change tests/benchmark-runner.test.ts What: AC-003's case adds a commented-out import, an installed layout's own import (both ignored) and a relative import into the layouts folder (counted); AC-007 and AC-008 are new. Why: CR-005, S-1..S-4, CR-001, CR-003 were untested. Effect: stricter; nothing loosened.
- 2026-12-11 test-change benchmark/self-test.ts What: four more hand-built screens (an error thrown at mount, nothing rendered, the required button hidden, a raw value in a second file of the screen), a reason each failure must hold, and a render failure must still pass audit and layout. Why: CR-007, the self-test could pass with a condition broken. Effect: stricter; nothing loosened.
- 2026-12-11 test-change tests/benchmark-runner.test.ts What: AC-007 adds the shim refusing audit paths outside the project; AC-008 adds runSpecs (a throwing spec fails alone, results saved after each) and withTimeout (a never-ending step rejects, naming it). Why: review round 2 CR-011 and S-10. Effect: stricter; nothing loosened.
- 2026-12-11 test-change benchmark/self-test.ts What: every screen names the text its failing condition's reason must hold (because), so a broken build can't pass as a console error, and the second-file screen must fail on its A2 line. Why: review round 2 CR-016. Effect: stricter; nothing loosened.
- 2026-12-11 export runSpecs withTimeout What: run.ts exports runSpecs (the per-spec loop: catch, save after each) and score.ts exports withTimeout. Why: CR-011, so AC-008 can drive a failing step and a hung step without the agent or a browser. Effect: benchmark-internal; only run.ts, score.ts and their test use them.
- 2026-12-11 test-change tests/benchmark-runner.test.ts What: AC-007 adds a scoreProject case with process.ts's run and startPreview faked (scrubbedEnv real), asserting the audit, build and preview each get the scrubbed env as baseEnv; and a shim case where a link inside the project leads out of it. Why: review round 3 CR-017 and CR-019; a planted baseEnv-to-env slip now fails the test. Effect: stricter; nothing loosened.
- 2026-12-11 scope .gitignore What: ignores benchmark/results/.*.tmp, the results file mid-write (written, fsynced, then renamed). Why: review round 3 CR-018; a run killed mid-write leaves no tracked temp file. Effect: none on other files.

## Open questions
-
