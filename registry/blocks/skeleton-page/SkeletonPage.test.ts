import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h, nextTick } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { StatsRow } from '../stats-row'
import { SkeletonPage } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

const variants = ['list', 'detail', 'dashboard', 'form'] as const

function renderPage(props: Record<string, unknown> = {}) {
  render(() => h(SkeletonPage, props))
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="skeleton-page"]')!
const part = (name: string) => root().querySelector<HTMLElement>(`[data-slot="${name}"]`)
const parts = (name: string) => [...root().querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)]
const status = () => root().querySelector<HTMLElement>('[role="status"]')!

function token(name: string) {
  const probe = document.createElement('div')
  probe.style.width = `var(--h-${name})`
  document.body.append(probe)
  const value = box(probe).width
  probe.remove()
  return value
}

describe('SkeletonPage', () => {
  describe('header', () => {
    it('draws a title bar above a shorter description bar, section-gap above the content', async () => {
      renderPage()
      await settle()
      const header = part('skeleton-page-header')!
      const [title, description] = header.querySelectorAll('[data-slot="skeleton"]')
      expect(title && description).toBeTruthy()
      expect(box(description!).top).toBeGreaterThanOrEqual(box(title!).bottom - 0.5)
      expect(box(title!).height).toBeGreaterThan(box(description!).height)
      // The title bar is as tall as page-header's title line.
      const heading = document.createElement('h1')
      heading.className = 'text-2xl font-semibold'
      heading.textContent = 'Orders'
      document.body.append(heading)
      expect(box(title!).height).toBeCloseTo(box(heading).height, 0)
      heading.remove()
      const content = part('skeleton-page-content')!
      expect(box(content).top - box(header).bottom).toBeCloseTo(token('section-gap'), 0)
    })

    it('has no text but the status, and nothing that takes focus', async () => {
      renderPage({ variant: 'form' })
      await settle()
      expect(root().dataset.slot).toBe('skeleton-page')
      expect(root().textContent!.trim()).toBe(status().textContent!.trim())
      for (const shape of parts('skeleton'))
        expect(shape.closest('[aria-hidden="true"]')).toBeTruthy()
      expect(
        root().querySelector('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])'),
      ).toBeNull()
    })
  })

  describe('variants', () => {
    // A real table row, to measure what the row shapes stand in for.
    function renderTable() {
      const host = render(() =>
        h(Table, () => [
          h(TableHeader, () => h(TableRow, () => h(TableHead, () => 'Name'))),
          h(TableBody, () => h(TableRow, () => h(TableCell, () => 'Ada Lovelace'))),
        ]),
      )
      return host
    }

    it('draws a search bar, then stacked table rows as tall as a real row, by default', async () => {
      const host = renderTable()
      await settle()
      const [header, body] = [...host.querySelectorAll('tr')].map((row) => box(row).height)
      unmountAll()
      renderPage()
      await settle()
      expect(part('skeleton-page-content')!.dataset.variant).toBe('list')
      const search = part('skeleton-page-filters')!.querySelector('[data-slot="skeleton"]')!
      expect(box(search).height).toBeCloseTo(token('control-md'), 0)
      const rows = parts('skeleton-page-row')
      expect(rows).toHaveLength(7)
      expect(box(rows[0]!).top).toBeGreaterThanOrEqual(box(search).bottom - 0.5)
      rows.forEach((row, at) => {
        expect(Math.abs(box(row).height - (at === 0 ? header! : body!))).toBeLessThanOrEqual(1)
        if (at > 0) expect(Math.abs(box(row).top - box(rows[at - 1]!).bottom)).toBeLessThan(0.5)
        const cells = [...row.querySelectorAll('[data-slot="skeleton"]')]
        expect(cells).toHaveLength(4)
        expect(new Set(cells.map((cell) => Math.round(box(cell).top))).size).toBe(1)
      })
    })

    it.each(['detail', 'dashboard'] as const)(
      'draws four %s summary items above main and aside, main holding table rows',
      async (variant) => {
        await page.viewport(1280, 800)
        renderPage({ variant })
        await settle()
        const items = parts('skeleton-page-summary-item')
        expect(items).toHaveLength(4)
        expect(new Set(items.map((item) => Math.round(box(item).top))).size).toBe(1)
        const main = part('skeleton-page-main')!
        const aside = part('skeleton-page-aside')!
        expect(box(main).top).toBeGreaterThanOrEqual(box(items[0]!).bottom - 0.5)
        expect(Math.round(box(main).top)).toBe(Math.round(box(aside).top))
        expect(box(aside).left).toBeGreaterThan(box(main).right - 0.5)
        expect(box(main).width).toBeGreaterThan(box(aside).width * 1.8)
        expect(main.querySelectorAll('[data-slot="skeleton-page-row"]')).toHaveLength(7)
        unmountAll()

        await page.viewport(768, 800)
        renderPage({ variant })
        await settle()
        const narrow = parts('skeleton-page-summary-item')
        expect(new Set(narrow.map((item) => Math.round(box(item).top))).size).toBe(2)
        expect(box(part('skeleton-page-aside')!).top).toBeGreaterThanOrEqual(
          box(part('skeleton-page-main')!).bottom - 0.5,
        )
      },
    )

    it('puts the detail summary fields in one card, one per row at 375 px', async () => {
      await page.viewport(375, 800)
      renderPage({ variant: 'detail' })
      await settle()
      const summary = part('skeleton-page-summary')!
      const items = parts('skeleton-page-summary-item')
      for (const item of items) expect(summary.contains(item)).toBe(true)
      expect(new Set(items.map((item) => Math.round(box(item).top))).size).toBe(4)
    })

    it('draws dashboard stat cards as tall as loaded stats-row cards', async () => {
      const stats = ['Revenue', 'Orders', 'Customers', 'Refunds'].map((label, at) => ({
        id: label,
        label,
        value: `${1284 + at}`,
        change: '+12.4%',
        trend: 'positive' as const,
      }))
      render(() => h(StatsRow, { stats }))
      await settle()
      const card =
        document.querySelector(
          '[data-slot="stats-row"] li, [data-slot="stats-row"] [data-slot="card"]',
        ) ?? document.querySelector('li')!
      const height = box(card).height
      unmountAll()
      renderPage({ variant: 'dashboard' })
      await settle()
      const items = parts('skeleton-page-summary-item')
      expect(items).toHaveLength(4)
      for (const item of items) expect(Math.abs(box(item).height - height)).toBeLessThanOrEqual(1)
      expect(part('skeleton-page-summary')).toBeNull()
    })

    it('caps the whole form page at content-narrow, the action section-gap below the fields', async () => {
      renderPage({ variant: 'form' })
      await settle()
      expect(part('skeleton-page-content')!.dataset.variant).toBe('form')
      expect(box(root()).width).toBeCloseTo(token('content-narrow'), 0)
      const fields = parts('skeleton-page-field')
      expect(fields).toHaveLength(4)
      for (const field of fields) {
        const [label, control] = field.querySelectorAll('[data-slot="skeleton"]')
        expect(box(control!).top).toBeGreaterThanOrEqual(box(label!).bottom - 0.5)
        expect(box(control!).height).toBeCloseTo(token('control-md'), 0)
      }
      const footer = part('skeleton-page-footer')!
      const action = footer.querySelector('[data-slot="skeleton"]')!
      expect(box(footer).top - box(fields.at(-1)!).bottom).toBeCloseTo(token('section-gap'), 0)
      expect(box(action).right).toBeCloseTo(box(root()).right, 0)
      expect(box(action).width).toBeLessThan(box(root()).width)
    })
  })

  describe('status', () => {
    it('mounts the status empty, then fills it with the loading label after a frame', async () => {
      renderPage()
      await nextTick()
      expect(status().textContent!.trim()).toBe('')
      await settle()
      expect(status().textContent!.trim()).toBe('Loading')
    })

    it('says the loadingLabel given', async () => {
      renderPage({ loadingLabel: 'Loading orders' })
      await settle()
      expect(status().textContent!.trim()).toBe('Loading orders')
    })

    it('keeps aria-busy off the status and its ancestors, and its text inside the block', async () => {
      renderPage()
      await settle()
      expect(status().closest('[aria-busy]')).toBeNull()
      expect(getComputedStyle(root()).position).not.toBe('static')
    })
  })

  describe('attributes', () => {
    it('passes attributes to the root and merges class last', async () => {
      renderPage({ id: 'orders-loading', class: 'gap-gap-sm' })
      await settle()
      expect(root().id).toBe('orders-loading')
      expect(root().classList.contains('gap-gap-sm')).toBe(true)
      expect(root().classList.contains('gap-section-gap')).toBe(false)
    })
  })

  describe('responsive', () => {
    it('never scrolls sideways in any variant at 375, 768 and 1280 px', async () => {
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        for (const variant of variants) {
          renderPage({ variant })
          await settle()
          expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth + 1)
          expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
          unmountAll()
        }
      }
    })

    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'empty', 'loading', 'error']) {
        await mountDemo('skeleton-page', { state })
        await settle()
        const shown =
          state === 'error'
            ? '[role="alert"]'
            : state === 'loading'
              ? '[data-slot="skeleton-page"]'
              : state === 'empty'
                ? '[data-slot="first-run-state"]'
                : 'table'
        expect(document.querySelector(shown)).toBeTruthy()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })
  })

  describe('axe', () => {
    const states = ['default', 'empty', 'loading', 'error'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('skeleton-page', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('skeleton-page', { state })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })

    it('reports no violations in each variant', async () => {
      for (const variant of variants) {
        renderPage({ variant })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })
  })
})
