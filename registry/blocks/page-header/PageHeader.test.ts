import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { PageHeader, type PageHeaderAction } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

const four: PageHeaderAction[] = [
  { id: 'edit', label: 'Edit', variant: 'outline' },
  { id: 'share', label: 'Share', variant: 'outline' },
  { id: 'order', label: 'New order', variant: 'primary' },
  { id: 'delete', label: 'Delete', variant: 'danger' },
]

function renderHeader(
  actions: PageHeaderAction[] = four,
  extra: Record<string, unknown> = {},
  slots: Record<string, () => unknown> = {},
) {
  const select = vi.fn()
  render(() =>
    h(
      PageHeader,
      {
        title: 'Ada Lovelace',
        description: 'ada.lovelace@example.com',
        actions,
        onSelect: select,
        ...extra,
      },
      slots,
    ),
  )
  return select
}

// The menu's enter animation, as in dropdown-menu's own tests.
const fade = () => new Promise((resolve) => setTimeout(resolve, 400))
const box = (element: Element) => element.getBoundingClientRect()
const shown = (element: Element) => element.checkVisibility()
const actionButtons = () =>
  [...document.querySelectorAll('[data-slot="page-header-actions"] > button')].filter(
    (button) => button.getAttribute('data-slot') !== 'page-header-more',
  )
const visibleLabels = () =>
  [...document.querySelectorAll<HTMLElement>('[data-slot="page-header-actions"] > button')]
    .filter(shown)
    .map((button) => button.textContent!.trim())
const more = () => document.querySelector<HTMLElement>('[data-slot="page-header-more"]')

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('PageHeader', () => {
  describe('content', () => {
    it('renders the title as the one h1, with the description under it', async () => {
      renderHeader([])
      await settle()
      const headings = page.getByRole('heading', { level: 1 }).elements()
      expect(headings).toHaveLength(1)
      expect(headings[0]!.textContent).toBe('Ada Lovelace')
      const description = page.getByText('ada.lovelace@example.com').element()
      expect(box(description).top).toBeGreaterThanOrEqual(box(headings[0]!).bottom)
      expect(document.querySelector('[data-slot="page-header-actions"]')).toBeNull()
    })

    it('puts the header slot above the title, leading before it and footer below', async () => {
      renderHeader(
        [],
        {},
        {
          header: () => h('nav', { 'aria-label': 'Breadcrumb' }, 'Customers'),
          leading: () => h('span', { 'data-testid': 'leading' }, 'AL'),
          footer: () => h('span', { 'data-testid': 'footer' }, 'Active'),
        },
      )
      await settle()
      const title = box(page.getByRole('heading', { level: 1 }).element())
      expect(box(page.getByRole('navigation').element()).bottom).toBeLessThanOrEqual(title.top)
      expect(box(page.getByTestId('leading').element()).right).toBeLessThanOrEqual(title.left)
      expect(box(page.getByTestId('footer').element()).top).toBeGreaterThanOrEqual(
        box(page.getByText('ada.lovelace@example.com').element()).bottom,
      )
    })

    it('renders no element for an empty slot or a missing description', async () => {
      renderHeader([], { description: undefined })
      await settle()
      for (const name of ['header', 'leading', 'footer']) {
        expect(document.querySelector(`[data-slot="page-header-${name}"]`)).toBeNull()
      }
      expect(document.querySelector('[data-slot="page-header"] p')).toBeNull()
    })
  })

  describe('actions', () => {
    it('shows every action as a button in order, on the trailing side, from 768 px', async () => {
      for (const width of [1280, 768]) {
        await page.viewport(width, 800)
        renderHeader()
        await settle()
        expect(visibleLabels()).toEqual(['Edit', 'Share', 'New order', 'Delete'])
        expect(shown(more()!)).toBe(false)
        const header = box(document.querySelector('[data-slot="page-header"]')!)
        const last = box(actionButtons().at(-1)!)
        expect(last.right).toBeCloseTo(header.right, 0)
        unmountAll()
      }
    })

    it('gives each button its variant and sends select with the action id', async () => {
      const select = renderHeader()
      await settle()
      const order = page.getByRole('button', { name: 'New order' })
      expect(order.element().className).toMatch(/bg-primary/)
      expect(page.getByRole('button', { name: 'Delete' }).element().className).toMatch(/bg-danger/)
      await userEvent.click(order)
      expect(select).toHaveBeenCalledExactlyOnceWith('order')
    })

    it('sends nothing for a disabled or loading action', async () => {
      const select = renderHeader([
        { id: 'a', label: 'Archive', disabled: true },
        { id: 'b', label: 'Saving', loading: true },
      ])
      await settle()
      await userEvent.click(page.getByRole('button', { name: 'Archive' }), { force: true })
      await userEvent.click(page.getByRole('button', { name: 'Saving' }), { force: true })
      expect(select).not.toHaveBeenCalled()
    })
  })

  describe('long content and resizes', () => {
    it('keeps the actions on the trailing side when they wrap below a long title', async () => {
      renderHeader(four.slice(0, 2), {
        title: 'Margaret Heafield Hamilton, Director of Software Engineering, '.repeat(3),
      })
      await settle()
      const header = box(document.querySelector('[data-slot="page-header"]')!)
      const title = box(page.getByRole('heading', { level: 1 }).element())
      const actions = actionButtons()
      expect(box(actions[0]!).top).toBeGreaterThanOrEqual(title.bottom)
      expect(box(actions.at(-1)!).right).toBeCloseTo(header.right, 0)
    })

    it('never scrolls sideways with a long action label at 375 px', async () => {
      await page.viewport(375, 800)
      renderHeader([
        {
          id: 'a',
          label:
            'Export every order this customer has ever placed, with its line items, as one CSV file',
          variant: 'primary',
        },
      ])
      await settle()
      const header = box(document.querySelector('[data-slot="page-header"]')!)
      expect(box(actionButtons()[0]!).right).toBeLessThanOrEqual(header.right + 0.5)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
      expect(page.getByRole('button', { name: /Export every order/ }).element()).toBeTruthy()
    })

    it('closes the menu when the window grows past 768 px', async () => {
      await page.viewport(375, 800)
      renderHeader()
      await settle()
      await userEvent.click(more()!)
      await fade()
      expect(document.querySelector('[role="menu"]')).not.toBeNull()
      await page.viewport(1280, 800)
      await fade()
      expect(document.querySelector('[role="menu"]')).toBeNull()
    })
  })

  describe('the menu across resizes and changes', () => {
    beforeEach(() => page.viewport(375, 800))

    it('closes the menu past 768 px after its trigger mounts again', async () => {
      // Two actions unmount the menu; four mount a new trigger element.
      const actions = ref(four)
      render(() => h(PageHeader, { title: 'Ada Lovelace', actions: actions.value }))
      await settle()
      const first = more()
      actions.value = four.slice(0, 2)
      await settle()
      actions.value = four
      await settle()
      expect(more()).not.toBe(first)
      await userEvent.click(more()!)
      await fade()
      expect(document.querySelector('[role="menu"]')).not.toBeNull()
      await page.viewport(1280, 800)
      await fade()
      expect(document.querySelector('[role="menu"]')).toBeNull()
    })

    it('moves focus to the kept action when the menu closes on a resize', async () => {
      renderHeader()
      await settle()
      more()!.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      expect(document.querySelector('[role="menu"]')!.contains(document.activeElement)).toBe(true)
      await page.viewport(1280, 800)
      await fade()
      expect(document.activeElement).toBe(page.getByRole('button', { name: 'New order' }).element())
    })

    it('returns focus to the trigger on Escape after the menu unmounted while open', async () => {
      const actions = ref(four)
      render(() => h(PageHeader, { title: 'Ada Lovelace', actions: actions.value }))
      await settle()
      more()!.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      actions.value = four.slice(0, 2)
      await fade()
      actions.value = four
      await fade()
      more()!.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      await userEvent.keyboard('{Escape}')
      await fade()
      expect(document.activeElement).toBe(more())
    })

    it('moves focus to an enabled action when the kept one is disabled', async () => {
      renderHeader(
        four.map((action) => (action.id === 'order' ? { ...action, disabled: true } : action)),
      )
      await settle()
      more()!.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      await page.viewport(1280, 800)
      await fade()
      expect(document.activeElement).toBe(page.getByRole('button', { name: 'Edit' }).element())
    })

    it('skips a loading action when moving focus after a resize', async () => {
      renderHeader(
        four.map((action) => (action.id === 'order' ? { ...action, loading: true } : action)),
      )
      await settle()
      more()!.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      await page.viewport(1280, 800)
      await fade()
      expect(document.activeElement).toBe(page.getByRole('button', { name: 'Edit' }).element())
    })

    it('keeps the menu closed when the kept action is replaced while it is open', async () => {
      const actions = ref(four)
      render(() => h(PageHeader, { title: 'Ada Lovelace', actions: actions.value }))
      await settle()
      await userEvent.click(more()!)
      await fade()
      actions.value = four.map((action) =>
        action.id === 'order' ? { ...action, id: 'quote', label: 'New quote' } : action,
      )
      await fade()
      expect(document.querySelector('[role="menu"]')).toBeNull()
    })

    it('moves focus to an action when the menu unmounts with focus in it', async () => {
      const actions = ref(four)
      render(() => h(PageHeader, { title: 'Ada Lovelace', actions: actions.value }))
      await settle()
      more()!.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      actions.value = four.slice(0, 2)
      await fade()
      expect(document.activeElement).toBe(page.getByRole('button', { name: 'Edit' }).element())
    })

    it('keeps the menu open when its trigger is only squeezed, not hidden', async () => {
      render(() =>
        h('div', { class: 'w-0' }, [h(PageHeader, { title: 'Ada Lovelace', actions: four })]),
      )
      await settle()
      // Squeezed off the left edge, so it opens by keyboard.
      more()!.focus()
      await userEvent.keyboard('{Enter}')
      await fade()
      expect(document.querySelector('[role="menu"]')).not.toBeNull()
    })
  })

  describe('collapse at 375 px', () => {
    beforeEach(() => page.viewport(375, 800))

    it('keeps one or two actions as buttons, with no menu', async () => {
      renderHeader(four.slice(0, 2))
      await settle()
      expect(visibleLabels()).toEqual(['Edit', 'Share'])
      expect(more()).toBeNull()
    })

    it('past two, keeps the primary action and moves the rest into the menu before it', async () => {
      renderHeader()
      await settle()
      expect(visibleLabels()).toEqual(['More actions', 'New order'])
      await userEvent.click(more()!)
      const items = page.getByRole('menuitem').elements()
      expect(items.map((item) => item.textContent!.trim())).toEqual(['Edit', 'Share', 'Delete'])
      expect(items[2]!.className).toMatch(/text-danger/)
    })

    it('keeps the last action when none is primary', async () => {
      renderHeader(four.map((action) => ({ ...action, variant: 'outline' as const })))
      await settle()
      expect(visibleLabels()).toEqual(['More actions', 'Delete'])
    })

    it('sends select from a menu item chosen by keyboard', async () => {
      const select = renderHeader()
      await settle()
      more()!.focus()
      await userEvent.keyboard('{Enter}')
      await settle()
      expect(page.getByRole('menu').element()).toBeTruthy()
      await userEvent.keyboard('{ArrowDown}{Enter}')
      expect(select).toHaveBeenCalledExactlyOnceWith('share')
    })

    it('renders a disabled or loading action as a disabled menu item', async () => {
      const select = renderHeader([
        { id: 'a', label: 'Archive', disabled: true },
        { id: 'b', label: 'Saving', loading: true },
        { id: 'c', label: 'Add', variant: 'primary' },
      ])
      await settle()
      await userEvent.click(more()!)
      for (const item of page.getByRole('menuitem').elements()) {
        expect(item.getAttribute('aria-disabled')).toBe('true')
      }
      expect(select).not.toHaveBeenCalled()
    })

    it('keeps every control control-md tall', async () => {
      renderHeader()
      await settle()
      const md = length('var(--h-control-md)')
      for (const button of document.querySelectorAll(
        '[data-slot="page-header-actions"] > button',
      )) {
        if (shown(button)) expect(box(button).height).toBeGreaterThanOrEqual(md - 0.5)
      }
    })
  })

  describe('axe', () => {
    const states = ['default', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('page-header', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it.each(states)(
      'reports no violations and never scrolls sideways at 375 px in the %s state',
      async (state) => {
        await page.viewport(375, 800)
        await mountDemo('page-header', { state })
        await settle()
        await expectNoAxeViolations()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        await userEvent.click(more()!)
        await fade()
        await expectNoAxeViolations(page.getByRole('menu').element())
      },
    )
  })
})
