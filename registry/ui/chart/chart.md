# Chart

A line, bar, area or donut chart of a few series, drawn by Unovis through
a swappable adapter, in the theme's `chart-1` to `chart-6` colors. Use it
for a trend or a share people read at a glance. Use `table` or
`data-table` when people need the exact values.

## Usage

```vue
<ChartContainer :data="revenue" index="month" label="Revenue and costs by month">
  <ChartBar :series="[{ key: 'revenue', label: 'Revenue' }]" />
  <ChartLine :series="[{ key: 'costs', label: 'Costs' }]" />
  <ChartTooltip />
  <ChartLegend />
</ChartContainer>
```

`data` is an array of rows, such as
`{ month: 'January', revenue: 120, costs: 80 }`. `index` names the field
that labels each row: its x-axis label, or its slice name in a donut. Each
series names a numeric field (`key`) and the `label` people read. In a
card, put the chart in `chart-card`'s default slot.

A series takes `chart-1`, `chart-2` and so on, in the order it appears
across the container's marks. A 7th series wraps to `chart-1`. Set
`color: 1` to `6` to pin one. Donut slices take the colors by row.

The chart is drawn by `adapter`, which defaults to `unovisAdapter`. An
adapter is `{ name, component }`. Its component takes `ChartRenderProps`:

- `data` and `index`, as given.
- `marks`: each mark's `kind` (`line`, `bar`, `area` or `donut`), `stacked`,
  and `series`, each with its `color` number resolved.
- `tooltip`: `null` without a `ChartTooltip`, else `{ class }`.
- `indexFormat` and `valueFormat`.

`chartColor(n)` gives the token's CSS value, `var(--h-chart-n)`. Other
engines ship as separate packages.

## Props

| Part | Prop | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| `ChartContainer` | `data` | `ChartDatum[]` | none | The rows; required |
| `ChartContainer` | `index` | `string` | none | The field that labels each row: the x axis, or a donut's slices; required |
| `ChartContainer` | `label` | `string` | none | Names the chart for screen readers, as a title would; required |
| `ChartContainer` | `indexFormat` | `(value: ChartValue) => string` | none | Formats a row's label on the axis, in the tooltip, legend and table. Unset, `String(value)` |
| `ChartContainer` | `valueFormat` | `(value: number) => string` | none | Formats a value on the y axis, in the tooltip and table. Unset, the browser's number format |
| `ChartContainer` | `adapter` | `ChartAdapter` | `unovisAdapter` | The engine that draws the marks |
| `ChartLine` | `series` | `ChartSeries[]` | none | One line per series; required |
| `ChartBar` | `series` | `ChartSeries[]` | none | One bar per row and series; required |
| `ChartBar` | `stacked` | `boolean` | `false` | Stacks the series in one bar per row, instead of side by side |
| `ChartArea` | `series` | `ChartSeries[]` | none | One area per series, stacked; required |
| `ChartDonut` | `series` | `ChartSeries` | none | The field each slice's size comes from; required |

Every part takes `class`, merged last. `ChartContainer` renders a `figure`
and puts `class` and other attributes on it. The plot is as wide as the
figure and keeps a 16:9 ratio. `ChartLegend` renders a `ul` where it is
placed in the container. `ChartTooltip`'s `class` goes on the tooltip's
content. The marks and `ChartTooltip` render nothing themselves: they add
to the container's chart. A donut is alone in its container. With line,
bar or area marks it is drawn alone, and development builds warn.

## Slots

| Part | Slot | Content |
| --- | --- | --- |
| `ChartContainer` | `default` | The marks, then `ChartTooltip` and `ChartLegend` |

## Events

None.

## Tokens

| Token | Falls back to | Controls |
| --- | --- | --- |
| `chart-1` to `chart-6` | none | Series and slice colors, in order |
| `muted-foreground` | none | Axis labels |
| `border` | none | Grid and axis lines |
| `surface-raised`, `foreground` | none | The tooltip's surface and text |
| `font-sans` | none | Every text in the plot |

## States

Line, grouped bar, stacked bar, area and donut charts; a bar and a line on
one set of axes; with a legend; with a tooltip shown; 7 series (the
colors wrap); new data; light and dark; 375 px in `chart-card`; RTL.

## Keyboard

| Key | Action |
| --- | --- |
| none | The chart has no controls. Its values are in a table for screen readers |

## Accessibility

- `ChartContainer` is a `figure` named by `label`. The drawn plot is hidden
  from screen readers. A visually hidden table lists each row's label and
  every series' formatted value (for a donut, each slice and its value).
- The tooltip follows the pointer only. Keyboard and screen reader users
  read the values from the table.
- Color alone tells series apart in the plot. Add a `ChartLegend`
  whenever there is more than one series, so each color has a name on
  screen.

## Do

```vue
<ChartContainer
  :data="revenue"
  index="month"
  label="Revenue by month, in euros"
  :value-format="euros"
>
  <ChartBar :series="[{ key: 'revenue', label: 'Revenue' }]" />
  <ChartTooltip />
</ChartContainer>
```

## Do not

```vue
<!-- Seven series wrap back to chart-1, and the donut can't share axes with the line. -->
<ChartContainer :data="revenue" index="month" label="Revenue">
  <ChartLine :series="sevenSeries" />
  <ChartDonut :series="{ key: 'revenue', label: 'Revenue' }" />
</ChartContainer>
```
