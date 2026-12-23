# 2026-12-21-m-p3-25-benchmark-rerun
Status: done
Process: 3
Change: docs/sdlc/changes/2026-12-21-m-p3-25-benchmark-rerun.md   (this feature's record for people)
Track: M   (sized up because: —; footprint: 8 files)
Risk: low
Top model: opus   (fable only if the user chose it)
Commands: test: `pnpm test`
Started: 2026-12-21
Base: 8eb8082
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 8eb8082 tree 1fd2ce4ace39339de20fcad96b84a030e59d9efd
Current: Stage 4 – Ship

## Stages
- [x] 1 Define   — the change file, the plan sections below
- [x] 2 Build
- [x] 3 Review   — the change file's ## Review
- [ ] 4 Ship     — PR: (Learn: knowledge, recurring-defects.md)

## How the build runs
inline: this session builds it, one part

## Handoff
- Run 1 temp projects: /private/var/folders/sk/rsdy069s6_9761vblx8x3tvw0000gp/T/heart-ui-benchmark-1zoXjf (09's src/App.vue:175 is the h3; 13's summary gives its reason)
- settings caps options at content-narrow (48rem): registry/layouts/settings/Settings.vue:47; spec 13 passed on settings in 2026-12-12-3 and -4

## Tasks
1. **Run 1 and its record** — AC-003
   - Files: `benchmark/results/2026-12-21.json`
2. **Heading rule** — AC-001
   - Files: `docs/layout-rules.md`, `tests/layout-guidance.test.ts`
3. **Settings width and dashboard avoid** — AC-002
   - Files: `registry/layouts/settings/settings.md`, `registry/layouts/dashboard/dashboard.md`
4. **Run 2, questions and status** — AC-003
   - Files: `benchmark/results/`, `docs/questions.md`, `tasks/phase-3.md`

## Public Surface
- none

## Test lock
- `tests/layout-guidance.test.ts` sha256:4a82f33cd91b25767614080ec3859634661dcd95942d1891ff714ddaeeaae2e0

## Gate log
- 2026-12-21 Stage 1: pass — plan not stopped for approval: low-risk M
- 2026-12-23 Stage 2: pass
- 2026-12-23 review: ran security (.changeset/** sensitive area), not asked: low risk; code did not fire (no public surface, small diff)
- 2026-12-23 Stage 3: pass

## Deviations
- 2026-12-23 test-change tests/layout-guidance.test.ts What: AC-002 checks the settings and dashboard metadata and their 0.2.1 versions, and that settings no longer claims three cards fit from 768 px. Why: run 2 showed agents read the metadata too, and a probe showed the 768 px claim was wrong. Effect: stricter AC-002.
- 2026-12-23 registry/layouts/settings/item.json registry/layouts/dashboard/item.json registry/layouts/settings/settings.api.json registry/layouts/dashboard/dashboard.api.json .changeset/settings-card-rows.md What: both layouts' metadata carry the card-row and billing guidance, at 0.2.1, with regenerated snapshots and a heart-ui patch changeset. Why: get_item and search_items return the metadata, which still said the column was content-narrow only; the owner chose the docs fix. Effect: published JSON for two layouts changes; no layout output changes.
- 2026-12-23 AC-004 packages/cli/src/agents.ts packages/cli/test/init.test.ts .changeset/agent-rule-names.md tests/layout-guidance.test.ts What: added AC-004, a naming rule in layout-rules and in the agent rules heart-ui init writes, with a heart-ui patch changeset. Why: spec 11 failed axe label-content-name-mismatch twice (run 2 and a single run): its Date range button's two spans join without a space, and its aria-label overrode the visible text; the same class failed 16 and 18 in P2-53. Effect: init writes one more rule line.
- 2026-12-23 test-change tests/layout-guidance.test.ts What: AC-004's test checks the narrowed wording (button or link) and that a status region takes an aria-label; init.test.ts checks the same lines. Why: run 3's spec 17 left a role=status region unnamed, likely from the broader wording; the owner chose to narrow the rule and rerun once. Effect: stricter AC-004.
- 2026-12-23 benchmark/results/2026-12-23.json benchmark/results/2026-12-23-2.json What: the kept results of runs 3 and 4 (run 1 is benchmark/results/2026-12-21.json). Why: the plan named the results folder, not each run's file. Effect: the evidence for AC-003 is committed; run 2 and the single-spec runs are not kept.

## Open questions
-
