import { BarChart, LineChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { type EChartsCoreOption, type EChartsType, init, use } from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref, watch } from 'vue'
import type { ChartColor, ChartDatum, ChartMark, ChartRenderProps, ChartValue } from './types'

use([LineChart, BarChart, PieChart, GridComponent, TooltipComponent, SVGRenderer])

const colorAt = (position: number) => ((position % 6) + 1) as ChartColor
const numberOf = (value: ChartValue) =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined

// The caller's `tooltip.class` is a Vue class value: a string, an array or an object of flags.
function classList(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (Array.isArray(value)) return value.map(classList).filter(Boolean).join(' ')
  if (value && typeof value === 'object')
    return Object.entries(value)
      .filter(([, on]) => on)
      .map(([name]) => name)
      .join(' ')
  return ''
}

// ECharts parses every color itself and knows neither `var()` nor `oklch()`: each token is read
// in the current mode and drawn through a canvas into `rgb()`.
function tokens(root: HTMLElement) {
  const probe = document.createElement('span')
  probe.hidden = true
  root.append(probe)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  const read = (property: 'color' | 'fontSize' | 'fontFamily', value: string) => {
    probe.style[property] = value
    return getComputedStyle(probe)[property]
  }
  const color = (name: string) => {
    context.clearRect(0, 0, 1, 1)
    context.fillStyle = read('color', `var(--h-${name})`)
    context.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
    return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${a! / 255})`
  }
  const size = (variable: string) => Number.parseFloat(read('fontSize', `var(${variable})`))
  const time = (name: string) => {
    const token = getComputedStyle(root).getPropertyValue(`--h-${name}`).trim()
    const value = Number.parseFloat(token)
    return Number.isFinite(value) ? (token.endsWith('ms') ? value : value * 1000) : 0
  }
  const charts = [1, 2, 3, 4, 5, 6].map((n) => color(`chart-${n}`))
  const values = {
    charts,
    chart: (n: ChartColor) => charts[n - 1]!,
    line: color('muted-hover'),
    text: color('muted-foreground'),
    pointer: color('border-control'),
    surface: color('surface'),
    muted: color('muted'),
    raised: color('surface-raised'),
    border: color('border'),
    foreground: color('foreground'),
    font: read('fontFamily', 'var(--h-font-sans)'),
    small: size('--text-xs'),
    gap: size('--h-gap-md'),
    duration: time('duration-normal'),
    fast: time('duration-fast'),
  }
  probe.remove()
  return values
}

type Tokens = ReturnType<typeof tokens>

// The tooltip's base look sits in Tailwind's `base` layer, under the utilities, so a caller's
// `tooltip.class` wins over it as it does in the Unovis adapter. Inline styles would win instead.
let baseLook: CSSStyleSheet | undefined
function addBaseLook() {
  if (baseLook) return
  baseLook = new CSSStyleSheet()
  baseLook.replaceSync(
    '@layer base { [data-slot="chart-echarts"] [data-slot="chart-tooltip"] { display: flex; flex-direction: column; gap: var(--spacing); font-size: var(--text-sm); line-height: var(--text-sm--line-height); color: var(--h-foreground); white-space: nowrap; } }',
  )
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, baseLook]
}

function tooltipContent(
  props: ChartRenderProps,
  page: HTMLElement | null,
  title: string,
  rows: { label: string; value: string; color: ChartColor }[],
) {
  // Built as nodes with text, never HTML: labels and values come from the caller. Styled with
  // token variables, since Tailwind doesn't scan this package.
  const content = document.createElement('div')
  content.dataset.slot = 'chart-tooltip'
  content.className = classList(props.tooltip?.class)
  // The plot is kept left to right; its tooltip reads in the page's direction.
  if (page) content.style.direction = getComputedStyle(page).direction
  const heading = document.createElement('p')
  heading.style.fontWeight = '500'
  heading.textContent = title
  content.append(heading)
  for (const row of rows) {
    const line = document.createElement('p')
    line.style.cssText = 'display: flex; align-items: center; gap: var(--h-gap-sm);'
    const swatch = document.createElement('span')
    swatch.dataset.slot = 'chart-legend-swatch'
    swatch.style.cssText = `inline-size: calc(var(--spacing) * 3); block-size: calc(var(--spacing) * 3); flex-shrink: 0; border-radius: var(--radius-sm); background-color: var(--h-chart-${row.color});`
    const label = document.createElement('span')
    label.style.color = 'var(--h-muted-foreground)'
    label.textContent = row.label
    const value = document.createElement('span')
    value.style.cssText =
      'margin-inline-start: auto; padding-inline-start: var(--h-gap-md); font-weight: 500; font-variant-numeric: tabular-nums;'
    value.textContent = row.value
    line.append(swatch, label, value)
    content.append(line)
  }
  return content
}

function series(mark: ChartMark, at: number, props: ChartRenderProps, t: Tokens) {
  return mark.series.map((one) => {
    const color = t.chart(one.color)
    const values = props.data.map((row) => numberOf(row[one.key]) ?? null)
    if (mark.kind === 'bar')
      return {
        type: 'bar',
        name: one.label,
        data: values,
        stack: mark.stacked ? `bar-${at}` : undefined,
        itemStyle: { color, borderRadius: 0 },
        emphasis: { disabled: true },
      }
    return {
      type: 'line',
      name: one.label,
      data: values,
      showSymbol: false,
      lineStyle: { color },
      itemStyle: { color },
      emphasis: { disabled: true },
      ...(mark.kind === 'area' ? { stack: `area-${at}`, areaStyle: { color, opacity: 1 } } : {}),
    }
  })
}

function option(props: ChartRenderProps, t: Tokens, root: HTMLElement): EChartsCoreOption {
  const format = (value: number | undefined) =>
    value === undefined ? '' : props.valueFormat(value)
  const donut = props.marks[0]?.kind === 'donut' ? props.marks[0].series[0] : undefined
  const page = root.parentElement
  const tooltip = props.tooltip && {
    trigger: donut ? 'item' : 'axis',
    appendTo: root,
    axisPointer: { type: 'line', lineStyle: { color: t.pointer }, animation: false },
    backgroundColor: t.raised,
    borderColor: t.border,
    borderWidth: 1,
    transitionDuration: t.fast / 1000,
    extraCssText:
      'padding: var(--h-gap-sm) var(--h-control-px-sm); border-radius: var(--h-radius-md); box-shadow: var(--h-shadow-md); min-width: max-content;',
    formatter: (params: { dataIndex: number } | { dataIndex: number }[]) => {
      const at = Array.isArray(params) ? params[0]!.dataIndex : params.dataIndex
      const row: ChartDatum = props.data[at] ?? {}
      const title = props.indexFormat(row[props.index])
      if (donut)
        return tooltipContent(props, page, title, [
          { label: donut.label, value: format(numberOf(row[donut.key])), color: colorAt(at) },
        ])
      return tooltipContent(
        props,
        page,
        title,
        props.marks.flatMap((mark) =>
          mark.series.map((one) => ({
            label: one.label,
            value: format(numberOf(row[one.key])),
            color: one.color,
          })),
        ),
      )
    },
  }
  const common = {
    animationDuration: t.duration,
    animationDurationUpdate: t.duration,
    textStyle: { fontFamily: t.font, fontSize: t.small, color: t.text },
    tooltip: tooltip || { show: false },
  }
  if (donut)
    return {
      ...common,
      series: [
        {
          type: 'pie',
          radius: ['60%', '85%'],
          label: { show: false },
          labelLine: { show: false },
          emphasis: { scale: false },
          // ECharts draws zero-angle slices for an all-zero sum, with their borders showing, and
          // its empty ring only without rows: the ring alone, as the Unovis donut draws it.
          showEmptyCircle: true,
          emptyCircleStyle: { color: t.muted },
          itemStyle: { borderColor: t.surface, borderWidth: 1 },
          data: (props.data.some((row) => (numberOf(row[donut.key]) ?? 0) > 0)
            ? props.data
            : []
          ).map((row, at) => ({
            name: props.indexFormat(row[props.index]),
            value: numberOf(row[donut.key]) ?? null,
            itemStyle: { color: t.chart(colorAt(at)) },
          })),
        },
      ],
    }
  const label = { color: t.text, fontFamily: t.font, fontSize: t.small }
  return {
    ...common,
    grid: { left: t.gap, right: t.gap, top: t.gap, bottom: t.gap },
    xAxis: {
      type: 'category',
      data: props.data.map((row) => props.indexFormat(row[props.index])),
      axisLine: { lineStyle: { color: t.line } },
      axisTick: { lineStyle: { color: t.line }, alignWithLabel: true },
      axisLabel: { ...label, hideOverlap: true },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: { ...label, formatter: (value: number) => props.valueFormat(value) },
      splitLine: { lineStyle: { color: t.line } },
    },
    series: props.marks.flatMap((mark, at) => series(mark, at, props, t)),
  }
}

/** Draws the marks with ECharts' SVG renderer, in the theme's tokens. */
export default defineComponent({
  name: 'HChartECharts',
  props: {
    data: { type: Array as PropType<ChartRenderProps['data']>, required: true },
    index: { type: String, required: true },
    marks: { type: Array as PropType<ChartRenderProps['marks']>, required: true },
    tooltip: { type: Object as PropType<ChartRenderProps['tooltip']>, default: null },
    indexFormat: { type: Function as PropType<ChartRenderProps['indexFormat']>, required: true },
    valueFormat: { type: Function as PropType<ChartRenderProps['valueFormat']>, required: true },
  },
  setup(props) {
    const root = ref<HTMLElement>()
    const surface = ref<HTMLElement>()
    let chart: EChartsType | undefined
    let resize: ResizeObserver | undefined
    let mode: MutationObserver | undefined

    // ECharts holds resolved colors, so the last ones read are kept to tell a theme switch apart
    // from any other attribute change.
    let drawn = ''
    const draw = () => {
      if (!chart || !root.value) return
      const t = tokens(root.value)
      drawn = JSON.stringify(t)
      chart.setOption(option(props, t, root.value), { notMerge: true })
    }
    let pending = 0
    const recheck = (records: MutationRecord[]) => {
      if (
        pending ||
        !records.some((record) => counts(record) && record.target.contains(root.value ?? null))
      )
        return
      pending = requestAnimationFrame(() => {
        pending = 0
        if (root.value && JSON.stringify(tokens(root.value)) !== drawn) draw()
      })
    }

    // An inline style changes a token only through a custom property: an animated opacity or
    // transform on an ancestor must not reread the tokens every frame.
    const customProperties = (style: string | null) =>
      (style ?? '')
        .match(/--[\w-]+\s*:[^;]*/g)
        ?.map((one) => one.replace(/\s+/g, ''))
        .join(';') ?? ''
    const counts = (record: MutationRecord) =>
      record.attributeName !== 'style' ||
      customProperties(record.oldValue) !==
        customProperties((record.target as Element).getAttribute('style'))

    onMounted(() => {
      addBaseLook()
      chart = init(surface.value!, undefined, { renderer: 'svg' })
      draw()
      resize = new ResizeObserver(() => chart?.resize())
      resize.observe(surface.value!)
      // The mode and the theme switch on `html` or on any wrapper (a scoped theme, tokens.md).
      mode = new MutationObserver(recheck)
      mode.observe(document.documentElement, {
        attributes: true,
        subtree: true,
        attributeOldValue: true,
        attributeFilter: ['class', 'style', 'data-theme', 'data-heart-theme'],
      })
    })
    // One watcher, so props that change in one update draw once. Deep: rows may change in place,
    // and the screen-reader table follows them, so the plot must too.
    watch(
      () => [
        props.data,
        props.index,
        props.marks,
        props.tooltip,
        props.indexFormat,
        props.valueFormat,
      ],
      draw,
      { deep: true },
    )
    onBeforeUnmount(() => {
      cancelAnimationFrame(pending)
      resize?.disconnect()
      mode?.disconnect()
      chart?.dispose()
    })

    // Isolated: the tooltip's z-index must not escape the chart. The plot is left to right, as
    // its axes read.
    return () =>
      h(
        'div',
        {
          ref: root,
          'data-slot': 'chart-echarts',
          style: {
            position: 'relative',
            isolation: 'isolate',
            direction: 'ltr',
            width: '100%',
            height: '100%',
          },
        },
        [h('div', { ref: surface, style: { width: '100%', height: '100%' } })],
      )
  },
})
