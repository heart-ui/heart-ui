# ECharts adapter: redraw only for a change it draws

## Why

**Request (verbatim):** "xử lý hết still open items" (handle every open item).

P3-16's tickets on the ECharts adapter's work per update:

- **L-3** (low): with a `ChartTooltip` present, replacing `data` draws twice in one update, since `tooltip` is a new object too.
- **L-1** (low, unconfirmed then): an inline `style` changing on an ancestor every frame (an animation) makes the chart reread its tokens once a frame.

**Proof:** `packages/chart-echarts/test/adapter.browser.test.ts` › "draws once when the data is replaced, with a tooltip present" sees `setOption` called twice; "reads no tokens while an ancestor animates an inline style" sees 95 `getComputedStyle` calls over five frames of an ancestor's `opacity`.

**Root cause:** L-3, the data has a watcher of its own and the other props another, and the container's computed render props give both a new value in the same update. L-1, the mutation observer takes any `style` change on an ancestor as a possible theme switch.

## Decisions

| Decision | Ruled out | Why |
|---|---|---|
| One deep watcher over every render prop, so one update draws once | Comparing the tooltip by value | One watcher fixes every pair of props that change together, not only this one |
| A `style` mutation counts only when it changes a custom property declaration (its old value against the new, through `attributeOldValue`); `class` and theme attributes count as before | Dropping `style` from the observer | A scoped theme can set tokens inline on a wrapper (`--h-chart-1: …`), which must still redraw |

## Acceptance criteria

- **AC-001** Replacing the data with a tooltip present draws once.
- **AC-002** An ancestor's inline style that changes no custom property reads no tokens.
- **AC-003** An ancestor's inline style that sets a chart token redraws in it.

## Acceptance tests

| AC | Test | Run |
|---|---|---|
| AC-001 | packages/chart-echarts/test/adapter.browser.test.ts › draws once when the data is replaced, with a tooltip present | `pnpm --dir apps/playground-vite exec vitest run --config vitest.config.ts --project chart-echarts -t "redraws"` |
| AC-002 | packages/chart-echarts/test/adapter.browser.test.ts › reads no tokens while an ancestor animates an inline style | `pnpm --dir apps/playground-vite exec vitest run --config vitest.config.ts --project chart-echarts -t "redraws"` |
| AC-003 | packages/chart-echarts/test/adapter.browser.test.ts › redraws when a wrapper sets a chart token inline | `pnpm --dir apps/playground-vite exec vitest run --config vitest.config.ts --project chart-echarts -t "redraws"` |

## Must never break

- Every existing adapter test: rows changed in place, a scoped theme switched by attribute, dark mode, data replaced.

## Out of scope

- The Unovis adapter.
- A changeset: `@heart-ui/chart-echarts` is private and its first release is still pending.

## Review

No review ran: no trigger fired.
