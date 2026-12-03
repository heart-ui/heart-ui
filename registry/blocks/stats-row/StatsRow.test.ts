import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { StatsRow, type StatsRowStat } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

const pause = () => new Promise((resolve) => setTimeout(resolve, 100))

const stats: StatsRowStat[] = [
  {
    id: 'revenue',
    label: 'Revenue',
    value: '€48,210',
    change: '+12.4%',
    trend: 'positive',
    description: 'vs last month',
  },
  { id: 'customers', label: 'Active customers', value: '1,284', change: '+3.1%' },
  { id: 'orders', label: 'Orders', value: '342', change: '-4.6%', trend: 'negative' },
  { id: 'churn', label: 'Churn', value: '2.3%', change: '0%', trend: 'neutral' },
]

function renderRow(props: Record<string, unknown> = {}) {
  render(() => h(StatsRow, { stats, ...props }))
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="stats-row"]')!
const cards = () => [...root().querySelectorAll<HTMLElement>('[data-slot="stats-row-stat"]')]
const badge = (card: Element) => card.querySelector<HTMLElement>('[data-slot="badge"]')
const status = () => root().querySelector<HTMLElement>('[data-slot="stats-row-loading"]')!
const columns = () => new Set(cards().map((card) => Math.round(box(card).left))).size
const rowsOf = () => new Set(cards().map((card) => Math.round(box(card).top))).size

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('StatsRow', () => {
  describe('content', () => {
    it('shows each stat in its own card in a named group, in order', async () => {
      renderRow()
      await settle()
      const group = page.getByRole('group', { name: 'Key figures' }).element()
      expect(group).toBe(root())
      expect(page.getByRole('listitem').elements()).toHaveLength(4)
      expect(
        cards().map((card) =>
          card.querySelector('[data-slot="stats-row-label"]')!.textContent!.trim(),
        ),
      ).toEqual(['Revenue', 'Active customers', 'Orders', 'Churn'])
    })

    it('shows the label, then the value, then the change and its description', async () => {
      renderRow()
      await settle()
      const card = cards()[0]!
      const label = card.querySelector('[data-slot="stats-row-label"]')!
      const value = card.querySelector('[data-slot="stats-row-value"]')!
      expect(value.textContent!.trim()).toBe('€48,210')
      expect(box(value).top).toBeGreaterThanOrEqual(box(label).bottom - 0.5)
      expect(badge(card)!.textContent).toContain('+12.4%')
      expect(box(badge(card)!).top).toBeGreaterThanOrEqual(box(value).bottom - 0.5)
      expect(card.textContent).toContain('vs last month')
    })

    it('renders no badge or description for a stat without them', async () => {
      renderRow({ stats: [{ id: 'a', label: 'Orders', value: '0' }] })
      await settle()
      expect(badge(cards()[0]!)).toBeNull()
      expect(cards()[0]!.querySelector('[data-slot="stats-row-description"]')).toBeNull()
    })

    it('renders no list when there are no stats', async () => {
      renderRow({ stats: [] })
      await settle()
      expect(root().querySelector('ul')).toBeNull()
      expect(page.getByRole('list').query()).toBeNull()
    })

    it('renames the group by groupLabel', async () => {
      renderRow({ groupLabel: 'Kennzahlen' })
      await settle()
      expect(page.getByRole('group', { name: 'Kennzahlen' }).element()).toBe(root())
    })
  })

  describe('trend', () => {
    it('makes a positive change a success badge read as improved', async () => {
      renderRow()
      await settle()
      const change = badge(cards()[0]!)!
      expect(change.className).toMatch(/bg-success-subtle/)
      expect(change.querySelector('.sr-only')!.textContent!.trim()).toBe('Improved')
    })

    it('makes a negative change a danger badge read as worsened', async () => {
      renderRow()
      await settle()
      const change = badge(cards()[2]!)!
      expect(change.className).toMatch(/bg-danger-subtle/)
      expect(change.querySelector('.sr-only')!.textContent!.trim()).toBe('Worsened')
    })

    it('makes a neutral change, or one with no trend, a neutral badge with no words', async () => {
      renderRow()
      await settle()
      for (const card of [cards()[1]!, cards()[3]!]) {
        expect(badge(card)!.className).toMatch(/bg-muted/)
        expect(badge(card)!.querySelector('.sr-only')).toBeNull()
      }
    })

    it('renames the trend words by prop', async () => {
      renderRow({ positiveLabel: 'Better', negativeLabel: 'Worse' })
      await settle()
      expect(badge(cards()[0]!)!.textContent).toContain('Better')
      expect(badge(cards()[2]!)!.textContent).toContain('Worse')
    })

    it('marks good and bad news with different icons too, not by colour alone', async () => {
      renderRow()
      await settle()
      const icon = (card: Element) =>
        badge(card)!.querySelector('[data-slot="leading"][aria-hidden="true"] svg')
      const good = icon(cards()[0]!)
      const bad = icon(cards()[2]!)
      expect(good).not.toBeNull()
      expect(bad).not.toBeNull()
      expect(good!.innerHTML).not.toBe(bad!.innerHTML)
      expect(icon(cards()[1]!)).toBeNull()
      expect(icon(cards()[3]!)).toBeNull()
      // The words are still read once: the icon is hidden from screen readers.
      expect(badge(cards()[0]!)!.querySelectorAll('.sr-only')).toHaveLength(1)
    })

    it('treats a trend it does not know as neutral', async () => {
      renderRow({
        stats: [{ id: 'a', label: 'Orders', value: '1', change: '+1%', trend: 'constructor' }],
      })
      await settle()
      expect(badge(cards()[0]!)!.className).toMatch(/bg-muted/)
      expect(badge(cards()[0]!)!.querySelector('.sr-only')).toBeNull()
    })
  })

  describe('columns', () => {
    it('has two columns at 375 and 768 px', async () => {
      for (const width of [375, 768]) {
        await page.viewport(width, 800)
        renderRow()
        await settle()
        expect(columns()).toBe(2)
        expect(rowsOf()).toBe(2)
        unmountAll()
      }
    })

    it('has one column per stat up to four at 1280 px', async () => {
      for (const count of [2, 3, 4]) {
        renderRow({ stats: stats.slice(0, count) })
        await settle()
        expect(columns()).toBe(count)
        expect(rowsOf()).toBe(1)
        const row = box(root())
        expect(box(cards().at(-1)!).right).toBeCloseTo(row.right, 0)
        unmountAll()
      }
    })

    it('wraps a fifth stat onto a new row at 1280 px', async () => {
      renderRow({ stats: [...stats, { id: 'refunds', label: 'Refunds', value: '12' }] })
      await settle()
      expect(columns()).toBe(4)
      expect(rowsOf()).toBe(2)
      expect(box(cards()[4]!).width).toBeCloseTo(box(cards()[0]!).width, 0)
    })

    it('lets a single stat fill the row at every width', async () => {
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        renderRow({ stats: stats.slice(0, 1) })
        await settle()
        expect(box(cards()[0]!).width).toBeCloseTo(box(root()).width, 0)
        unmountAll()
      }
    })

    it('lets the last of an odd number of stats fill its row below 1024 px', async () => {
      for (const width of [375, 768]) {
        await page.viewport(width, 800)
        renderRow({ stats: stats.slice(0, 3) })
        await settle()
        expect(box(cards()[2]!).width).toBeCloseTo(box(root()).width, 0)
        expect(box(cards()[0]!).width).toBeLessThan(box(root()).width / 2)
        unmountAll()
      }
    })
  })

  describe('loading', () => {
    it('shows a hidden skeleton card per stat, or four with none, and no stats', async () => {
      renderRow({ stats: stats.slice(0, 2), loading: true })
      await settle()
      const busy = root().querySelector('[data-slot="stats-row-skeleton"]')!
      expect(busy.getAttribute('aria-hidden')).toBe('true')
      expect(busy.querySelectorAll('li')).toHaveLength(2)
      expect(busy.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThanOrEqual(2)
      expect(cards()).toHaveLength(0)
      expect(root().textContent).not.toContain('Revenue')
      unmountAll()
      renderRow({ stats: [], loading: true })
      await settle()
      expect(root().querySelectorAll('[data-slot="stats-row-skeleton"] li')).toHaveLength(4)
    })

    it('puts no busy element around the loading status, which may hide its words', async () => {
      renderRow({ loading: true })
      await settle()
      expect(status().closest('[aria-busy="true"]')).toBeNull()
      expect(root().querySelector('[aria-busy]')).toBeNull()
    })

    it('fills the loading status after a painted frame, and renames it by prop', async () => {
      renderRow({ loading: true, loadingLabel: 'Fetching' })
      expect(status().getAttribute('role')).toBe('status')
      expect(status().textContent!.trim()).toBe('')
      await nextTick()
      await new Promise((done) => requestAnimationFrame(done))
      expect(status().textContent!.trim()).toBe('')
      await pause()
      expect(status().textContent!.trim()).toBe('Fetching')
      unmountAll()
      renderRow({ loading: true })
      await settle()
      await pause()
      expect(status().textContent!.trim()).toBe('Loading stats')
    })

    it('keeps the loading status mounted, so a reload is announced', async () => {
      const loading = ref(false)
      render(() => h(StatsRow, { stats, loading: loading.value }))
      await settle()
      await pause()
      const first = status()
      expect(first.textContent!.trim()).toBe('')
      loading.value = true
      await settle()
      expect(status()).toBe(first)
      expect(first.textContent!.trim()).toBe('Loading stats')
    })
  })

  describe('error', () => {
    it('throws nothing when the row unmounts just after focus leaves the window', async () => {
      const shown = ref(true)
      const failed = ref(true)
      render(() =>
        shown.value
          ? h(StatsRow, { stats, error: failed.value, onRetry: () => (failed.value = false) })
          : h('p', 'Gone'),
      )
      await settle()
      ;(page.getByRole('button', { name: 'Try again' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      const errors: unknown[] = []
      const onError = (event: ErrorEvent) => {
        errors.push(event.error)
        event.preventDefault()
      }
      window.addEventListener('error', onError)
      root().dispatchEvent(new FocusEvent('focusout', { relatedTarget: null, bubbles: true }))
      shown.value = false
      await settle()
      await pause()
      window.removeEventListener('error', onError)
      expect(errors).toEqual([])
    })

    it('shows a danger alert and a retry button that emits retry', async () => {
      const onRetry = vi.fn()
      renderRow({ error: true, onRetry })
      await settle()
      expect(page.getByRole('alert').element().textContent).toContain("Stats couldn't load")
      expect(cards()).toHaveLength(0)
      await userEvent.click(page.getByRole('button', { name: 'Try again' }).element())
      expect(onRetry).toHaveBeenCalledTimes(1)
    })

    it('renames the error and retry by prop', async () => {
      renderRow({ error: true, errorLabel: 'Kaputt', retryLabel: 'Nochmal' })
      await settle()
      expect(page.getByRole('alert').element().textContent).toContain('Kaputt')
      expect(page.getByRole('button', { name: 'Nochmal' }).element()).toBeTruthy()
    })

    it('moves focus to the group with a ring when retry removes the button', async () => {
      const failed = ref(true)
      render(() =>
        h(StatsRow, {
          stats,
          error: failed.value,
          loading: !failed.value,
          onRetry: () => (failed.value = false),
        }),
      )
      await settle()
      ;(page.getByRole('button', { name: 'Try again' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(root())
      expect(root().matches(':focus-visible')).toBe(true)
      expect(getComputedStyle(root()).boxShadow).not.toBe('none')
    })

    it('stops the group being focusable once focus leaves it', async () => {
      const failed = ref(true)
      render(() =>
        h('div', [
          h(StatsRow, {
            stats,
            error: failed.value,
            onRetry: () => (failed.value = false),
          }),
          h('button', 'After'),
        ]),
      )
      await settle()
      ;(page.getByRole('button', { name: 'Try again' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(root())
      await userEvent.keyboard('{Tab}')
      await settle()
      expect(document.activeElement).toBe(page.getByRole('button', { name: 'After' }).element())
      expect(root().hasAttribute('tabindex')).toBe(false)
    })

    it('stays focusable while focus leaves only the window', async () => {
      const failed = ref(true)
      render(() =>
        h(StatsRow, {
          stats,
          error: failed.value,
          onRetry: () => (failed.value = false),
        }),
      )
      await settle()
      ;(page.getByRole('button', { name: 'Try again' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(root())
      // A window switch blurs the focused element with no new target, and focus stays on it.
      root().dispatchEvent(new FocusEvent('blur', { relatedTarget: null }))
      root().dispatchEvent(new FocusEvent('focusout', { relatedTarget: null, bubbles: true }))
      await settle()
      expect(document.activeElement).toBe(root())
      expect(root().getAttribute('tabindex')).toBe('-1')
    })

    it('moves no focus when the error clears while focus is elsewhere', async () => {
      const failed = ref(true)
      render(() =>
        h('div', [h(StatsRow, { stats, error: failed.value }), h('button', 'Elsewhere')]),
      )
      await settle()
      const elsewhere = page.getByRole('button', { name: 'Elsewhere' }).element() as HTMLElement
      elsewhere.focus()
      failed.value = false
      await settle()
      expect(document.activeElement).toBe(elsewhere)
      expect(root().hasAttribute('tabindex')).toBe(false)
    })
  })

  describe('long content', () => {
    const long: StatsRowStat[] = [
      {
        id: 'arpu',
        label: 'Average revenue per active customer across every workspace this quarter',
        value: '€1,234,567,890',
        change: '+1,204.5%',
        trend: 'positive',
        description: 'compared with the same quarter of the previous financial year',
      },
      ...stats,
    ]

    it('wraps long labels, values and descriptions inside their card', async () => {
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        renderRow({ stats: long })
        await settle()
        for (const card of cards()) {
          expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth + 1)
          expect(box(card).right).toBeLessThanOrEqual(box(root()).right + 0.5)
        }
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('makes the retry button at least control-md tall at 375 px', async () => {
      await page.viewport(375, 800)
      renderRow({ error: true })
      await settle()
      const min = length('var(--spacing-control-md)')
      expect(
        box(page.getByRole('button', { name: 'Try again' }).element()).height,
      ).toBeGreaterThanOrEqual(min - 0.5)
    })

    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'empty', 'loading', 'error', 'long']) {
        await mountDemo('stats-row', { state })
        await settle()
        expect(root()).toBeTruthy()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })
  })

  describe('axe', () => {
    const states = ['default', 'empty', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('stats-row', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('stats-row', { state })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })
  })
})
