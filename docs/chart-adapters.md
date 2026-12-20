# Writing a chart adapter

The [chart](../registry/ui/chart/chart.md) component never draws anything
itself. Its parts (`ChartContainer`, the marks, `ChartTooltip`,
`ChartLegend`) collect what to draw. An adapter's component draws it with a
charting engine. Two adapters exist:

| Adapter | From | Engine |
| --- | --- | --- |
| `unovisAdapter` | the `chart` item, the default | Unovis, drawing SVG |
| `echartsAdapter` | the `@heart-ui/chart-echarts` package | ECharts, drawing SVG |

## Use another adapter

Pass the adapter to `ChartContainer`. The marks, tooltip, legend and
formats stay the same.

`@heart-ui/chart-echarts` is not on npm yet: releases publish only
`heart-ui` and `@heart-ui/theme` for now. Until it is, copy
`packages/chart-echarts/src` from the repository into your project and
install the version of `echarts` its `package.json` names. The import below
then points at that copy instead of the package.

```vue
<script setup lang="ts">
import { echartsAdapter } from '@heart-ui/chart-echarts'
import { ChartBar, ChartContainer, ChartLegend, ChartTooltip } from '@/components/ui/chart'

const months = [
  { month: 'July', revenue: 46553 },
  { month: 'August', revenue: 42108 },
]
</script>

<template>
  <ChartContainer
    :data="months"
    index="month"
    label="Revenue by month"
    :adapter="echartsAdapter"
  >
    <ChartBar :series="[{ key: 'revenue', label: 'Revenue' }]" />
    <ChartTooltip />
    <ChartLegend />
  </ChartContainer>
</template>
```

## The contract

An adapter is `{ name, component }` (`ChartAdapter` in `chart.ts`). The
container renders `component` inside its plot once it has mounted in the
browser, so the component never runs on the server. It receives
`ChartRenderProps`:

| Prop | What it holds |
| --- | --- |
| `data` | The rows, as the caller passed them |
| `index` | The key of each row's label: the x axis, or a donut slice's name |
| `marks` | The marks in template order. Each has a `kind` (`line`, `bar`, `area`, `donut`), `stacked`, and its `series`, each a `key`, a `label` and a `color` from 1 to 6 |
| `tooltip` | `null` without `ChartTooltip`; otherwise an object whose `class` goes on the tooltip's content |
| `indexFormat` | Formats a row's label for the axis and the tooltip |
| `valueFormat` | Formats a value for the axis and the tooltip |

The container owns everything else: the `figure` and its name, the legend,
and the table that gives screen readers every value. The plot is hidden
from screen readers, so an adapter adds no ARIA of its own.

## What an adapter must do

- **Colors from the tokens.** A series' `color` n means the token
  `chart-n`. A donut colors its slices by row position, from `chart-1` and
  wrapping after six. Use `chartColor(n)` (`var(--h-chart-n)`) when the
  engine accepts CSS. An engine that parses colors itself, as ECharts does,
  reads each token's computed value on the adapter's root and converts it,
  then reads it again when the mode or theme changes on `html` or on any
  element around the chart, since a theme can be scoped to a wrapper.
- **The rest of the look from tokens too.** Grid and axis lines in
  `muted-hover`, axis text in `muted-foreground` at `text-xs`, the font
  `font-sans`, a tooltip framed like a popover (`surface-raised`, `border`,
  `radius-md`, `shadow-md`). Bars are square.
- **Marks as the parts define them.** Bars are grouped unless `stacked`.
  Areas stack. A bar and a line in one container share the axes, drawn in
  template order. A donut is alone in its container.
- **Motion from `--h-duration-normal`**, read when drawing, so reduced
  motion, which sets it to zero, draws at once.
- **Caller text as text.** Labels and values come from the caller: build
  the tooltip with `textContent`, never an HTML string.
- **Left to right.** Keep the plot left to right, as its axes read, and set
  the tooltip's text in the page's direction.
- **Follow the box.** Fill the plot, and redraw when its size, the data or
  any prop changes.

## Testing an adapter

`@heart-ui/chart-echarts` renders the `chart` and `chart-card` demos through
its adapter, with the same props, and checks the drawn colors against the
tokens in both modes: `pnpm --filter @heart-ui/chart-echarts test`.
