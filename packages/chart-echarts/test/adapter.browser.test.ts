import { getInstanceByDom } from 'echarts/core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import { mountDemo, render, unmountAll } from '../../../apps/playground-vite/test/harness'
import {
  ChartBar,
  ChartContainer,
  ChartDonut,
  ChartLine,
  ChartTooltip,
  type ChartAdapter,
  type ChartDatum,
} from '../../../registry/ui/chart'
import { echartsAdapter } from '../src'

beforeEach(() => page.viewport(1280, 800))
afterEach(() => {
  unmountAll()
  document.documentElement.style.removeProperty('--h-duration-normal')
})

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
// ECharts draws over the motion token's duration; the playground's is well under this.
const drawn = () => wait(900)

// Any CSS color as `rgb(r, g, b)`, through a canvas, so tokens in `oklch()` compare with the
// colors ECharts writes.
function rgb(value: string) {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  context.fillStyle = value
  context.fillRect(0, 0, 1, 1)
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data
  return `rgb(${r}, ${g}, ${b})`
}
function token(name: string, within: Element = document.body) {
  const probe = document.createElement('span')
  probe.style.color = `var(--h-${name})`
  within.append(probe)
  const value = getComputedStyle(probe).color
  probe.remove()
  return rgb(value)
}
const paint = (element: Element, attribute: 'fill' | 'stroke') => {
  const value = element.getAttribute(attribute)
  return value && value !== 'none' && value !== 'transparent' ? rgb(value) : null
}

const plots = () => [...document.querySelectorAll<HTMLElement>('[data-slot="chart-plot"]')]
const paths = (root: Element) => [...root.querySelectorAll<SVGPathElement>('svg path')]
const filled = (root: Element, name: string) =>
  paths(root).filter((path) => paint(path, 'fill') === token(name))
const stroked = (root: Element, name: string) =>
  paths(root).filter(
    (path) => paint(path, 'stroke') === token(name) && paint(path, 'fill') === null,
  )
const texts = (root: Element) =>
  [...root.querySelectorAll<SVGTextElement>('svg text')].map((text) => text.textContent ?? '')
const tooltip = () => document.querySelector<HTMLElement>('[data-slot="chart-tooltip"]')

const euros = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'EUR',
  notation: 'compact',
}).format
const rows: ChartDatum[] = [
  { month: 'January', revenue: 120, costs: 80 },
  { month: 'February', revenue: 150, costs: 90 },
  { month: 'March', revenue: 90, costs: 110 },
  { month: 'April', revenue: 180, costs: 95 },
]

function mount(marks: () => ReturnType<typeof h>[], props: Record<string, unknown> = {}) {
  const data = ref<ChartDatum[]>(rows.map((row) => ({ ...row })))
  const root = render(() =>
    h(
      ChartContainer,
      {
        data: data.value,
        index: 'month',
        label: 'Revenue by month',
        adapter: echartsAdapter,
        ...props,
      },
      marks,
    ),
  )
  return { root, data }
}

// Points at the first row: its band's centre, halfway up the plot.
async function pointAtFirstRow(root: Element) {
  const svg = root.querySelector('svg')!
  const box = svg.getBoundingClientRect()
  const label = [...svg.querySelectorAll('text')].find((text) => text.textContent === 'January')!
  const at = label.getBoundingClientRect()
  await userEvent.hover(svg, {
    position: { x: Math.round(at.left + at.width / 2 - box.left), y: Math.round(box.height / 2) },
  })
}

describe('echarts adapter', () => {
  it('implements ChartAdapter', () => {
    // Type-checked: the package's adapter is the registry item's `ChartAdapter`.
    const adapter: ChartAdapter = echartsAdapter
    expect(adapter.name).toBe('echarts')
  })

  describe('chart demo', () => {
    it('draws the bar and line chart with the demo formats', async () => {
      await mountDemo('chart')
      await drawn()
      const [bars] = plots()
      expect(bars!.querySelector('[data-slot="chart-echarts"]')).not.toBeNull()
      expect(filled(bars!, 'chart-1')).toHaveLength(6)
      expect(stroked(bars!, 'chart-4')).toHaveLength(1)
      const labels = texts(bars!)
      for (const month of ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'])
        expect(labels).toContain(month)
      expect(labels).toContain('€40K')
    })

    it('draws the donut with one slice per row', async () => {
      await mountDemo('chart')
      await drawn()
      const donut = plots()[1]!
      for (const name of ['chart-1', 'chart-2', 'chart-3', 'chart-4'])
        expect(filled(donut, name)).toHaveLength(1)
    })
  })

  describe('chart-card demo', () => {
    it('draws each card chart, fitting a 375 px card without scrolling', async () => {
      await page.viewport(375, 800)
      await mountDemo('chart-card')
      await drawn()
      expect(plots().length).toBeGreaterThan(0)
      for (const plot of plots()) {
        expect(filled(plot, 'chart-1').length).toBeGreaterThan(0)
        const card = plot.closest('[data-slot="chart-card"]') ?? plot.parentElement!
        expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
      }
    })
  })

  describe('colors', () => {
    it('takes the demo colors from the chart tokens, donut slices in row order', async () => {
      await mountDemo('chart')
      await drawn()
      const [bars, donut] = plots()
      expect(filled(bars!, 'chart-1')).toHaveLength(6)
      expect(stroked(bars!, 'chart-4')).toHaveLength(1)
      const slices = paths(donut!)
        .map((path) => paint(path, 'fill'))
        .filter((fill) => fill !== null)
      expect(slices.slice(0, 4)).toEqual(
        ['chart-1', 'chart-2', 'chart-3', 'chart-4'].map((name) => token(name)),
      )
    })

    it('wraps a 7th series to chart-1', async () => {
      const keys = ['a', 'b', 'c', 'd', 'e', 'f', 'g']
      const { root } = mount(
        () => [h(ChartLine, { series: keys.map((key) => ({ key, label: key.toUpperCase() })) })],
        {
          data: rows.map((row, at) => ({
            ...row,
            ...Object.fromEntries(keys.map((k, i) => [k, at + i])),
          })),
        },
      )
      await drawn()
      expect(stroked(root, 'chart-1')).toHaveLength(2)
      for (const name of ['chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6'])
        expect(stroked(root, name)).toHaveLength(1)
    })

    it('draws axis labels in muted-foreground and grid lines in muted-hover', async () => {
      const { root } = mount(() => [
        h(ChartBar, { series: [{ key: 'revenue', label: 'Revenue' }] }),
      ])
      await drawn()
      const january = [...root.querySelectorAll('svg text')].find(
        (text) => text.textContent === 'January',
      )!
      expect(paint(january, 'fill')).toBe(token('muted-foreground'))
      expect(paths(root).some((path) => paint(path, 'stroke') === token('muted-hover'))).toBe(true)
    })
  })

  describe('dark mode', () => {
    it('redraws in the dark tokens when the mode switches', async () => {
      const { root } = mount(() => [
        h(ChartBar, { series: [{ key: 'revenue', label: 'Revenue' }] }),
      ])
      await drawn()
      const light = token('chart-1')
      document.documentElement.classList.add('dark')
      const dark = token('chart-1')
      expect(dark).not.toBe(light)
      await expect.poll(() => filled(root, 'chart-1').length).toBe(4)
    })
  })

  describe('tooltip', () => {
    it('shows the row and each series value where the pointer is', async () => {
      const { root } = mount(
        () => [
          h(ChartLine, {
            series: [
              { key: 'revenue', label: 'Revenue' },
              { key: 'costs', label: 'Costs' },
            ],
          }),
          h(ChartTooltip),
        ],
        { valueFormat: euros },
      )
      await drawn()
      await pointAtFirstRow(root)
      await expect.poll(() => tooltip()?.textContent ?? '').toContain('January')
      const text = tooltip()!.textContent
      expect(text).toContain('Revenue')
      expect(text).toContain('€120')
      expect(text).toContain('Costs')
      expect(text).toContain('€80')
    })

    it('sets its text at text-sm, line height included, as the Unovis tooltip does', async () => {
      const { root } = mount(() => [
        h(ChartLine, { series: [{ key: 'revenue', label: 'Revenue' }] }),
        h(ChartTooltip),
      ])
      await drawn()
      await pointAtFirstRow(root)
      await expect.poll(() => tooltip()?.textContent ?? '').toContain('January')
      const probe = document.createElement('span')
      probe.className = 'text-sm'
      document.body.append(probe)
      const { fontSize, lineHeight } = getComputedStyle(probe)
      probe.remove()
      // 14 px type on a 20 px line: Tailwind's text-sm.
      expect([fontSize, lineHeight]).toEqual(['14px', '20px'])
      const shown = getComputedStyle(tooltip()!)
      expect([shown.fontSize, shown.lineHeight]).toEqual([fontSize, lineHeight])
    })

    it('shows caller text as text, not HTML', async () => {
      const label = '<img src="x" data-injected>'
      const { root } = mount(() => [
        h(ChartLine, { series: [{ key: 'revenue', label }] }),
        h(ChartTooltip),
      ])
      await drawn()
      await pointAtFirstRow(root)
      await expect.poll(() => tooltip()?.textContent ?? '').toContain(label)
      expect(document.querySelector('[data-injected]')).toBeNull()
    })

    it('shows no tooltip without ChartTooltip', async () => {
      const { root } = mount(() => [h(ChartLine, { series: [{ key: 'revenue', label: 'R' }] })])
      await drawn()
      await pointAtFirstRow(root)
      await wait(300)
      expect(tooltip()).toBeNull()
    })
  })

  describe('motion', () => {
    const duration = (root: Element) => {
      const surface = root.querySelector<HTMLElement>('[data-slot="chart-echarts"] > div')!
      return getInstanceByDom(surface)!.getOption().animationDuration
    }

    it('draws over the duration-normal token', async () => {
      document.documentElement.style.setProperty('--h-duration-normal', '250ms')
      const { root } = mount(() => [h(ChartBar, { series: [{ key: 'revenue', label: 'R' }] })])
      await drawn()
      expect(duration(root)).toBe(250)
    })

    it('draws at once when the token is 0, as reduced motion sets it', async () => {
      document.documentElement.style.setProperty('--h-duration-normal', '0ms')
      const { root } = mount(() => [h(ChartBar, { series: [{ key: 'revenue', label: 'R' }] })])
      await wait(120)
      expect(duration(root)).toBe(0)
    })
  })

  describe('review round 1', () => {
    it("lets the caller's tooltip class win over the base look", async () => {
      const { root } = mount(() => [
        h(ChartLine, { series: [{ key: 'revenue', label: 'Revenue' }] }),
        h(ChartTooltip, { class: 'text-xs' }),
      ])
      await drawn()
      await pointAtFirstRow(root)
      await expect.poll(() => tooltip()?.textContent ?? '').toContain('January')
      const probe = document.createElement('span')
      probe.className = 'text-xs'
      document.body.append(probe)
      const small = getComputedStyle(probe).fontSize
      probe.remove()
      expect(getComputedStyle(tooltip()!).fontSize).toBe(small)
    })

    it('redraws when a scoped theme switches on a wrapper', async () => {
      const scope = ref<string | undefined>(undefined)
      const root = render(() =>
        h('div', { 'data-heart-theme': scope.value }, [
          h(
            ChartContainer,
            { data: rows, index: 'month', label: 'Revenue', adapter: echartsAdapter },
            () => [h(ChartBar, { series: [{ key: 'revenue', label: 'R' }] })],
          ),
        ]),
      )
      await drawn()
      const wrapper = root.firstElementChild!
      const before = token('chart-1', wrapper)
      scope.value = 'forest'
      await nextTick()
      const after = token('chart-1', wrapper)
      expect(after).not.toBe(before)
      await expect
        .poll(() => paths(root).filter((path) => paint(path, 'fill') === after).length)
        .toBe(4)
    })

    it('redraws when rows change in place', async () => {
      const { root, data } = mount(() => [
        h(ChartBar, { series: [{ key: 'revenue', label: 'R' }] }),
      ])
      await drawn()
      data.value.push({ month: 'May', revenue: 200, costs: 100 })
      await expect.poll(() => filled(root, 'chart-1').length).toBe(5)
    })

    it('draws an all-zero donut as an empty muted ring, without slices', async () => {
      const { root } = mount(
        () => [h(ChartDonut, { series: { key: 'orders', label: 'Orders' } })],
        {
          index: 'channel',
          data: [
            { channel: 'Web', orders: 0 },
            { channel: 'Store', orders: 0 },
            { channel: 'Phone', orders: 0 },
          ],
        },
      )
      await drawn()
      for (const name of ['chart-1', 'chart-2', 'chart-3'])
        expect(filled(root, name)).toHaveLength(0)
      expect(filled(root, 'muted').length).toBeGreaterThan(0)
    })

    it('shows markup in an index value and in a donut tooltip as text', async () => {
      const name = '<img src="x" data-injected>'
      const { root } = mount(
        () => [h(ChartDonut, { series: { key: 'revenue', label: name } }), h(ChartTooltip)],
        {
          data: [
            { month: name, revenue: 10 },
            { month: 'Other', revenue: 5 },
          ],
          indexFormat: String,
        },
      )
      await drawn()
      const slice = filled(root, 'chart-1')[0]!
      const box = slice.getBoundingClientRect()
      const svg = root.querySelector('svg')!
      const frame = svg.getBoundingClientRect()
      // The larger slice's ring passes through the middle of its bounding box's left edge.
      await userEvent.hover(svg, {
        position: {
          x: Math.round(box.left - frame.left + 4),
          y: Math.round(box.top + box.height / 2 - frame.top),
        },
      })
      await expect.poll(() => tooltip()?.textContent ?? '').toContain(name)
      expect(document.querySelector('[data-injected]')).toBeNull()
    })
  })

  describe('redraws', () => {
    const frame = () => new Promise((done) => requestAnimationFrame(done))
    const instance = (root: Element) =>
      getInstanceByDom(root.querySelector<HTMLElement>('[data-slot="chart-echarts"] > div')!)!

    it('draws once when the data is replaced, with a tooltip present', async () => {
      const { root, data } = mount(() => [
        h(ChartLine, { series: [{ key: 'revenue', label: 'Revenue' }] }),
        h(ChartTooltip),
      ])
      await drawn()
      const setOption = vi.spyOn(instance(root), 'setOption')
      data.value = rows.slice(0, 2)
      await nextTick()
      await frame()
      expect(setOption).toHaveBeenCalledTimes(1)
    })

    it('reads no tokens while an ancestor animates an inline style', async () => {
      const style = ref('')
      const root = render(() =>
        h('div', { style: style.value }, [
          h(
            ChartContainer,
            { data: rows, index: 'month', label: 'Revenue', adapter: echartsAdapter },
            () => [h(ChartBar, { series: [{ key: 'revenue', label: 'R' }] })],
          ),
        ]),
      )
      await drawn()
      const reads = vi.spyOn(window, 'getComputedStyle')
      for (let step = 1; step <= 5; step++) {
        style.value = `opacity: ${1 - step / 10}`
        await nextTick()
        await frame()
      }
      await frame()
      expect(reads).not.toHaveBeenCalled()
      reads.mockRestore()
      expect(filled(root, 'chart-1')).toHaveLength(4)
    })

    it('redraws when a wrapper sets a chart token inline', async () => {
      const style = ref('')
      const root = render(() =>
        h('div', { style: style.value }, [
          h(
            ChartContainer,
            { data: rows, index: 'month', label: 'Revenue', adapter: echartsAdapter },
            () => [h(ChartBar, { series: [{ key: 'revenue', label: 'R' }] })],
          ),
        ]),
      )
      await drawn()
      style.value = 'opacity: 0.9; --h-chart-1: rgb(1, 2, 3)'
      await expect
        .poll(() => paths(root).filter((path) => paint(path, 'fill') === 'rgb(1, 2, 3)').length)
        .toBe(4)
    })
  })

  describe('size and data', () => {
    it('follows the plot when its width changes', async () => {
      const width = ref('100%')
      const root = render(() =>
        h('div', { style: { width: width.value } }, [
          h(
            ChartContainer,
            { data: rows, index: 'month', label: 'Revenue', adapter: echartsAdapter },
            () => [h(ChartBar, { series: [{ key: 'revenue', label: 'R' }] })],
          ),
        ]),
      )
      await drawn()
      const svg = () => root.querySelector('svg')!
      const before = svg().getBoundingClientRect().width
      width.value = '50%'
      await nextTick()
      await expect
        .poll(() => Math.round(svg().getBoundingClientRect().width))
        .toBe(Math.round(before / 2))
    })

    it('redraws the marks when data changes', async () => {
      const { root, data } = mount(() => [
        h(ChartBar, { series: [{ key: 'revenue', label: 'R' }] }),
      ])
      await drawn()
      expect(filled(root, 'chart-1')).toHaveLength(4)
      data.value = rows.slice(0, 2)
      await expect.poll(() => filled(root, 'chart-1').length).toBe(2)
    })
  })
})
