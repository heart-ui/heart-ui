# 2026-12-11-l-p2-53-benchmark-fix-loop
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-11-l-p2-53-benchmark-fix-loop.md   (this feature's record for people)
Track: L   (sized up because: approach unclear until the run: fixes across runner, library and docs; footprint: 22 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-11
Base: 481430a
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 481430a tree b17456c3faa60eb97254edcadcfd3686058a8e83
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: one session; reruns of the benchmark in the background

## Handoff
- Run 1 result: benchmark/results/2026-12-11.json (10%); projects kept in $TMPDIR/heart-ui-benchmark-9qGLhS
- Icon lookup: registry/lib/icon/icon.ts:17 destructures fluent[name]
- Layouts' div root with the comment 'The page's landmark is app-shell's main' in each content layout .vue; AppShell main at registry/layouts/app-shell/AppShell.vue:83

## Tasks
1. **Runner work folder at the real path** — AC-001
   - Files: `benchmark/project.ts`, `tests/benchmark-runner.test.ts`
2. **Icon tolerates an unknown name** — AC-002
   - Files: `registry/lib/icon/icon.ts`, `registry/lib/icon/item.json`, `tests/icon.test.ts`
3. **Content layouts render main outside app-shell** — AC-003
   - Files: `registry/lib/utils/landmark.ts`, `registry/lib/utils/item.json`, `registry/layouts/app-shell/AppShell.vue`, `registry/layouts/app-shell/AppShell.test.ts`, `registry/layouts/app-shell/item.json`, `registry/layouts/list-filters/ListFilters.vue`, `registry/layouts/list-filters/item.json`, `registry/layouts/list-detail/ListDetail.vue`, `registry/layouts/list-detail/item.json`, `registry/layouts/dashboard/Dashboard.vue`, `registry/layouts/dashboard/item.json`, `registry/layouts/form-page/FormPage.vue`, `registry/layouts/form-page/item.json`, `registry/layouts/settings/Settings.vue`, `registry/layouts/settings/item.json`, `registry/layouts/detail-page/DetailPage.vue`, `registry/layouts/detail-page/item.json`
4. **Docs and changeset** — AC-004
   - Files: `docs/layout-rules.md`, `docs/questions.md`, `registry/layouts/list-filters/list-filters.md`, `registry/layouts/list-detail/list-detail.md`, `registry/layouts/dashboard/dashboard.md`, `registry/layouts/form-page/form-page.md`, `registry/layouts/settings/settings.md`, `registry/layouts/detail-page/detail-page.md`, `registry/layouts/app-shell/app-shell.md`, `.changeset/`
5. **Two full benchmark runs at 80% or above** — AC-005
   - Files: `benchmark/results/`

## Public Surface
- export `providePageLandmark` — AC-003
- export `usePageLandmark` — AC-003
- export `workFolder` — AC-001

## Test lock
- `apps/playground-vite/test/demos.browser.test.ts` sha256:97668d1952e34dd2d36fd5c4be1beafc3c0aadb528bc1d2c495bcf08673405b7
- `packages/cli/test/audit-parts.test.ts` sha256:4062ade9222d3e37586ae3649f56ea62f5d9f645f0742eab3ab86e4d77573c6a
- `packages/cli/test/audit.test.ts` sha256:786f1fcaa4ea0c4bfcbfe1facf7920c78fdd8d71e7a70d1497c22744aef79a1e
- `registry/layouts/app-shell/AppShell.test.ts` sha256:e8a81f536816d84dc861b4a3902085ce5663a1a2db4ce4275af770514b22307e
- `registry/layouts/auth/Auth.test.ts` sha256:16314598d7b2f382b632c5a7d20289642239b3aafc6ab1aba7d5232f0d51878f
- `registry/ui/form/Form.test.ts` sha256:4dcba800794b421dc84fac95a8eb46afc03425c7ec249b92354d144ac5e923ca
- `tests/benchmark-limit.test.ts` sha256:e0f43e76a58d13ce554fd1bf04c1793ee510d83e9e4a0831becdcec5f4453e16
- `tests/benchmark-runner.test.ts` sha256:39bcfb845601eedf6d99978ce5f2ff10fb73dc202d32fb75e35675288794ebcd
- `tests/benchmark-stop.test.ts` sha256:b3509c5bef83c5da3d2a9ef721c5d70423f90669a4d5b3c1114a7466829f717a
- `tests/icon.test.ts` sha256:8667867d137d1529658af5df8bc2f323fc7311b9d03487a053377ddcc9c8af3d

## Gate log
- 2026-12-11 Stage 1: pass — plan self-approved (L): every request clause maps to an AC (run, causes, fixes, 80% twice); no open questions; decisions settled by code and rules, logged in questions.md; no irreversible step or kept proposal
- 2026-12-12 review: ran code, security (L; .changeset/ is areas.sensitive), self-chosen: L
- 2026-12-12 Stage 2: pass
- 2026-12-12 Stage 3: fail — round 1: code-reviewer FAIL (CR-001 high, CR-002, CR-006 evidence), security FAIL (S1); fixing every bug found, test first
- 2026-12-12 Stage 3: pass — round 2: code-reviewer PASS, security PASS (S5, S6, CR-014, CR-015 to docs/sdlc/todo.md; FP-A, FP-B fixed). Back in Build only to run AC-005's two full benchmark runs on the final code, which take about an hour each.
- 2026-12-12 Stage 3: pass

## Deviations
- 2026-12-11 test-change tests/icon.test.ts What: prettier wrapped the render helper onto two lines. Why: formatting only; the assertions are unchanged.
- 2026-12-11 benchmark/results/2026-12-11.json What: run 1's results file is committed with the change, and task 5's runs add more files under benchmark/results/ after verify. Why: AC-005 is proven by the results files of the runs, which run after the code passes verify. Effect: task 5 is done when two consecutive run files show 80% or more.
- 2026-12-11 registry/layouts/*/*.api.json What: the seven layouts' API snapshots are regenerated. Why: they record meta.version, which rose; no API changed. Effect: only the version line moves.
- 2026-12-11  registry/layouts/app-shell/app-shell.api.json registry/layouts/dashboard/dashboard.api.json registry/layouts/detail-page/detail-page.api.json registry/layouts/form-page/form-page.api.json registry/layouts/list-detail/list-detail.api.json registry/layouts/list-filters/list-filters.api.json registry/layouts/settings/settings.api.json What: API snapshots regenerated. Why: they record meta.version, which rose; no API changed. Effect: only the version line moves.
- 2026-12-11 task 3 registry/lib/landmark/landmark.ts registry/lib/landmark/item.json tests/registry-build.test.ts docs/conventions.md .changeset/page-landmark.md .changeset/icon-unknown-name.md What: the landmark key is its own lib item instead of registry/lib/utils/landmark.ts; utils is unchanged. The registry build test lists the new item; conventions lists the pattern; two changesets. Why: the agent API index names a lib by its one top-level module, so a second file in utils hid cn from agents (tests/agent-context.test.ts). Effect: the seven layouts depend on landmark.
- 2026-12-12 benchmark/agent.ts registry/ui/form/FormLabel.vue registry/ui/form/FormDescription.vue registry/ui/form/Form.test.ts registry/ui/form/item.json registry/ui/form/form.api.json registry/ui/form/form.md docs/agent-support.md .changeset/form-parts-outside-field.md What: AC-006 and AC-007 added after run 2. Why: run 2 traced two more causes (relative allowlist rules after cd src; form parts outside a field throw), as Define's loop says. Effect: the runner's rules are absolute; FormLabel and FormDescription work outside a field.
- 2026-12-12 test-change tests/benchmark-runner.test.ts What: the AC-007 test (P2-52) now takes allowedTools(root) and expects rules anchored at the root with //, and none relative. Why: the relative rules were the bug (AC-006); the test still checks the same scoping, more strictly.
- 2026-12-12 test-change tests/benchmark-runner.test.ts What: the no-relative-rule assertion now checks every file rule starts with // and a path. Why: its first pattern matched the // prefix it meant to allow, so it failed on correct rules.
- 2026-12-12 allowedTools What: export allowedTools in benchmark/agent.ts becomes a function of the project root. Why: AC-006 needs rules anchored at each project's absolute path. Effect: its one caller, runAgent, passes the root; benchmark-internal, not a published API.
- 2026-12-12 packages/cli/src/commands/audit.ts packages/cli/src/audit/checks.ts packages/cli/test/audit.test.ts docs/registry.md docs/agent-support.md .changeset/audit-parts.md benchmark/results/2026-12-12.json What: AC-008 added after run 3: audit skips A1 and A5 for a part another named file imports. Why: run 3's three failures were all the split-file gap P2-52 logged. Effect: runs 4 and 5 on the final code are the two consecutive runs; run 3's file is kept as a record.
- 2026-12-12 apps/docs/start/building-a-screen.md What: the guide says to audit a screen with its split-out parts in one call. Why: AC-008 changes what A1 and A5 apply to; the guide restates the checks.
- 2026-12-12 vueImports What: packages/cli/src/audit/checks.ts exports vueImports(source, vue), used by the audit command to find parts. Why: AC-008 needs each named file's .vue imports, read as A6 reads imports. Effect: internal to the CLI package; not in its public entry.
- 2026-12-12 benchmark/run.ts benchmark/agent.ts tests/benchmark-limit.test.ts docs/agent-support.md limitReached What: AC-009 added after run 4: the runner stops at a usage limit instead of scoring the rest as failures. Why: runs 2 and 4 were cut off by the maintainer's quota and printed misleading pass rates. Effect: agent.ts exports limitReached; runSpecs takes a stop callback.
- 2026-12-12 test-change tests/benchmark-limit.test.ts What: prettier rewrapped a type cast. Why: formatting only; the assertions are unchanged.
- 2026-12-12 apps/gallery-rules.ts apps/playground-vite/test/demos.browser.test.ts packages/cli/test/audit-parts.test.ts tests/benchmark-stop.test.ts tests/icon-names.test.ts registry/layouts/auth/Auth.vue registry/layouts/auth/Auth.test.ts registry/layouts/auth/item.json registry/layouts/auth/auth.api.json scripts/skill-template.md packages/cli/src/agents.ts What: review round 1 fixes, AC-010 to AC-014. Why: CR-001 (demo wrapper), CR-002 with S1-S3 and CR-009 (audit parts), CR-005, CR-007 and CR-008 (limit), S4 (glob path), CR-011 (auth), CR-010 (icon names guard), CR-012 (agent templates). Effect: fixes test-first; CR-003 and CR-004 are docs.
- 2026-12-12 test-change registry/layouts/auth/Auth.test.ts What: prettier reformatted the AC-014 test. Why: format gate. Effect: same assertion.
- 2026-12-12 test-change tests/benchmark-runner.test.ts What: the AC-001 test removes its temp folder and its title names P2-53 AC-001. Why: CR-013 and FP-2. Effect: same assertion.
- 2026-12-12 test-change tests/benchmark-stop.test.ts What: workFolderIn is read from project.ts, where the work folder lives, and prettier reformatted it. Why: the red run looked it up on run.ts. Effect: same assertions.
- 2026-12-12 benchmark/results/2026-12-12-2.json What: prettier reformatted run 5's results. Why: the format gate. Effect: no data change.
- 2026-12-12 scoredRate stopReason What: run.ts exports stopReason and scoredRate, used by benchmark() and tested by AC-012. Why: CR-005, CR-007, CR-008. Effect: stop on any limit wording or two zero-cost errors; limit-cut specs leave the pass rate.
- 2026-12-12 workFolderIn What: project.ts exports workFolderIn(base), which workFolder calls. Why: S4 and AC-013 need a base to test. Effect: a glob character in the temp path stops the run.
- 2026-12-12 test-change tests/benchmark-runner.test.ts What: the AC-006 test's title names P2-53 AC-006. Why: review r2 FP-A. Effect: title only.
- 2026-12-12 benchmark/results/2026-12-12-3.json benchmark/results/2026-12-12-4.json What: runs 8 (95%) and 9 (100%), the two consecutive full runs on the reviewed code. Why: AC-005's evidence. Effect: none on code.

## Open questions
-
