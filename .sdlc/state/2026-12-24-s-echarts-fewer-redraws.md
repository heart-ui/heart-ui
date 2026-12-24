# 2026-12-24-s-echarts-fewer-redraws
Status: done
Process: 3
Track: S   (footprint: 3 files)
Risk: low
Top model: opus
Base: 5bdb786
Owner: 3235400+tammai@users.noreply.github.com
Tool: claude-code
Verified: 5bdb786 tree 8dd82fecc5a8882fd13f6ce04db9bf8d40beb534
Current: Stage 4 – Ship

## Tasks
1. **Redraw once per update and only for token changes** — AC-001, AC-002, AC-003
   - Files: `packages/chart-echarts/src/ChartECharts.ts`, `packages/chart-echarts/test/adapter.browser.test.ts`, `docs/sdlc/changes/2026-12-20-m-p3-16-echarts-adapter.md`

## Public Surface
- none

## Gate log
- 2026-12-24 Stage 1: pass
- 2026-12-24 Stage 2: pass — no review: no trigger fired

## Deviations
- 2026-12-24 AC-003 What: its red run is against an observer that ignores style. Why: a guard criterion passes on the old code; ignoring style is the wrong fix it kills. Effect: none.

## Open questions
-
