import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { createApp, h, nextTick, ref, type App, type Ref, type VNode } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { ListDetail } from '.'

const apps: App[] = []
function mount(view: () => VNode) {
  const root = document.createElement('main')
  document.body.append(root)
  const app = createApp({ render: view })
  app.mount(root)
  apps.push(app)
}

beforeEach(() => page.viewport(1280, 800))

afterEach(() => {
  for (const app of apps.splice(0)) app.unmount()
  unmountAll()
  document.documentElement.removeAttribute('dir')
})

const regions = ['header', 'list', 'detail'] as const
type Region = (typeof regions)[number]

// The layout with a test id in each region it is given, and `open` as a ref the test can set.
function renderLayout({
  only = regions,
  open = ref(false),
  props = {},
}: { only?: readonly Region[]; open?: Ref<boolean>; props?: Record<string, unknown> } = {}) {
  const slots = Object.fromEntries(
    only.map((name) => [
      name,
      () => h('div', { 'data-testid': name, class: 'h-control-md' }, [h('button', name)]),
    ]),
  )
  mount(() =>
    h(
      ListDetail,
      {
        ...props,
        open: open.value,
        'onUpdate:open': (value: boolean) => (open.value = value),
      },
      slots,
    ),
  )
  return open
}

const region = (name: Region) =>
  document.querySelector<HTMLElement>(`[data-slot="list-detail-${name}"]`)
const box = (element: Element) => element.getBoundingClientRect()
const shown = (element: Element | null) => !!element && box(element).width > 0
const back = () => page.getByRole('button', { name: 'Back to list' })

function tokenWidth(token: string) {
  const probe = document.createElement('div')
  probe.style.width = `var(--h-${token})`
  document.body.append(probe)
  const value = box(probe).width
  probe.remove()
  return value
}

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

describe('ListDetail', () => {
  describe('wide', () => {
    it('puts the list a third wide on the leading side, gap-lg from the detail', async () => {
      renderLayout()
      await settle()
      const list = box(region('list')!)
      const detail = box(region('detail')!)
      const gap = tokenWidth('gap-lg')
      expect(list.top).toBeCloseTo(detail.top, 0)
      expect(detail.left - list.right).toBeCloseTo(gap, 0)
      expect(list.width).toBeCloseTo((list.width + detail.width - gap) / 3, 0)
      expect(box(region('header')!).bottom + tokenWidth('section-gap')).toBeCloseTo(list.top, 0)
    })

    it('shows both panes and no Back button whatever open is', async () => {
      renderLayout({ open: ref(true) })
      await settle()
      expect(shown(region('list'))).toBe(true)
      expect(shown(region('detail'))).toBe(true)
      await expect.element(back()).not.toBeInTheDocument()
    })

    it('renders no element for a region without content', async () => {
      renderLayout({ only: ['list', 'detail'] })
      await settle()
      expect(region('header')).toBeNull()
      unmountAll()
      for (const app of apps.splice(0)) app.unmount()
      renderLayout({ only: ['list'] })
      await settle()
      expect(region('detail')).toBeNull()
    })
  })

  describe('one pane', () => {
    it('fills the row with the list when there is no detail pane', async () => {
      renderLayout({ only: ['list'] })
      await settle()
      expect(box(region('list')!).width).toBeCloseTo(box(region('list')!.parentElement!).width, 0)
    })

    it('shows the list at 375 px while open with no detail pane', async () => {
      await page.viewport(375, 800)
      renderLayout({ only: ['list'], open: ref(true) })
      await settle()
      expect(shown(region('list'))).toBe(true)
    })

    it('shows no Back button at 375 px with only a detail pane', async () => {
      await page.viewport(375, 800)
      renderLayout({ only: ['detail'], open: ref(true) })
      await settle()
      expect(shown(region('detail'))).toBe(true)
      await expect.element(back()).not.toBeInTheDocument()
    })
  })

  describe('narrow', () => {
    beforeEach(() => page.viewport(375, 800))

    it('shows the list alone while nothing is open', async () => {
      renderLayout()
      await settle()
      expect(shown(region('list'))).toBe(true)
      expect(shown(region('detail'))).toBe(false)
      await expect.element(back()).not.toBeInTheDocument()
    })

    it('shows the detail alone, under a Back button, while a record is open', async () => {
      renderLayout({ open: ref(true) })
      await settle()
      expect(shown(region('list'))).toBe(false)
      expect(shown(region('detail'))).toBe(true)
      await expect.element(back()).toBeVisible()
      expect(box(back().element()).bottom).toBeLessThanOrEqual(
        box(page.getByTestId('detail').element()).top,
      )
    })

    it('sets open to false from the Back button', async () => {
      const open = renderLayout({ open: ref(true) })
      await back().click()
      expect(open.value).toBe(false)
      await settle()
      expect(shown(region('list'))).toBe(true)
    })

    it('takes its text from backLabel', async () => {
      renderLayout({ open: ref(true), props: { backLabel: 'Alle Kunden' } })
      await expect.element(page.getByRole('button', { name: 'Alle Kunden' })).toBeVisible()
    })
  })

  describe('focus', () => {
    beforeEach(() => page.viewport(375, 800))

    it('moves to the detail pane on open and to the list pane on Back', async () => {
      const open = renderLayout()
      await settle()
      open.value = true
      await settle()
      expect(document.activeElement).toBe(region('detail'))
      await back().click()
      await settle()
      expect(document.activeElement).toBe(region('list'))
    })

    it('leaves focus that was elsewhere on the page alone', async () => {
      const open = renderLayout()
      await settle()
      const search = page.getByRole('button', { name: 'header' }).element() as HTMLElement
      search.focus()
      open.value = true
      await settle()
      expect(document.activeElement).toBe(search)
    })

    it('hands focus to the detail when the window narrows and hides the list', async () => {
      await page.viewport(1280, 800)
      renderLayout({ open: ref(true) })
      await settle()
      ;(page.getByRole('button', { name: 'list' }).element() as HTMLElement).focus()
      await page.viewport(375, 800)
      await settle()
      await settle()
      expect(document.activeElement).toBe(region('detail'))
    })

    it('keeps focus out of the other pane when an element in a visible pane hides', async () => {
      await page.viewport(1280, 800)
      renderLayout({ open: ref(true) })
      await settle()
      const button = page.getByRole('button', { name: 'list' }).element() as HTMLElement
      button.focus()
      button.style.display = 'none'
      await page.viewport(1100, 800)
      await settle()
      await settle()
      expect(document.activeElement).not.toBe(region('detail'))
    })

    it('leaves focus alone once it has moved out of the layout', async () => {
      await page.viewport(1280, 800)
      const open = renderLayout({ open: ref(true), only: ['list', 'detail'] })
      await settle()
      ;(page.getByRole('button', { name: 'list' }).element() as HTMLElement).focus()
      const outside = document.createElement('button')
      document.body.append(outside)
      outside.focus()
      outside.remove()
      await page.viewport(375, 800)
      await settle()
      await settle()
      expect(open.value).toBe(true)
      expect(document.activeElement).toBe(document.body)
    })

    it('stays put from 768 px', async () => {
      await page.viewport(1280, 800)
      const open = renderLayout()
      await settle()
      const before = document.activeElement
      open.value = true
      await settle()
      expect(document.activeElement).toBe(before)
    })
  })

  describe('direction', () => {
    it('puts the list on the right in right-to-left text', async () => {
      document.documentElement.dir = 'rtl'
      renderLayout()
      await settle()
      expect(box(region('list')!).left).toBeGreaterThan(box(region('detail')!).right)
    })
  })

  describe('axe', () => {
    const states = ['default', 'empty', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('list-detail', { mode, state })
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
        await mountDemo('list-detail', { state })
        await settle()
        await expectNoAxeViolations()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
      },
    )
  })

  describe('demo', () => {
    it('opens a customer at 375 px and goes back to the list', async () => {
      await page.viewport(375, 800)
      await mountDemo('list-detail')
      await page.getByRole('button', { name: 'Grace Hopper' }).click()
      await expect
        .element(page.getByRole('heading', { name: 'Grace Hopper', level: 2 }))
        .toBeVisible()
      await expect
        .element(page.getByRole('button', { name: 'Grace Hopper', includeHidden: true }))
        .not.toBeVisible()
      await expectNoAxeViolations()
      await back().click()
      await expect.element(page.getByRole('button', { name: 'Grace Hopper' })).toBeVisible()
    })
  })
})
