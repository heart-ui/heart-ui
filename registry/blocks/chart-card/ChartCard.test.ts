import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { ChartCard } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

const pause = () => new Promise((resolve) => setTimeout(resolve, 100))

const slots = {
  default: () => h('p', { 'data-testid': 'chart' }, 'The chart'),
  actions: () => h('button', 'Export'),
  emptyActions: () => h('button', 'Create a quote'),
}

function renderCard(props: Record<string, unknown> = {}) {
  render(() =>
    h(ChartCard, { title: 'Revenue', description: 'Last 12 months, in euros', ...props }, slots),
  )
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="chart-card"]')!
const heading = () => root().querySelector<HTMLElement>('[data-slot="chart-card-title"]')!
const chart = () => root().querySelector('[data-testid="chart"]')
const status = () => root().querySelector<HTMLElement>('[data-slot="chart-card-loading"]')!
const skeleton = () => root().querySelector<HTMLElement>('[data-slot="chart-card-skeleton"]')

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('ChartCard', () => {
  describe('content', () => {
    it('is a region named by its title, an h2 by default', async () => {
      renderCard()
      await settle()
      expect(page.getByRole('region', { name: 'Revenue' }).element()).toBe(root())
      expect(heading().tagName).toBe('H2')
      expect(page.getByRole('heading', { level: 2, name: 'Revenue' }).element()).toBe(heading())
    })

    it('sets the heading level by headingLevel', async () => {
      renderCard({ headingLevel: 3 })
      await settle()
      expect(heading().tagName).toBe('H3')
    })

    it('shows the description under the title, the actions beside them, the chart below', async () => {
      renderCard()
      await settle()
      const description = root().querySelector('[data-slot="chart-card-description"]')!
      expect(description.textContent!.trim()).toBe('Last 12 months, in euros')
      expect(box(description).top).toBeGreaterThanOrEqual(box(heading()).bottom - 0.5)
      const actions = page.getByRole('button', { name: 'Export' }).element()
      expect(box(actions).left).toBeGreaterThan(box(heading()).right)
      expect(chart()).not.toBeNull()
      expect(box(chart()!).top).toBeGreaterThanOrEqual(box(description).bottom - 0.5)
    })

    it('renders no description when none is given', async () => {
      renderCard({ description: undefined })
      await settle()
      expect(root().querySelector('[data-slot="chart-card-description"]')).toBeNull()
    })
  })

  describe('loading', () => {
    it('replaces the chart with a hidden skeleton and keeps the title and actions', async () => {
      renderCard({ loading: true })
      await settle()
      expect(chart()).toBeNull()
      expect(skeleton()).not.toBeNull()
      expect(skeleton()!.closest('[aria-hidden="true"]')).not.toBeNull()
      expect(skeleton()!.querySelector('[data-slot="skeleton"]')).not.toBeNull()
      expect(heading().textContent!.trim()).toBe('Revenue')
      expect(page.getByRole('button', { name: 'Export' }).element()).toBeTruthy()
    })

    it('fills the loading status after a painted frame, and renames it by prop', async () => {
      renderCard({ loading: true, loadingLabel: 'Fetching' })
      expect(status().getAttribute('role')).toBe('status')
      expect(status().textContent!.trim()).toBe('')
      await nextTick()
      await new Promise((done) => requestAnimationFrame(done))
      expect(status().textContent!.trim()).toBe('')
      await pause()
      expect(status().textContent!.trim()).toBe('Fetching')
      unmountAll()
      renderCard({ loading: true })
      await settle()
      await pause()
      expect(status().textContent!.trim()).toBe('Loading chart')
    })

    it('keeps the loading status mounted, so a reload is announced', async () => {
      const loading = ref(false)
      render(() => h(ChartCard, { title: 'Revenue', loading: loading.value }, slots))
      await settle()
      await pause()
      const first = status()
      expect(first.textContent!.trim()).toBe('')
      loading.value = true
      await settle()
      expect(status()).toBe(first)
      expect(first.textContent!.trim()).toBe('Loading chart')
    })

    it('puts no busy element around the loading status', async () => {
      renderCard({ loading: true })
      await settle()
      expect(document.querySelector('[aria-busy]')).toBeNull()
    })

    it('shows loading over an error or empty state', async () => {
      renderCard({ loading: true, error: true, empty: true })
      await settle()
      expect(skeleton()).not.toBeNull()
      expect(page.getByRole('alert').query()).toBeNull()
      expect(root().querySelector('[data-slot="empty-state"]')).toBeNull()
    })
  })

  describe('empty', () => {
    it('replaces the chart with an empty state holding the next action', async () => {
      renderCard({ empty: true })
      await settle()
      expect(chart()).toBeNull()
      const empty = root().querySelector('[data-slot="empty-state"]')!
      expect(empty.textContent).toContain('No data yet')
      expect(empty.contains(page.getByRole('button', { name: 'Create a quote' }).element())).toBe(
        true,
      )
    })

    it('renames the empty state by emptyLabel', async () => {
      renderCard({ empty: true, emptyLabel: 'Nothing sold yet' })
      await settle()
      expect(root().querySelector('[data-slot="empty-state"]')!.textContent).toContain(
        'Nothing sold yet',
      )
    })
  })

  describe('error', () => {
    it('shows a danger alert and a retry button that emits retry, over the empty state', async () => {
      const onRetry = vi.fn()
      renderCard({ error: true, empty: true, onRetry })
      await settle()
      expect(page.getByRole('alert').element().textContent).toContain("Chart couldn't load")
      expect(chart()).toBeNull()
      expect(root().querySelector('[data-slot="empty-state"]')).toBeNull()
      await userEvent.click(page.getByRole('button', { name: 'Try again' }).element())
      expect(onRetry).toHaveBeenCalledTimes(1)
    })

    it('renames the error and retry by prop', async () => {
      renderCard({ error: true, errorLabel: 'Kaputt', retryLabel: 'Nochmal' })
      await settle()
      expect(page.getByRole('alert').element().textContent).toContain('Kaputt')
      expect(page.getByRole('button', { name: 'Nochmal' }).element()).toBeTruthy()
    })

    it('moves focus to the title with a ring when retry removes the button', async () => {
      const failed = ref(true)
      render(() =>
        h(
          ChartCard,
          {
            title: 'Revenue',
            error: failed.value,
            loading: !failed.value,
            onRetry: () => (failed.value = false),
          },
          slots,
        ),
      )
      await settle()
      ;(page.getByRole('button', { name: 'Try again' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(heading())
      expect(heading().matches(':focus-visible')).toBe(true)
      expect(getComputedStyle(heading()).boxShadow).not.toBe('none')
    })

    it('stops the title being focusable once focus leaves it', async () => {
      const failed = ref(true)
      render(() =>
        h('div', [
          h(
            ChartCard,
            { title: 'Revenue', error: failed.value, onRetry: () => (failed.value = false) },
            { default: slots.default },
          ),
          h('button', 'After'),
        ]),
      )
      await settle()
      ;(page.getByRole('button', { name: 'Try again' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(heading())
      await userEvent.keyboard('{Tab}')
      await settle()
      expect(document.activeElement).toBe(page.getByRole('button', { name: 'After' }).element())
      expect(heading().hasAttribute('tabindex')).toBe(false)
    })

    it('stays focusable while focus leaves only the window', async () => {
      const failed = ref(true)
      render(() =>
        h(
          ChartCard,
          { title: 'Revenue', error: failed.value, onRetry: () => (failed.value = false) },
          slots,
        ),
      )
      await settle()
      ;(page.getByRole('button', { name: 'Try again' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(heading())
      heading().dispatchEvent(new FocusEvent('blur', { relatedTarget: null }))
      heading().dispatchEvent(new FocusEvent('focusout', { relatedTarget: null, bubbles: true }))
      await settle()
      expect(document.activeElement).toBe(heading())
      expect(heading().getAttribute('tabindex')).toBe('-1')
    })

    it('throws nothing when the card unmounts just after focus leaves the window', async () => {
      const shown = ref(true)
      const failed = ref(true)
      render(() =>
        shown.value
          ? h(
              ChartCard,
              { title: 'Revenue', error: failed.value, onRetry: () => (failed.value = false) },
              slots,
            )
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
      heading().dispatchEvent(new FocusEvent('focusout', { relatedTarget: null, bubbles: true }))
      shown.value = false
      await settle()
      await pause()
      window.removeEventListener('error', onError)
      expect(errors).toEqual([])
    })

    it('moves no focus when the error clears while focus is elsewhere', async () => {
      const failed = ref(true)
      render(() =>
        h('div', [
          h(ChartCard, { title: 'Revenue', error: failed.value }, slots),
          h('button', 'Elsewhere'),
        ]),
      )
      await settle()
      const elsewhere = page.getByRole('button', { name: 'Elsewhere' }).element() as HTMLElement
      elsewhere.focus()
      failed.value = false
      await settle()
      expect(document.activeElement).toBe(elsewhere)
      expect(heading().hasAttribute('tabindex')).toBe(false)
    })
  })

  describe('long content', () => {
    const title =
      'Revenue from every workspace across all regions and currencies this financial year'
    const description =
      'Monthly totals in euros, converted at each month’s closing rate and excluding refunds'

    it('wraps a long title and description inside the card, actions below them', async () => {
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        render(() => h(ChartCard, { title, description }, slots))
        await settle()
        expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth + 1)
        expect(box(heading()).right).toBeLessThanOrEqual(box(root()).right + 0.5)
        const actions = page.getByRole('button', { name: 'Export' }).element()
        expect(box(actions).right).toBeLessThanOrEqual(box(root()).right + 0.5)
        if (width === 375) expect(box(actions).top).toBeGreaterThanOrEqual(box(heading()).bottom)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('scrolls a chart wider than the card inside its slot, reachable by keyboard', async () => {
      await page.viewport(375, 800)
      render(() =>
        h(
          ChartCard,
          { title: 'Revenue' },
          { default: () => h('div', { 'data-testid': 'chart', style: { width: '300%' } }, 'Wide') },
        ),
      )
      await settle()
      const scroller = root().querySelector<HTMLElement>('[data-slot="chart-card-chart"]')!
      expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth)
      expect(box(scroller).right).toBeLessThanOrEqual(box(root()).right + 0.5)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
      expect(scroller.getAttribute('tabindex')).toBe('0')
      expect(page.getByRole('group', { name: 'Revenue' }).element()).toBe(scroller)
    })

    it('keeps screen-reader words at the end of a wide chart inside its scroller', async () => {
      await page.viewport(375, 800)
      render(() =>
        h(
          ChartCard,
          { title: 'Revenue' },
          {
            default: () =>
              h('div', { style: { width: '300%', display: 'flex', justifyContent: 'flex-end' } }, [
                h('button', [h('span', { class: 'sr-only' }, 'Next')]),
              ]),
          },
        ),
      )
      await settle()
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
    })

    it('keeps the focus rings of controls in the chart clear of its scroller edges', async () => {
      await page.viewport(375, 800)
      render(() =>
        h(
          ChartCard,
          { title: 'Revenue' },
          {
            default: () =>
              h('div', { style: { width: '300%', display: 'flex' } }, [
                h('button', { 'data-testid': 'first' }, 'First'),
              ]),
          },
        ),
      )
      await settle()
      const scroller = root().querySelector<HTMLElement>('[data-slot="chart-card-chart"]')!
      const area = box(scroller)
      const first = box(page.getByTestId('first').element())
      expect(first.left - area.left).toBeGreaterThanOrEqual(4)
      expect(first.top - area.top).toBeGreaterThanOrEqual(4)
      expect(area.bottom - first.bottom).toBeGreaterThanOrEqual(4)
    })

    it('becomes a tab stop when a chart nested in the slot grows after mount', async () => {
      await page.viewport(375, 800)
      const wide = ref(false)
      render(() =>
        h(
          ChartCard,
          { title: 'Revenue' },
          {
            default: () =>
              h('div', [h('div', { style: { width: wide.value ? '300%' : '50%' } }, 'Chart')]),
          },
        ),
      )
      await settle()
      const scroller = root().querySelector<HTMLElement>('[data-slot="chart-card-chart"]')!
      expect(scroller.hasAttribute('tabindex')).toBe(false)
      wide.value = true
      await settle()
      await pause()
      expect(scroller.getAttribute('tabindex')).toBe('0')
    })

    it('becomes a tab stop when a wide chart replaces a narrow one after mount', async () => {
      await page.viewport(375, 800)
      const wide = ref(false)
      render(() =>
        h(
          ChartCard,
          { title: 'Revenue' },
          {
            default: () =>
              wide.value
                ? h('section', { style: { width: '300%' } }, 'Wide chart')
                : h('div', 'Narrow chart'),
          },
        ),
      )
      await settle()
      const scroller = root().querySelector<HTMLElement>('[data-slot="chart-card-chart"]')!
      expect(scroller.hasAttribute('tabindex')).toBe(false)
      wide.value = true
      await settle()
      await pause()
      expect(scroller.getAttribute('tabindex')).toBe('0')
    })

    it('drops the tab stop of a focused chart removed by a state change', async () => {
      await page.viewport(375, 800)
      const loading = ref(false)
      const wide = ref(true)
      render(() =>
        h(
          ChartCard,
          { title: 'Revenue', loading: loading.value },
          { default: () => h('div', { style: { width: wide.value ? '300%' : '50%' } }, 'Chart') },
        ),
      )
      await settle()
      const errors: unknown[] = []
      const onError = (event: ErrorEvent) => {
        errors.push(event.error)
        event.preventDefault()
      }
      window.addEventListener('error', onError)
      root().querySelector<HTMLElement>('[data-slot="chart-card-chart"]')!.focus()
      loading.value = true
      await settle()
      wide.value = false
      loading.value = false
      await settle()
      await pause()
      window.removeEventListener('error', onError)
      expect(errors).toEqual([])
      const scroller = root().querySelector<HTMLElement>('[data-slot="chart-card-chart"]')!
      expect(scroller.hasAttribute('tabindex')).toBe(false)
    })

    it('keeps a chart that fits out of the tab order', async () => {
      renderCard()
      await settle()
      const scroller = root().querySelector<HTMLElement>('[data-slot="chart-card-chart"]')!
      expect(scroller.hasAttribute('tabindex')).toBe(false)
    })

    it('makes the retry button at least control-md tall at 375 px', async () => {
      await page.viewport(375, 800)
      renderCard({ error: true })
      await settle()
      const min = length('var(--spacing-control-md)')
      expect(
        box(page.getByRole('button', { name: 'Try again' }).element()).height,
      ).toBeGreaterThanOrEqual(min - 0.5)
    })

    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'empty', 'loading', 'error', 'long']) {
        await mountDemo('chart-card', { state })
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
          await mountDemo('chart-card', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('chart-card', { state })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })
  })
})
