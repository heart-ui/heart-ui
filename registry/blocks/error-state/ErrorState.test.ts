import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { createApp, defineComponent, h, nextTick, ref, Transition } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { ErrorState } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

const text = {
  title: "Orders couldn't load",
  description: 'Check your connection, then try again.',
}

function renderState(props: Record<string, unknown> = {}) {
  render(() => h(ErrorState, { ...text, ...props }))
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="error-state"]')!
const part = (name: string) => root().querySelector<HTMLElement>(`[data-slot="${name}"]`)
const retryButton = (name = 'Try again') =>
  page.getByRole('button', { name }).element() as HTMLElement

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

// A region that swaps the block for its loading when retry is chosen, as a page does.
function renderRegion(
  regionAttrs: Record<string, unknown> = {},
  { beforeSwap, leaveDuration }: { beforeSwap?: () => void; leaveDuration?: number } = {},
) {
  const shown = ref(true)
  const content = () =>
    shown.value
      ? h(ErrorState, {
          key: 'error',
          ...text,
          onRetry: () => {
            beforeSwap?.()
            shown.value = false
          },
        })
      : h('p', { key: 'loading' }, 'Loading orders')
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

// Presses Try again with the keyboard, as the focus hand-off cases need.
async function pressRetry() {
  retryButton().focus()
  await userEvent.keyboard('{Enter}')
  await settle()
}
const region = () => document.querySelector<HTMLElement>('[data-testid="region"]')!

describe('ErrorState', () => {
  describe('content', () => {
    it('shows its title and description in a danger alert, with no heading', async () => {
      renderState()
      await settle()
      const alert = root().querySelector('[role="alert"]')!
      expect(alert).toBeTruthy()
      expect(alert.getAttribute('data-slot')).toBe('alert')
      const title = alert.querySelector('[data-slot="alert-title"]')!
      const description = alert.querySelector('[data-slot="alert-description"]')!
      expect(title.textContent!.trim()).toBe(text.title)
      expect(description.textContent!.trim()).toBe(text.description)
      expect(box(description).top).toBeGreaterThanOrEqual(box(title).bottom - 0.5)
      expect(root().querySelector('h1, h2, h3, h4, h5, h6, [role="heading"]')).toBeNull()
    })

    it('renders no description part when none is given', async () => {
      renderState({ description: undefined })
      await settle()
      expect(part('alert-title')!.textContent!.trim()).toBe(text.title)
      expect(part('alert-description')).toBeNull()
    })
  })

  describe('retry', () => {
    it('shows an outline Try again button under the alert', async () => {
      renderState()
      await settle()
      const button = retryButton()
      expect(box(button).top).toBeGreaterThanOrEqual(box(part('alert')!).bottom - 0.5)
      expect(button.className).toContain('border')
      expect(button.className).not.toContain('bg-primary')
    })

    it('describes the button with the title, so it says what it retries', async () => {
      renderState({ id: 'orders-error' })
      await settle()
      const ids = retryButton().getAttribute('aria-describedby')!.split(' ')
      expect(ids).toHaveLength(1)
      const described = document.getElementById(ids[0]!)!
      expect(described.getAttribute('data-slot')).toBe('alert-title')
      expect(described.textContent!.trim()).toBe(text.title)
      expect(ids[0]).not.toBe('orders-error')
      expect(root().id).toBe('orders-error')
    })

    it('takes its text from retryLabel', async () => {
      renderState({ retryLabel: 'Load orders again' })
      await settle()
      expect(retryButton('Load orders again')).toBeTruthy()
    })

    it('emits retry once for each click, Enter and Space', async () => {
      let count = 0
      renderState({ onRetry: () => count++ })
      await settle()
      await userEvent.click(retryButton())
      expect(count).toBe(1)
      retryButton().focus()
      await userEvent.keyboard('{Enter}')
      expect(count).toBe(2)
      await userEvent.keyboard(' ')
      expect(count).toBe(3)
    })
  })

  describe('focus', () => {
    it('moves focus to the parent when retry removes the block', async () => {
      renderRegion()
      await settle()
      retryButton().focus()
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
      retryButton().focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      page.getByRole('button', { name: 'Elsewhere' }).element().focus()
      await settle()
      expect(region().hasAttribute('tabindex')).toBe(false)
    })

    it('keeps a parent tabindex that was already there', async () => {
      renderRegion({ tabindex: '0' })
      await settle()
      retryButton().focus()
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
      await pressRetry()
      expect(document.activeElement).toBe(region())
      region().blur()
      await new Promise((done) => setTimeout(done, 20))
      expect(document.activeElement).toBe(document.body)
      expect(region().hasAttribute('tabindex')).toBe(false)
    })

    it('moves no focus when focus left the block during its leave transition', async () => {
      renderRegion({}, { leaveDuration: 60 })
      await settle()
      await pressRetry()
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
      await pressRetry()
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
      await pressRetry()
      expect(document.activeElement).not.toBe(region())
      expect(region().hasAttribute('tabindex')).toBe(false)
    })

    it('moves focus to the region once a leave transition removes the block', async () => {
      renderRegion({}, { leaveDuration: 60 })
      await settle()
      await pressRetry()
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
                ? h(ErrorState, { key: 'error', ...text, onRetry: () => (shown.value = false) })
                : h('p', { key: 'loading' }, 'Loading orders'),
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
        expect(container.querySelector('[data-slot="error-state"]')).toBeNull()
        expect(document.activeElement).toBe(elsewhere)
        expect(
          container.querySelector('[data-testid="shadow-region"]')!.hasAttribute('tabindex'),
        ).toBe(false)
      } finally {
        app.unmount()
      }
    })

    it('shows the loading region with focus on it after Try again in the demo', async () => {
      await mountDemo('error-state')
      await settle()
      retryButton().focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(document.querySelector('[data-slot="error-state"]')).toBeNull()
      const data = document.querySelector<HTMLElement>('[data-slot="list-filters-data"]')!
      expect(data.getAttribute('aria-busy')).toBe('true')
      expect(document.activeElement).toBe(data)
    })

    it('says the demo region is loading after Try again, from a status outside the busy region', async () => {
      await mountDemo('error-state')
      await settle()
      const status = document.querySelector<HTMLElement>('[role="status"]')!
      expect(status.textContent!.trim()).toBe('')
      expect(status.closest('[aria-busy]')).toBeNull()
      await pressRetry()
      expect(status.isConnected).toBe(true)
      expect(status.textContent!.trim()).toBe('Loading orders')
    })
  })

  describe('attributes', () => {
    it('passes attributes to the root and merges class last', async () => {
      renderState({ id: 'orders-error', class: 'gap-0' })
      await settle()
      expect(root().id).toBe('orders-error')
      expect(root().classList.contains('gap-0')).toBe(true)
      expect(root().classList.contains('gap-gap-md')).toBe(false)
    })
  })

  describe('long content', () => {
    const long = {
      title:
        "Purchase orders from the Basic Learning and Educational Computing Cooperative couldn't load",
      description:
        'accounts-payable.finance-office@basic-learning-cooperative.example could not be reached; check your connection or the shop status page, then try again.',
    }

    it('wraps a long title and description inside the region', async () => {
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        renderState(long)
        await settle()
        expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth + 1)
        for (const name of ['alert-title', 'alert-description'])
          expect(box(part(name)!).right).toBeLessThanOrEqual(box(root()).right + 0.5)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('breaks a long unbroken word to fit', async () => {
      for (const width of [375, 768]) {
        await page.viewport(width, 800)
        renderState({
          title: 'purchaseordersinvoicesandreceiptsforcooperativesandtheirmembers',
          description: 'docs.example.com/status/purchaseordersinvoicesandreceiptsforcooperatives',
        })
        await settle()
        for (const name of ['alert-title', 'alert-description'])
          expect(box(part(name)!).right).toBeLessThanOrEqual(box(root()).right + 0.5)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'empty', 'loading', 'long']) {
        await mountDemo('error-state', { state })
        await settle()
        const shown =
          state === 'empty'
            ? '[data-slot="first-run-state"]'
            : state === 'loading'
              ? '[aria-busy="true"]'
              : '[data-slot="error-state"]'
        expect(document.querySelector(shown)).toBeTruthy()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('makes the button at least control-md tall at 375 px', async () => {
      await page.viewport(375, 800)
      await mountDemo('error-state')
      await settle()
      expect(box(retryButton()).height).toBeGreaterThanOrEqual(
        length('var(--spacing-control-md)') - 0.5,
      )
    })
  })

  describe('axe', () => {
    const states = ['default', 'empty', 'loading', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('error-state', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('error-state', { state })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })
  })
})
