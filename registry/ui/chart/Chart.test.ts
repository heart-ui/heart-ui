import { Area, Axis, Crosshair, Donut, GroupedBar, Line, StackedBar } from '@unovis/ts'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, ref, type PropType, type VNode } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { ChartCard } from '../../blocks/chart-card'
import {
  ChartArea,
  ChartBar,
  ChartContainer,
  ChartDonut,
  ChartLegend,
  ChartLine,
  ChartTooltip,
  type ChartAdapter,
  type ChartDatum,
  type ChartRenderProps,
  type ChartSeries,
} from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(() => {
  unmountAll()
  document.documentElement.removeAttribute('dir')
})

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
// Unovis draws after mount and animates its marks in.
const drawn = () => wait(900)

const rows: ChartDatum[] = [
  { month: 'January', revenue: 120, costs: 80 },
  { month: 'February', revenue: 150, costs: 90 },
  { month: 'March', revenue: 90, costs: 110 },
  { month: 'April', revenue: 180, costs: 95 },
]
const revenue: ChartSeries = { key: 'revenue', label: 'Revenue' }
const costs: ChartSeries = { key: 'costs', label: 'Costs' }
const euros = (value: number) => `€${value}`

function mount(
  marks: () => VNode[],
  props: Record<string, unknown> = {},
): { root: HTMLElement; data: ReturnType<typeof ref<ChartDatum[]>> } {
  const data = ref<ChartDatum[]>((props.data as ChartDatum[]) ?? rows)
  const root = render(() =>
    h(
      ChartContainer,
      { index: 'month', label: 'Revenue and costs', ...props, data: data.value },
      () => marks(),
    ),
  )
  return { root, data }
}

const all = (selector: string) => [...document.querySelectorAll<SVGElement>(selector)]
const byClass = (name: string) => all(`.${name}`)

// The computed value of a token in the current mode, in the browser's own color syntax.
function token(name: string, property: 'color' | 'fill' | 'stroke' = 'color') {
  const probe = document.createElement('span')
  probe.style.setProperty(property === 'color' ? 'color' : property, `var(--h-${name})`)
  document.body.append(probe)
  const value = getComputedStyle(probe).getPropertyValue(property === 'color' ? 'color' : property)
  probe.remove()
  return value
}
const color = (name: string) => token(name, 'color')
const fillOf = (element: Element | undefined) => {
  const probe = document.createElement('span')
  probe.style.color = getComputedStyle(element!).fill
  document.body.append(probe)
  const value = getComputedStyle(probe).color
  probe.remove()
  return value
}
const strokeOf = (element: Element | undefined) => {
  const probe = document.createElement('span')
  probe.style.color = getComputedStyle(element!).stroke
  document.body.append(probe)
  const value = getComputedStyle(probe).color
  probe.remove()
  return value
}

const plot = () => document.querySelector<HTMLElement>('[data-slot="chart-plot"]')!
const tooltipFrame = () =>
  document.querySelector<HTMLElement>('[data-slot="chart-tooltip"]')!.parentElement!

// Points at the first row's x position, inside the plot. That row sits on the plot's left
// edge, where a pointer a fraction of a unit outside shows no tooltip, and a label's centre
// moves with the font: aim at the tick's line, a step inward.
async function pointAtPlot() {
  const svg = plot().querySelector('svg')!
  const box = svg.getBoundingClientRect()
  const tick = byClass(Axis.selectors.tick)[0]!
  const line = (tick.querySelector('line') ?? tick).getBoundingClientRect()
  await userEvent.hover(svg, {
    position: {
      x: Math.ceil(line.left + line.width / 2 - box.left) + 2,
      y: Math.round(box.height / 2),
    },
  })
}

// Points inside a shape: a donut segment's box centre may fall in the hole or on another segment.
async function pointAt(shape: SVGGeometryElement) {
  const svg = shape.ownerSVGElement!
  const box = shape.getBBox()
  const matrix = shape.getScreenCTM()!
  const svgBox = svg.getBoundingClientRect()
  for (let fy = 0.1; fy < 1; fy += 0.1)
    for (let fx = 0.1; fx < 1; fx += 0.1) {
      const point = new DOMPoint(box.x + box.width * fx, box.y + box.height * fy)
      if (!shape.isPointInFill(point)) continue
      const screen = point.matrixTransform(matrix)
      await userEvent.hover(svg, {
        position: { x: Math.round(screen.x - svgBox.left), y: Math.round(screen.y - svgBox.top) },
      })
      return
    }
  throw new Error('No point inside the shape')
}

// Unovis orders donut segments in the DOM by size; d3 binds each one's row position.
const segments = () =>
  byClass(Donut.selectors.segment).sort(
    (a, b) =>
      (a as unknown as { __data__: { index: number } }).__data__.index -
      (b as unknown as { __data__: { index: number } }).__data__.index,
  )

describe('Chart', () => {
  describe('marks', () => {
    it('draws one line per series', async () => {
      mount(() => [h(ChartLine, { series: [revenue, costs] })])
      await drawn()
      expect(byClass(Line.selectors.linePath)).toHaveLength(2)
    })

    it('draws grouped bars, one per row and series', async () => {
      mount(() => [h(ChartBar, { series: [revenue, costs] })])
      await drawn()
      expect(byClass(GroupedBar.selectors.bar)).toHaveLength(8)
      expect(byClass(StackedBar.selectors.bar)).toHaveLength(0)
    })

    it('stacks bars with stacked', async () => {
      mount(() => [h(ChartBar, { series: [revenue, costs], stacked: true })])
      await drawn()
      expect(byClass(StackedBar.selectors.bar)).toHaveLength(8)
      expect(byClass(GroupedBar.selectors.bar)).toHaveLength(0)
    })

    it('draws one area per series', async () => {
      mount(() => [h(ChartArea, { series: [revenue, costs] })])
      await drawn()
      expect(byClass(Area.selectors.area)).toHaveLength(2)
    })

    it('draws a bar and a line on the same axes', async () => {
      mount(() => [h(ChartBar, { series: [revenue] }), h(ChartLine, { series: [costs] })])
      await drawn()
      expect(byClass(GroupedBar.selectors.bar)).toHaveLength(4)
      expect(byClass(Line.selectors.linePath)).toHaveLength(1)
      expect(plot().querySelectorAll('svg')).toHaveLength(1)
      // One x and one y axis, labelled by the formats.
      const ticks = byClass(Axis.selectors.tickLabel).map((tick) => tick.textContent)
      expect(ticks).toContain('January')
    })
  })

  describe('donut', () => {
    it('draws one segment per row, sized by the value', async () => {
      mount(() => [h(ChartDonut, { series: revenue })])
      await drawn()
      const shown = segments()
      expect(shown).toHaveLength(4)
      // April holds the largest share, March the smallest.
      const size = (segment: SVGElement) => (segment as SVGGraphicsElement).getBBox()
      const area = (segment: SVGElement) => size(segment).width * size(segment).height
      expect(area(shown[3]!)).toBeGreaterThan(area(shown[2]!))
    })
  })

  describe('colors', () => {
    const many: ChartSeries[] = Array.from({ length: 7 }, (_, at) => ({
      key: `s${at}`,
      label: `Series ${at + 1}`,
    }))
    const wide: ChartDatum[] = rows.map((row) =>
      Object.fromEntries([['month', row.month], ...many.map((s, at) => [s.key, at + 1])]),
    )

    it('takes chart-1 to chart-6 in order across marks and wraps the 7th', async () => {
      mount(() => [h(ChartLine, { series: many })], { data: wide })
      await drawn()
      const lines = byClass(Line.selectors.linePath)
      expect(lines.map(strokeOf)).toEqual([
        color('chart-1'),
        color('chart-2'),
        color('chart-3'),
        color('chart-4'),
        color('chart-5'),
        color('chart-6'),
        color('chart-1'),
      ])
    })

    it('continues the order from one mark to the next, and color pins a series', async () => {
      mount(() => [
        h(ChartBar, { series: [revenue] }),
        h(ChartLine, { series: [{ ...costs, color: 5 }] }),
      ])
      await drawn()
      expect(fillOf(byClass(GroupedBar.selectors.bar)[0])).toBe(color('chart-1'))
      expect(strokeOf(byClass(Line.selectors.linePath)[0])).toBe(color('chart-5'))
      unmountAll()
      mount(() => [h(ChartBar, { series: [revenue] }), h(ChartLine, { series: [costs] })])
      await drawn()
      expect(strokeOf(byClass(Line.selectors.linePath)[0])).toBe(color('chart-2'))
    })

    it('colors donut segments by row', async () => {
      mount(() => [h(ChartDonut, { series: revenue })])
      await drawn()
      expect(segments().map(fillOf)).toEqual([
        color('chart-1'),
        color('chart-2'),
        color('chart-3'),
        color('chart-4'),
      ])
    })

    it('uses the dark tokens in dark mode, and tokens for axes and grid', async () => {
      document.documentElement.classList.add('dark')
      mount(() => [h(ChartBar, { series: [revenue] })])
      await drawn()
      expect(color('chart-1')).not.toBe('')
      expect(fillOf(byClass(GroupedBar.selectors.bar)[0])).toBe(color('chart-1'))
      const label = byClass(Axis.selectors.tickLabel)[0]
      expect(fillOf(label)).toBe(color('muted-foreground'))
      const grid = document.querySelector(`.${Axis.selectors.grid} line`)!
      expect(strokeOf(grid)).toBe(color('muted-hover'))
      document.documentElement.classList.remove('dark')
      await nextTick()
      expect(fillOf(byClass(GroupedBar.selectors.bar)[0])).toBe(color('chart-1'))
    })
  })

  describe('legend', () => {
    it('lists each series with a swatch in its color', async () => {
      mount(() => [h(ChartLine, { series: [revenue, costs] }), h(ChartLegend)])
      await drawn()
      const items = [...document.querySelectorAll('[data-slot="chart-legend"] li')]
      expect(items.map((item) => item.textContent?.trim())).toEqual(['Revenue', 'Costs'])
      const swatches = items.map((item) =>
        item.querySelector<HTMLElement>('[data-slot="chart-legend-swatch"]')!,
      )
      expect(swatches.map((swatch) => getComputedStyle(swatch).backgroundColor)).toEqual([
        color('chart-1'),
        color('chart-2'),
      ])
      expect(page.getByRole('list').element()).toBeTruthy()
    })

    it('lists each row of a donut through indexFormat', async () => {
      mount(() => [h(ChartDonut, { series: revenue }), h(ChartLegend)], {
        indexFormat: (value: unknown) => String(value).slice(0, 3),
      })
      await drawn()
      const items = [...document.querySelectorAll('[data-slot="chart-legend"] li')]
      expect(items.map((item) => item.textContent?.trim())).toEqual(['Jan', 'Feb', 'Mar', 'Apr'])
    })
  })

  describe('tooltip', () => {
    it('shows the row and each series value where the pointer is', async () => {
      mount(() => [h(ChartLine, { series: [revenue, costs] }), h(ChartTooltip)], {
        valueFormat: euros,
      })
      await drawn()
      await pointAtPlot()
      await expect
        .poll(() => document.querySelector('[data-slot="chart-tooltip"]')?.textContent ?? '')
        .toContain('January')
      const tip = document.querySelector('[data-slot="chart-tooltip"]')!
      expect(tip.textContent).toContain('Revenue')
      expect(tip.textContent).toContain('€120')
      expect(tip.textContent).toContain('Costs')
      expect(tip.textContent).toContain('€80')
    })

    it('shows a donut segment name and value', async () => {
      mount(() => [h(ChartDonut, { series: revenue }), h(ChartTooltip)], { valueFormat: euros })
      await drawn()
      await pointAt(segments()[3] as SVGGeometryElement)
      await expect
        .poll(() => document.querySelector('[data-slot="chart-tooltip"]')?.textContent ?? '')
        .toContain('April')
      expect(document.querySelector('[data-slot="chart-tooltip"]')!.textContent).toContain('€180')
    })

    it('shows caller text as text, not HTML', async () => {
      const label = '<img src="x" data-injected>'
      mount(() => [h(ChartLine, { series: [{ key: 'revenue', label }] }), h(ChartTooltip)])
      await drawn()
      await pointAtPlot()
      await expect
        .poll(() => document.querySelector('[data-slot="chart-tooltip"]')?.textContent ?? '')
        .toContain(label)
      expect(document.querySelector('[data-injected]')).toBeNull()
    })

    it('shows no tooltip without ChartTooltip', async () => {
      mount(() => [h(ChartLine, { series: [revenue] })])
      await drawn()
      await pointAtPlot()
      await wait(300)
      expect(document.querySelector('[data-slot="chart-tooltip"]')).toBeNull()
    })
  })

  describe('text alternative', () => {
    it('is a figure named by label, the plot hidden and a table of the values', async () => {
      mount(() => [h(ChartBar, { series: [revenue, costs] })], { valueFormat: euros })
      await drawn()
      const figure = page.getByRole('figure', { name: 'Revenue and costs' }).element()
      expect(figure).toBeTruthy()
      expect(plot().getAttribute('aria-hidden')).toBe('true')
      const table = figure.querySelector('table')!
      expect(table).toBeTruthy()
      const headers = [...table.querySelectorAll('thead tr > *')].map((cell) =>
        cell.textContent?.trim(),
      )
      expect(headers).toEqual(['', 'Revenue', 'Costs'])
      const first = [...table.querySelectorAll('tbody tr')[0]!.children].map((cell) =>
        cell.textContent?.trim(),
      )
      expect(first).toEqual(['January', '€120', '€80'])
      expect(table.querySelector('tbody th')!.getAttribute('scope')).toBe('row')
      // Visually hidden, not hidden from screen readers.
      expect(table.closest('[aria-hidden]')).toBeNull()
      expect(table.getBoundingClientRect().width).toBeLessThanOrEqual(1)
    })

    it('lists each slice of a donut', async () => {
      mount(() => [h(ChartDonut, { series: revenue })], { valueFormat: euros })
      await drawn()
      const table = document.querySelector('figure table')!
      const cells = [...table.querySelectorAll('tbody tr')].map((row) =>
        [...row.children].map((cell) => cell.textContent?.trim()),
      )
      expect(cells).toEqual([
        ['January', '€120'],
        ['February', '€150'],
        ['March', '€90'],
        ['April', '€180'],
      ])
    })
  })

  describe('adapter', () => {
    it('renders the given adapter with the data, marks, tooltip and formats', async () => {
      let received: ChartRenderProps | undefined
      const Stub = defineComponent({
        props: {
          data: { type: Array as PropType<ChartRenderProps['data']>, required: true },
          index: { type: String, required: true },
          marks: { type: Array as PropType<ChartRenderProps['marks']>, required: true },
          tooltip: { type: Object as PropType<ChartRenderProps['tooltip']>, default: null },
          indexFormat: {
            type: Function as PropType<ChartRenderProps['indexFormat']>,
            required: true,
          },
          valueFormat: {
            type: Function as PropType<ChartRenderProps['valueFormat']>,
            required: true,
          },
        },
        setup(props) {
          return () => {
            received = props as ChartRenderProps
            return h('p', { 'data-stub': '' }, `${props.marks.length} marks`)
          }
        },
      })
      const adapter: ChartAdapter = { name: 'stub', component: Stub }
      mount(
        () => [
          h(ChartBar, { series: [revenue], stacked: true }),
          h(ChartLine, { series: [{ ...costs, color: 4 }] }),
          h(ChartTooltip),
        ],
        { adapter, valueFormat: euros },
      )
      await drawn()
      expect(document.querySelector('[data-stub]')!.textContent).toBe('2 marks')
      // Unovis adds an svg of pattern definitions to the page on import; none is in the chart.
      expect(document.querySelector('figure svg')).toBeNull()
      expect(received!.index).toBe('month')
      expect(received!.data).toEqual(rows)
      expect(received!.marks).toEqual([
        { kind: 'bar', stacked: true, series: [{ key: 'revenue', label: 'Revenue', color: 1 }] },
        { kind: 'line', stacked: false, series: [{ key: 'costs', label: 'Costs', color: 4 }] },
      ])
      expect(received!.tooltip).not.toBeNull()
      expect(received!.valueFormat(5)).toBe('€5')
      expect(received!.indexFormat('May')).toBe('May')
    })
  })

  describe('attributes', () => {
    it('merges class and forwards attributes on the root', async () => {
      const root = render(() =>
        h(
          ChartContainer,
          {
            data: rows,
            index: 'month',
            label: 'Revenue',
            class: 'mt-gap-md',
            'data-test': 'chart',
          },
          () => [h(ChartBar, { series: [revenue] })],
        ),
      )
      await drawn()
      const figure = root.querySelector('figure')!
      expect(figure.classList).toContain('mt-gap-md')
      expect(figure.dataset.test).toBe('chart')
    })

    it('redraws when the data changes', async () => {
      const { data } = mount(() => [h(ChartBar, { series: [revenue] })])
      await drawn()
      expect(byClass(GroupedBar.selectors.bar)).toHaveLength(4)
      data.value = rows.slice(0, 2)
      await drawn()
      expect(byClass(GroupedBar.selectors.bar)).toHaveLength(2)
      expect(document.querySelectorAll('figure tbody tr')).toHaveLength(2)
    })

    it('adds no dir attribute on a right-to-left page', async () => {
      document.documentElement.setAttribute('dir', 'rtl')
      mount(() => [h(ChartLine, { series: [revenue] }), h(ChartLegend), h(ChartTooltip)])
      await drawn()
      expect(document.querySelector('figure [dir], figure[dir]')).toBeNull()
    })
  })

  describe('chart card', () => {
    it('fits a 375 px card without scrolling and is named by its label', async () => {
      await page.viewport(375, 800)
      const root = render(() =>
        h(ChartCard, { title: 'Revenue', description: 'Last 4 months' }, () =>
          h(
            ChartContainer,
            { data: rows, index: 'month', label: 'Revenue by month', valueFormat: euros },
            () => [h(ChartBar, { series: [revenue] }), h(ChartTooltip)],
          ),
        ),
      )
      await drawn()
      const slot = root.querySelector<HTMLElement>('[data-slot="chart-card-chart"]')!
      expect(slot.scrollWidth - slot.clientWidth).toBeLessThanOrEqual(1)
      expect(slot.getAttribute('tabindex')).toBeNull()
      expect(page.getByRole('figure', { name: 'Revenue by month' }).element()).toBeTruthy()
      expect(byClass(GroupedBar.selectors.bar)).toHaveLength(4)
    })
  })

  describe('review round 1', () => {
    const tooltipBox = () =>
      document.querySelector<HTMLElement>('[data-slot="chart-tooltip"]')!.parentElement!
    // A token's computed value for any CSS property, in the browser's own syntax.
    function resolved(property: string, value: string) {
      const probe = document.createElement('div')
      probe.style.setProperty(property, value)
      document.body.append(probe)
      const result = getComputedStyle(probe).getPropertyValue(property)
      probe.remove()
      return result
    }
    const circles = () => byClass(Crosshair.selectors.circle)

    it('draws the crosshair circles in the series colors, stacked marks included', async () => {
      mount(() => [
        h(ChartBar, { series: [revenue] }),
        h(ChartLine, { series: [costs] }),
        h(ChartTooltip),
      ])
      await drawn()
      await pointAtPlot()
      await expect.poll(() => circles().length).toBe(2)
      expect(circles().map(fillOf).sort()).toEqual([color('chart-1'), color('chart-2')].sort())
      unmountAll()
      // Unovis puts stacked marks first; the line is the first mark here.
      mount(() => [
        h(ChartLine, { series: [costs] }),
        h(ChartBar, { series: [revenue], stacked: true }),
        h(ChartTooltip),
      ])
      await drawn()
      await pointAtPlot()
      await expect.poll(() => circles().length).toBe(2)
      const byY = circles().sort(
        (a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top,
      )
      // January: revenue 120 sits above costs 80.
      expect(fillOf(byY[0])).toBe(color('chart-2'))
      expect(fillOf(byY[1])).toBe(color('chart-1'))
    })

    it('keeps template order for colors, legend and table when a mark mounts again', async () => {
      const shown = ref(true)
      mount(() => [
        ...(shown.value ? [h(ChartBar, { series: [revenue] })] : []),
        h(ChartLine, { series: [costs] }),
        h(ChartLegend),
      ])
      await drawn()
      shown.value = false
      await drawn()
      shown.value = true
      await drawn()
      expect(fillOf(byClass(GroupedBar.selectors.bar)[0])).toBe(color('chart-1'))
      expect(strokeOf(byClass(Line.selectors.linePath)[0])).toBe(color('chart-2'))
      const items = [...document.querySelectorAll('[data-slot="chart-legend"] li')]
      expect(items.map((item) => item.textContent?.trim())).toEqual(['Revenue', 'Costs'])
      const headers = [...document.querySelectorAll('figure thead tr > *')].map((cell) =>
        cell.textContent?.trim(),
      )
      expect(headers).toEqual(['', 'Revenue', 'Costs'])
    })

    it('lists two series drawn from one field', async () => {
      const warn = vi.spyOn(console, 'warn')
      const label = ref('Trend')
      mount(() => [
        h(ChartBar, { series: [revenue] }),
        h(ChartLine, { series: [{ key: 'revenue', label: label.value }] }),
      ])
      await drawn()
      label.value = 'Average'
      await drawn()
      const headers = [...document.querySelectorAll('figure thead tr > *')].map((cell) =>
        cell.textContent?.trim(),
      )
      expect(headers).toEqual(['', 'Revenue', 'Average'])
      expect(warn.mock.calls.flat().join(' ')).not.toContain('Duplicate keys')
      warn.mockRestore()
    })

    it('draws in the motion token time, and at once when it is zero', async () => {
      mount(() => [h(ChartBar, { series: [revenue] })])
      // Past the 200 ms token, well short of Unovis's own 600 ms.
      await wait(350)
      const early = byClass(GroupedBar.selectors.bar).map(
        (bar) => bar.getBoundingClientRect().height,
      )
      await wait(700)
      const late = byClass(GroupedBar.selectors.bar).map(
        (bar) => bar.getBoundingClientRect().height,
      )
      expect(early).toEqual(late)
      unmountAll()
      document.documentElement.style.setProperty('--h-duration-normal', '0ms')
      try {
        mount(() => [h(ChartBar, { series: [revenue] })])
        await wait(120)
        const first = byClass(GroupedBar.selectors.bar).map(
          (bar) => bar.getBoundingClientRect().height,
        )
        await wait(700)
        expect(
          byClass(GroupedBar.selectors.bar).map((bar) => bar.getBoundingClientRect().height),
        ).toEqual(first)
      } finally {
        document.documentElement.style.removeProperty('--h-duration-normal')
      }
    })

    it('frames the tooltip with the popover tokens, inside the chart layer', async () => {
      mount(() => [h(ChartLine, { series: [revenue] }), h(ChartTooltip)])
      await drawn()
      await pointAtPlot()
      await expect.poll(() => document.querySelector('[data-slot="chart-tooltip"]')).toBeTruthy()
      const box = getComputedStyle(tooltipBox())
      expect(box.borderTopLeftRadius).toBe(resolved('border-top-left-radius', 'var(--h-radius-md)'))
      expect(box.boxShadow).toBe(resolved('box-shadow', 'var(--h-shadow-md)'))
      expect(box.paddingTop).toBe(resolved('padding-top', 'var(--h-gap-sm)'))
      expect(box.paddingInlineStart).toBe(resolved('padding-top', 'var(--h-control-px-sm)'))
      expect(box.transitionDuration).toBe(resolved('transition-duration', 'var(--h-duration-fast)'))
      expect(fillOf(tooltipBox())).toBeDefined()
      expect(box.backgroundColor).toBe(color('surface-raised'))
      // Unovis's own z-index stays inside the chart's stacking context.
      expect(
        getComputedStyle(document.querySelector('[data-slot="chart-unovis"]')!).isolation,
      ).toBe('isolate')
    })

    it('keeps the axes clear of the bars and the tooltip right to left on an RTL page', async () => {
      document.documentElement.setAttribute('dir', 'rtl')
      mount(() => [h(ChartBar, { series: [revenue] }), h(ChartTooltip)])
      await drawn()
      const firstBar = Math.min(
        ...byClass(GroupedBar.selectors.bar).map((bar) => bar.getBoundingClientRect().left),
      )
      const yLabels = document.querySelectorAll(
        `.${Axis.selectors.axis} .${Axis.selectors.tickLabel}`,
      )
      const rightmostY = Math.max(
        ...[...yLabels]
          .filter((label) => /\d/.test(label.textContent ?? ''))
          .map((label) => label.getBoundingClientRect().right),
      )
      expect(rightmostY).toBeLessThanOrEqual(firstBar)
      await pointAtPlot()
      await expect.poll(() => document.querySelector('[data-slot="chart-tooltip"]')).toBeTruthy()
      expect(
        getComputedStyle(document.querySelector('[data-slot="chart-tooltip"]')!).direction,
      ).toBe('rtl')
    })

    it('draws grouped bars square, axis text in the type scale, one swatch shape', async () => {
      mount(() => [h(ChartBar, { series: [revenue] }), h(ChartTooltip), h(ChartLegend)])
      await drawn()
      // Unovis draws every corner as an arc; a square one has radius 0.
      for (const bar of byClass(GroupedBar.selectors.bar)) {
        const radii = [...(bar.getAttribute('d') ?? '').matchAll(/[aA]\s*([\d.]+)/g)].map((arc) =>
          Number(arc[1]),
        )
        expect(radii.every((radius) => radius === 0)).toBe(true)
      }
      const tick = byClass(Axis.selectors.tickLabel)[0]!
      const textXs = resolved('font-size', 'var(--text-xs)')
      expect(textXs).not.toBe('')
      expect(getComputedStyle(tick).fontSize).toBe(textXs)
      await pointAtPlot()
      await expect.poll(() => document.querySelector('[data-slot="chart-tooltip"]')).toBeTruthy()
      const tipSwatch = document.querySelector<HTMLElement>(
        '[data-slot="chart-tooltip"] [data-slot="chart-legend-swatch"]',
      )!
      const legendSwatch = document.querySelector<HTMLElement>(
        '[data-slot="chart-legend"] [data-slot="chart-legend-swatch"]',
      )!
      const shape = (element: HTMLElement) => {
        const style = getComputedStyle(element)
        return [style.width, style.height, style.borderTopLeftRadius]
      }
      expect(shape(tipSwatch)).toEqual(shape(legendSwatch))
    })

    it('shows index values and donut labels in tooltips as text', async () => {
      const html = '<b data-injected>March</b>'
      mount(() => [h(ChartLine, { series: [revenue] }), h(ChartTooltip)], {
        data: rows.map((row, at) => (at === 0 ? { ...row, month: html } : row)),
      })
      await drawn()
      await pointAtPlot()
      await expect
        .poll(() => document.querySelector('[data-slot="chart-tooltip"]')?.textContent ?? '')
        .toContain(html)
      expect(document.querySelector('[data-injected]')).toBeNull()
      unmountAll()
      mount(() => [h(ChartDonut, { series: { key: 'revenue', label: html } }), h(ChartTooltip)], {
        data: rows.map((row, at) => (at === 3 ? { ...row, month: html } : row)),
      })
      await drawn()
      await pointAt(segments()[3] as SVGGeometryElement)
      await expect
        .poll(() => document.querySelector('[data-slot="chart-tooltip"]')?.textContent ?? '')
        .toContain(html)
      expect(document.querySelector('[data-injected]')).toBeNull()
    })
  })

  describe('review round 2', () => {
    it('keeps the crosshair colors and paint order when a mark mounts again', async () => {
      const shown = ref(true)
      mount(() => [
        ...(shown.value ? [h(ChartBar, { series: [revenue] })] : []),
        h(ChartLine, { series: [costs] }),
        h(ChartTooltip),
      ])
      await drawn()
      shown.value = false
      await drawn()
      shown.value = true
      await drawn()
      await pointAtPlot()
      await expect.poll(() => byClass(Crosshair.selectors.circle).length).toBe(2)
      const byY = byClass(Crosshair.selectors.circle).sort(
        (a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top,
      )
      // January: revenue 120 sits above costs 80.
      expect(fillOf(byY[0])).toBe(color('chart-1'))
      expect(fillOf(byY[1])).toBe(color('chart-2'))
      // The line, later in the template, paints over the bars.
      const bar = byClass(GroupedBar.selectors.bar)[0]!
      const line = byClass(Line.selectors.linePath)[0]!
      expect(bar.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })

    it('follows marks a keyed list reorders', async () => {
      const list = ref<ChartSeries[]>([revenue, costs])
      const lines = list.value.map((series) => [series])
      mount(() => [
        ...list.value.map((series) =>
          h(ChartLine, { key: series.key, series: lines.find(([s]) => s === series)! }),
        ),
        h(ChartLegend),
      ])
      await drawn()
      list.value = [costs, revenue]
      await drawn()
      const items = [...document.querySelectorAll('[data-slot="chart-legend"] li')]
      expect(items.map((item) => item.textContent?.trim())).toEqual(['Costs', 'Revenue'])
    })

    it('keeps the drawing inside a plot of fractional width', async () => {
      // 38.9453125% of the 1280 viewport is 498.5 units; Unovis rounds the svg's width up.
      const { root } = mount(() => [h(ChartBar, { series: [revenue] })], {
        class: 'ms-auto',
        style: { width: '38.9453125%' },
      })
      await drawn()
      expect(Number(root.querySelector('svg')!.getAttribute('width'))).toBeGreaterThan(
        plot().getBoundingClientRect().width,
      )
      expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth)
    })
  })

  describe('review round 3', () => {
    it('shows a tooltip wider than the plot whole', async () => {
      const long = (key: string, label: string): ChartSeries => ({ key, label })
      mount(
        () => [
          h(ChartLine, {
            series: [
              long('revenue', 'Revenue from every workspace in every region'),
              long('costs', 'Costs from every workspace in every region'),
            ],
          }),
          h(ChartTooltip),
        ],
        { style: { width: '15%' } },
      )
      await drawn()
      await pointAtPlot()
      await expect.poll(() => document.querySelector('[data-slot="chart-tooltip"]')).not.toBeNull()
      const box = tooltipFrame().getBoundingClientRect()
      expect(box.width).toBeGreaterThan(plot().getBoundingClientRect().width)
      // Nothing between the tooltip and the page clips it.
      const clips: string[] = []
      for (let at = tooltipFrame().parentElement; at; at = at.parentElement)
        if (getComputedStyle(at).overflow !== 'visible') clips.push(at.tagName)
      expect(clips).toEqual([])
    })

    it('keeps the screen-reader table inside the figure', async () => {
      // A table is never shorter than its rows, whatever height it is given.
      const year = Array.from({ length: 12 }, (_, at) => ({
        month: `M${at}`,
        revenue: at,
        costs: at,
      }))
      const { root } = mount(
        () => [h(ChartBar, { series: [revenue] }), h(ChartLine, { series: [costs] })],
        { data: year, style: { width: '15%' } },
      )
      await drawn()
      const figure = root.querySelector('figure')!
      expect(figure.scrollHeight).toBe(figure.clientHeight)
      expect(figure.scrollWidth).toBe(figure.clientWidth)
    })

    it('redraws new data without drawing a new chart', async () => {
      const { data } = mount(() => [h(ChartBar, { series: [revenue] })])
      await drawn()
      const svg = plot().querySelector('svg')
      data.value = rows.slice(0, 2)
      await drawn()
      expect(byClass(GroupedBar.selectors.bar)).toHaveLength(2)
      expect(plot().querySelector('svg')).toBe(svg)
    })
  })

  describe('axe', () => {
    it('reports no violations for each mark, with the legend', async () => {
      const cases: (() => VNode[])[] = [
        () => [h(ChartLine, { series: [revenue, costs] }), h(ChartLegend)],
        () => [h(ChartBar, { series: [revenue, costs], stacked: true }), h(ChartLegend)],
        () => [h(ChartArea, { series: [revenue, costs] }), h(ChartLegend)],
        () => [h(ChartDonut, { series: revenue }), h(ChartLegend)],
      ]
      for (const marks of cases) {
        mount(marks)
        await drawn()
        await expectNoAxeViolations()
        unmountAll()
      }
    })

    it('reports no violations with a tooltip shown and in dark mode', async () => {
      document.documentElement.classList.add('dark')
      mount(() => [h(ChartLine, { series: [revenue, costs] }), h(ChartTooltip), h(ChartLegend)])
      await drawn()
      await pointAtPlot()
      await expect.poll(() => document.querySelector('[data-slot="chart-tooltip"]')).toBeTruthy()
      await expectNoAxeViolations()
    })

    it.each(['light', 'dark'] as const)('reports no violations in the demo (%s)', async (mode) => {
      await mountDemo('chart', { mode })
      await drawn()
      await expectNoAxeViolations()
    })
  })
})
