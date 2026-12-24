# ECharts tooltip: text-sm's line height

## Why

**Request (verbatim):** "xử lý hết still open items" (handle every open item).

P3-16's ticket L-2 (low, unconfirmed then): the ECharts tooltip's line height probably comes from ECharts (21 px), where the Unovis tooltip has `text-sm`'s (20 px).

**Proof:** `packages/chart-echarts/test/adapter.browser.test.ts` › "sets its text at text-sm, line height included, as the Unovis tooltip does" fails on the old code: 14 px type on a 21 px line.

**Root cause:** the tooltip's base look sets `font-size: var(--text-sm)` but no line height, so the tooltip keeps the one ECharts writes on its container.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| The base look also sets `line-height: var(--text-sm--line-height)`, Tailwind's pair for `text-sm` | A class on the content | The base look sits in the `base` layer so a caller's `tooltip.class` still wins, as it does for the font size |
| No new changeset | A patch changeset | `@heart-ui/chart-echarts` is private and its first release is still pending (`.changeset/chart-echarts.md`) |

## Acceptance criteria

- **AC-001** The ECharts tooltip's font size and line height match `text-sm` (14 px on 20 px in the playground).

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | packages/chart-echarts/test/adapter.browser.test.ts › sets its text at text-sm, line height included, as the Unovis tooltip does | `pnpm --dir apps/playground-vite exec vitest run --config vitest.config.ts --project chart-echarts -t "line height included"` |

## Must never break

- A caller's `tooltip.class` still wins over the base look ("lets the caller's tooltip class win over the base look").

## Out of scope

- P3-16's L-1 and L-3, how often the chart redraws.

## Review

No review ran: no trigger fired.
