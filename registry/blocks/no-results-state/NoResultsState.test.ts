import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { createApp, defineComponent, h, nextTick, ref, Transition } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { NoResultsState } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

const text = {
  title: 'No customers match "Northwind"',
  description: 'Try another name or filter, or clear them.',
}

function renderState(props: Record<string, unknown> = {}) {
  render(() => h(NoResultsState, { ...text, ...props }))
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="no-results-state"]')!
const part = (name: string) => root().querySelector<HTMLElement>(`[data-slot="${name}"]`)
const clearButton = (name = 'Clear search and filters') =>
  page.getByRole('button', { name }).element() as HTMLElement

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

// A region that swaps the block for its results when clear is chosen, as a page does.
function renderRegion(
  regionAttrs: Record<string, unknown> = {},
  { beforeSwap, leaveDuration }: { beforeSwap?: () => void; leaveDuration?: number } = {},
) {
  const shown = ref(true)
  const content = () =>
    shown.value
      ? h(NoResultsState, {
          key: 'none',
          ...text,
          onClear: () => {
            beforeSwap?.()
            shown.value = false
          },
        })
      : h('p', { key: 'rows' }, 'Northwind Traders')
  const Page = defineComponent(
    () => () =>
      h('div', [
        h('button', { type: 'button' }, 'Elsewhere'),
        h('div', { 'data-testid': 'region', ...regionAttrs }, [
          leaveDuration === undefined
            ? content()
            : h(Transition, { duration: leaveDuration }, content),
        ]),
      ]),
  )
  render(() => h(Page))
  return shown
}

// Presses the clear button with the keyboard, as the focus hand-off cases need.
async function pressClear() {
  clearButton().focus()
  await userEvent.keyboard('{Enter}')
  await settle()
}
const region = () => document.querySelector<HTMLElement>('[data-testid="region"]')!

describe('NoResultsState', () => {
  describe('content', () => {
    it('shows its title and description as text, with no heading', async () => {
      renderState()
      await settle()
      const title = part('empty-state-title')!
      const description = part('empty-state-description')!
      expect(title.textContent!.trim()).toBe(text.title)
      expect(description.textContent!.trim()).toBe(text.description)
      expect(box(description).top).toBeGreaterThanOrEqual(box(title).bottom - 0.5)
      expect(root().querySelector('h1, h2, h3, h4, h5, h6, [role="heading"]')).toBeNull()
    })

    it('renders no description part when none is given', async () => {
      renderState({ description: undefined })
      await settle()
      expect(part('empty-state-title')!.textContent!.trim()).toBe(text.title)
      expect(part('empty-state-description')).toBeNull()
    })
  })

  describe('clear', () => {
    it('shows an outline Clear search and filters button under the text', async () => {
      renderState()
      await settle()
      const button = clearButton()
      expect(box(button).top).toBeGreaterThanOrEqual(
        box(part('empty-state-description')!).bottom - 0.5,
      )
      expect(button.className).toContain('border')
      expect(button.className).not.toContain('bg-primary')
    })

    it('describes the button with the title from the first render, so it says what it clears', async () => {
      renderState({ id: 'customers-none' })
      await nextTick()
      const ids = clearButton().getAttribute('aria-describedby')!.split(' ')
      expect(ids).toHaveLength(1)
      expect(ids[0]).not.toBe('customers-none')
      expect(document.getElementById(ids[0]!)!.textContent!.trim()).toBe(text.title)
    })

    it('takes its text from clearLabel', async () => {
      renderState({ clearLabel: 'Clear the search' })
      await settle()
      expect(clearButton('Clear the search')).toBeTruthy()
    })

    it('emits clear once for each click, Enter and Space', async () => {
      let count = 0
      renderState({ onClear: () => count++ })
      await settle()
      await userEvent.click(clearButton())
      expect(count).toBe(1)
      clearButton().focus()
      await userEvent.keyboard('{Enter}')
      expect(count).toBe(2)
      await userEvent.keyboard(' ')
      expect(count).toBe(3)
    })
  })

  describe('status', () => {
    const status = () => root().querySelector<HTMLElement>('[role="status"]')!

    it('says the title from a status that fills after the first frame', async () => {
      renderState()
      await nextTick()
      expect(status().textContent!.trim()).toBe('')
      await settle()
      await new Promise((done) => setTimeout(done, 20))
      expect(status().textContent!.trim()).toBe(text.title)
    })

    it('follows a changed title', async () => {
      const title = ref(text.title)
      render(() => h(NoResultsState, { ...text, title: title.value }))
      await settle()
      await new Promise((done) => setTimeout(done, 20))
      title.value = 'No customers match "Northwinds"'
      await settle()
      expect(status().textContent!.trim()).toBe('No customers match "Northwinds"')
    })
  })

  describe('focus', () => {
    it('moves focus to the parent when clear removes the block', async () => {
      renderRegion()
      await settle()
      clearButton().focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(root()).toBeNull()
      expect(document.activeElement).toBe(region())
      expect(region().getAttribute('tabindex')).toBe('-1')
      expect(getComputedStyle(region()).outlineStyle).not.toBe('none')
    })

    it('makes the parent unfocusable again once focus leaves it', async () => {
      renderRegion()
      await settle()
      clearButton().focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      page.getByRole('button', { name: 'Elsewhere' }).element().focus()
      await settle()
      expect(region().hasAttribute('tabindex')).toBe(false)
    })

    it('keeps a parent tabindex that was already there', async () => {
      renderRegion({ tabindex: '0' })
      await settle()
      clearButton().focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.activeElement).toBe(region())
      page.getByRole('button', { name: 'Elsewhere' }).element().focus()
      await settle()
      expect(region().getAttribute('tabindex')).toBe('0')
    })

    it('moves no focus when focus was elsewhere as the block went', async () => {
      const shown = renderRegion()
      await settle()
      const elsewhere = page.getByRole('button', { name: 'Elsewhere' }).element() as HTMLElement
      elsewhere.focus()
      shown.value = false
      await settle()
      expect(document.activeElement).toBe(elsewhere)
      expect(region().hasAttribute('tabindex')).toBe(false)
    })

    it('makes the region unfocusable once focus moves to the page', async () => {
      renderRegion()
      await settle()
      await pressClear()
      expect(document.activeElement).toBe(region())
      region().blur()
      await new Promise((done) => setTimeout(done, 20))
      expect(document.activeElement).toBe(document.body)
      expect(region().hasAttribute('tabindex')).toBe(false)
    })

    it('moves no focus when focus left the block during its leave transition', async () => {
      renderRegion({}, { leaveDuration: 60 })
      await settle()
      await pressClear()
      // A click on blank page while the block is still leaving.
      ;(document.activeElement as HTMLElement).blur()
      await new Promise((done) => setTimeout(done, 150))
      await settle()
      expect(root()).toBeNull()
      expect(document.activeElement).toBe(document.body)
      expect(region().hasAttribute('tabindex')).toBe(false)
    })

    it('keeps the region focusable through a window switch', async () => {
      renderRegion()
      await settle()
      await pressClear()
      expect(document.activeElement).toBe(region())
      // A window switch blurs the region while focus stays on it, with no element to go to.
      region().dispatchEvent(new FocusEvent('blur'))
      region().dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
      await new Promise((done) => setTimeout(done, 20))
      expect(region().getAttribute('tabindex')).toBe('-1')
    })

    it('leaves no tabindex on a region that focus cannot land in', async () => {
      renderRegion({}, { beforeSwap: () => (region().inert = true) })
      await settle()
      await pressClear()
      expect(document.activeElement).not.toBe(region())
      expect(region().hasAttribute('tabindex')).toBe(false)
    })

    it('moves focus to the region once a leave transition removes the block', async () => {
      renderRegion({}, { leaveDuration: 60 })
      await settle()
      await pressClear()
      await new Promise((done) => setTimeout(done, 150))
      await settle()
      expect(root()).toBeNull()
      expect(document.activeElement).toBe(region())
    })

    it('leaves focus where the page put it during the leave, in a shadow root', async () => {
      const elsewhere = document.createElement('button')
      elsewhere.textContent = 'Page action'
      const host = document.createElement('div')
      document.body.append(elsewhere, host)
      const container = document.createElement('div')
      host.attachShadow({ mode: 'open' }).append(container)
      const shown = ref(true)
      const app = createApp({
        render: () =>
          h('div', { 'data-testid': 'shadow-region' }, [
            h(Transition, { duration: 60 }, () =>
              shown.value
                ? h(NoResultsState, { key: 'none', ...text, onClear: () => (shown.value = false) })
                : h('p', { key: 'rows' }, 'Northwind Traders'),
            ),
          ]),
      })
      app.mount(container)
      try {
        await settle()
        container.querySelector('button')!.focus()
        await userEvent.keyboard('{Enter}')
        await nextTick()
        // The page moves focus out of the shadow root while the block is still leaving.
        elsewhere.focus()
        await new Promise((done) => setTimeout(done, 150))
        await settle()
        expect(container.querySelector('[data-slot="no-results-state"]')).toBeNull()
        expect(document.activeElement).toBe(elsewhere)
        expect(
          container.querySelector('[data-testid="shadow-region"]')!.hasAttribute('tabindex'),
        ).toBe(false)
      } finally {
        app.unmount()
      }
    })

    it('shows the customers with focus on the region after clearing in the demo', async () => {
      await mountDemo('no-results-state')
      await settle()
      await pressClear()
      expect(document.querySelector('[data-slot="no-results-state"]')).toBeNull()
      const data = document.querySelector<HTMLElement>('[data-slot="list-filters-data"]')!
      expect(data.querySelectorAll('tbody tr').length).toBeGreaterThan(0)
      expect(document.activeElement).toBe(data)
      expect(page.getByRole('searchbox').element()).toHaveProperty('value', '')
    })
  })

  describe('attributes', () => {
    it('passes attributes to the root and merges class last', async () => {
      renderState({ id: 'customers-none', class: 'p-0' })
      await settle()
      expect(root().id).toBe('customers-none')
      expect(root().classList.contains('p-0')).toBe(true)
      expect(root().classList.contains('p-6')).toBe(false)
    })
  })

  describe('long content', () => {
    const long = {
      title:
        'No customers match "Basic Learning and Educational Computing Cooperative" on the Enterprise plan',
      description:
        'Try another name, company or filter, or clear them; accounts-payable.finance-office@basic-learning-cooperative.example is searched as a whole.',
    }

    it('wraps a long title and description inside the region', async () => {
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        renderState(long)
        await settle()
        expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth + 1)
        for (const name of ['empty-state-title', 'empty-state-description'])
          expect(box(part(name)!).right).toBeLessThanOrEqual(box(root()).right + 0.5)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('breaks a long unbroken word to fit', async () => {
      for (const width of [375, 768]) {
        await page.viewport(width, 800)
        renderState({
          title:
            'No customers match purchaseordersinvoicesandreceiptsforcooperativesandtheirmembers',
          description:
            'docs.example.com/customers/purchaseordersinvoicesandreceiptsforcooperatives',
        })
        await settle()
        for (const name of ['empty-state-title', 'empty-state-description'])
          expect(box(part(name)!).right).toBeLessThanOrEqual(box(root()).right + 0.5)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'empty', 'loading', 'error', 'long']) {
        await mountDemo('no-results-state', { state })
        await settle()
        const shown =
          state === 'empty'
            ? '[data-slot="first-run-state"]'
            : state === 'loading'
              ? '[aria-busy="true"]'
              : state === 'error'
                ? '[data-slot="error-state"]'
                : '[data-slot="no-results-state"]'
        expect(document.querySelector(shown)).toBeTruthy()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('makes the button at least control-md tall at 375 px', async () => {
      await page.viewport(375, 800)
      await mountDemo('no-results-state')
      await settle()
      expect(box(clearButton()).height).toBeGreaterThanOrEqual(
        length('var(--spacing-control-md)') - 0.5,
      )
    })
  })

  describe('axe', () => {
    const states = ['default', 'empty', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('no-results-state', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('no-results-state', { state })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })
  })
})
