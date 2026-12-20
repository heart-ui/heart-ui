---
'heart-ui': minor
---

Add the `chart` component on Unovis (`@unovis/vue` and `@unovis/ts` 1.9.0): `ChartContainer` takes `data`, an `index` field and a `label`, and holds `ChartLine`, `ChartBar` (grouped, or `stacked`), `ChartArea` and `ChartDonut` marks, each given `series` (`{ key, label, color? }`), with `ChartTooltip` and `ChartLegend`. Series take `chart-1` to `chart-6` in order. The chart is a `figure` named by `label`, with a table of its values for screen readers. The engine is swappable: `adapter` takes a `ChartAdapter` (`{ name, component }`, the component rendering `ChartRenderProps`), and `unovisAdapter` is the default (P3-15).

The `chart-card` block's demo and Usage now show a chart instead of a table of values.
