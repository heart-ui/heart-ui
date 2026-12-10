import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { FirstRunState } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

const text = {
  title: 'No orders yet',
  description: 'Orders your customers place show up here, with their status and total.',
}
const icon = () => h('svg', { 'data-testid': 'icon', viewBox: '0 0 20 20' })
const actions = () => [
  h('button', { type: 'button' }, 'Create order'),
  h('button', { type: 'button' }, 'Connect shop'),
]
const help = () => h('a', { href: '#help-orders' }, 'How orders work')

function renderState(
  props: Record<string, unknown> = {},
  slots: Record<string, () => unknown> = { icon, actions, help },
) {
  render(() => h(FirstRunState, { ...text, ...props }, slots))
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="first-run-state"]')!
const part = (name: string) => root().querySelector<HTMLElement>(`[data-slot="${name}"]`)
const title = () => part('empty-state-title')!
const description = () => part('empty-state-description')!
const helpPart = () => part('first-run-state-help')
const button = (name: string) => page.getByRole('button', { name }).element()

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('FirstRunState', () => {
  describe('content', () => {
    it('shows its title and description as text, with no heading or live role', async () => {
      renderState()
      await settle()
      expect(root()).toBeTruthy()
      expect(title().textContent!.trim()).toBe('No orders yet')
      expect(description().textContent!.trim()).toBe(text.description)
      expect(box(description()).top).toBeGreaterThanOrEqual(box(title()).bottom - 0.5)
      expect(root().querySelector('h1, h2, h3, h4, h5, h6, [role="heading"]')).toBeNull()
      expect(root().querySelector('[role="status"], [role="alert"], [aria-live]')).toBeNull()
      expect(root().hasAttribute('role')).toBe(false)
    })
  })

  describe('slots', () => {
    it('shows the icon above the title, hidden from screen readers', async () => {
      renderState()
      await settle()
      const shown = root().querySelector('[data-testid="icon"]')!
      expect(shown.closest('[aria-hidden="true"]')).toBeTruthy()
      expect(box(shown).bottom).toBeLessThanOrEqual(box(title()).top + 0.5)
    })

    it('shows the actions in order under the description', async () => {
      renderState()
      await settle()
      const create = button('Create order')
      const connect = button('Connect shop')
      expect(box(create).top).toBeGreaterThanOrEqual(box(description()).bottom - 0.5)
      expect(create.compareDocumentPosition(connect) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
    })

    it('renders no icon or actions part when neither slot is given', async () => {
      renderState({}, {})
      await settle()
      expect(part('empty-state-icon')).toBeNull()
      expect(part('empty-state-actions')).toBeNull()
      expect(helpPart()).toBeNull()
    })
  })

  describe('help', () => {
    it('puts the help line on its own line below the actions, muted and small', async () => {
      renderState()
      await settle()
      const line = helpPart()!
      const link = page.getByRole('link', { name: 'How orders work' }).element()
      expect(line.contains(link)).toBe(true)
      for (const name of ['Create order', 'Connect shop'])
        expect(box(line).top).toBeGreaterThanOrEqual(box(button(name)).bottom - 0.5)
      expect(line.classList.contains('text-muted-foreground')).toBe(true)
      expect(line.classList.contains('text-sm')).toBe(true)
    })

    it('puts the help link after the actions in the Tab order', async () => {
      renderState()
      await settle()
      button('Create order').focus()
      await userEvent.tab()
      expect(document.activeElement).toBe(button('Connect shop'))
      await userEvent.tab()
      expect(document.activeElement!.textContent).toBe('How orders work')
    })

    it('shows the help line even with no actions', async () => {
      renderState({}, { help })
      await settle()
      expect(helpPart()!.textContent!.trim()).toBe('How orders work')
    })

    it('renders no help part when no help slot is given', async () => {
      renderState({}, { icon, actions })
      await settle()
      expect(helpPart()).toBeNull()
    })

    it('renders no help part, and no actions row, for a help slot that renders nothing', async () => {
      renderState({}, { icon, help: () => [] })
      await settle()
      expect(helpPart()).toBeNull()
      expect(part('empty-state-actions')).toBeNull()

      unmountAll()
      renderState({}, { icon, actions, help: () => '  ' })
      await settle()
      expect(helpPart()).toBeNull()
    })

    it('caps the help line at content-narrow, like the title and description', async () => {
      const longHelp = () =>
        h('a', { href: '#help-orders' }, 'How orders work for every shop '.repeat(8))
      renderState({}, { actions, help: longHelp })
      await settle()
      const cap = box(root().querySelector('[data-slot="empty-state-title"]')!.parentElement!).width
      expect(box(helpPart()!.firstElementChild!).width).toBeLessThanOrEqual(cap + 0.5)
    })

    it('shows the system focus ring on the demo help link', async () => {
      await mountDemo('first-run-state')
      await settle()
      page.getByRole('button', { name: 'Connect shop' }).element().focus()
      await userEvent.tab()
      const link = document.activeElement as HTMLElement
      expect(link.textContent!.trim()).toBe('How orders work')
      expect(getComputedStyle(link).boxShadow).not.toBe('none')
    })
  })

  describe('attributes', () => {
    it('passes attributes to the root and merges class last', async () => {
      renderState({ id: 'orders-empty', class: 'p-0' })
      await settle()
      expect(root().id).toBe('orders-empty')
      expect(root().classList.contains('p-0')).toBe(true)
      expect(root().classList.contains('p-6')).toBe(false)
    })
  })

  describe('long content', () => {
    const long = {
      title: 'No purchase orders from the Basic Learning and Educational Computing Cooperative yet',
      description:
        'accounts-payable.finance-office@basic-learning-cooperative.example sends every purchase order here once the shop is connected.',
    }
    const longHelp = () =>
      h(
        'a',
        { href: '#help-orders' },
        'How purchase orders, invoices and receipts work for cooperatives and their members',
      )

    it('wraps a long title, description and help line inside the region', async () => {
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        renderState(long, { icon, actions, help: longHelp })
        await settle()
        expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth + 1)
        for (const shown of [title(), description(), helpPart()!])
          expect(box(shown).right).toBeLessThanOrEqual(box(root()).right + 0.5)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('breaks a long unbroken word in the help line to fit', async () => {
      const url = () =>
        h(
          'a',
          { href: '#help-orders' },
          'docs.example.com/guides/purchaseordersinvoicesandreceiptsforcooperativesandtheirmembers',
        )
      for (const width of [375, 768]) {
        await page.viewport(width, 800)
        renderState({}, { actions, help: url })
        await settle()
        const link = helpPart()!.querySelector('a')!
        expect(box(link).right).toBeLessThanOrEqual(box(root()).right + 0.5)
        expect(helpPart()!.scrollWidth).toBeLessThanOrEqual(helpPart()!.clientWidth + 1)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'loading', 'error', 'long']) {
        await mountDemo('first-run-state', { state })
        await settle()
        // The region's loading and error take the state's place.
        const shown =
          state === 'error'
            ? '[role="alert"]'
            : state === 'loading'
              ? '[aria-busy="true"]'
              : '[data-slot="first-run-state"]'
        expect(document.querySelector(shown)).toBeTruthy()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('makes the demo buttons at least control-md tall at 375 px', async () => {
      await page.viewport(375, 800)
      await mountDemo('first-run-state')
      await settle()
      const min = length('var(--spacing-control-md)')
      for (const name of ['Create order', 'Connect shop'])
        expect(box(button(name)).height).toBeGreaterThanOrEqual(min - 0.5)
    })
  })

  describe('axe', () => {
    const states = ['default', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('first-run-state', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('first-run-state', { state })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })
  })
})
