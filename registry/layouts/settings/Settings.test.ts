import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { createApp, h, nextTick, type App, type VNode } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { SidebarContent, SidebarGroup, SidebarItem } from '@/components/ui/sidebar'
import { AppShell } from '../app-shell'
import { Settings } from '.'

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

const regions = ['header', 'nav', 'default'] as const
type Region = (typeof regions)[number]

function renderLayout(only: readonly Region[] = regions, props: Record<string, unknown> = {}) {
  const slots = Object.fromEntries(
    only.map((name) => [
      name,
      () => h('div', { 'data-testid': name, class: 'h-control-md' }, name),
    ]),
  )
  mount(() => h(Settings, props, slots))
}

const region = (name: Region) =>
  document.querySelector<HTMLElement>(`[data-slot="settings-${name}"]`)
const box = (element: Element) => element.getBoundingClientRect()

function token(name: string) {
  const probe = document.createElement('div')
  probe.style.width = `var(--h-${name})`
  document.body.append(probe)
  const value = box(probe).width
  probe.remove()
  return value
}

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

describe('Settings', () => {
  describe('regions', () => {
    it('renders header, nav and default in that order, the header section-gap above', async () => {
      renderLayout()
      await settle()
      for (const name of regions) {
        expect(region(name)!.contains(page.getByTestId(name).element())).toBe(true)
      }
      const order = regions.map((name) => region(name)!)
      expect(order[0]!.compareDocumentPosition(order[1]!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
      expect(order[1]!.compareDocumentPosition(order[2]!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
      expect(box(region('nav')!).top - box(region('header')!).bottom).toBeCloseTo(
        token('section-gap'),
        0,
      )
    })

    it('renders no element for a region without content', async () => {
      renderLayout(['default'])
      await settle()
      expect(region('header')).toBeNull()
      expect(region('nav')).toBeNull()
      expect(document.querySelector('nav')).toBeNull()
    })
  })

  describe('nav', () => {
    it('is a nav landmark named Settings by default', async () => {
      renderLayout()
      await settle()
      const nav = page.getByRole('navigation', { name: 'Settings' }).element()
      expect(nav).toBe(region('nav'))
    })

    it('is a nav landmark named by navLabel', async () => {
      renderLayout(regions, { navLabel: 'Workspace settings' })
      await settle()
      const nav = page.getByRole('navigation', { name: 'Workspace settings' }).element()
      expect(nav).toBe(region('nav'))
    })
  })

  describe('wide', () => {
    it('puts the nav a quarter wide beside the default region, gap-lg apart', async () => {
      renderLayout()
      await settle()
      const nav = box(region('nav')!)
      const content = box(region('default')!)
      const row = box(region('nav')!.parentElement!)
      const gap = token('gap-lg')
      expect(content.top).toBeCloseTo(nav.top, 0)
      expect(content.left - nav.right).toBeCloseTo(gap, 0)
      expect(nav.width).toBeCloseTo((row.width - 3 * gap) / 4, 0)
    })

    it('caps the default region at content-narrow, aligned to the start', async () => {
      await page.viewport(1920, 800)
      renderLayout()
      await settle()
      const content = box(region('default')!)
      expect(content.width).toBeCloseTo(token('content-narrow'), 0)
      expect(content.left - box(region('nav')!).right).toBeCloseTo(token('gap-lg'), 0)
    })

    it('fills the row with the default region alone', async () => {
      await page.viewport(1024, 800)
      renderLayout(['default'])
      await settle()
      const content = region('default')!
      const row = content.parentElement!
      expect(getComputedStyle(row).gridTemplateColumns.split(' ')).toHaveLength(1)
      expect(box(content).width).toBeCloseTo(Math.min(box(row).width, token('content-narrow')), 0)
    })

    it('puts the nav beside the default region from 1024 px', async () => {
      await page.viewport(1024, 800)
      renderLayout()
      await settle()
      expect(box(region('default')!).top).toBeCloseTo(box(region('nav')!).top, 0)
    })

    it('puts the nav on the right in right-to-left text', async () => {
      document.documentElement.dir = 'rtl'
      renderLayout()
      await settle()
      expect(box(region('nav')!).left).toBeGreaterThan(box(region('default')!).right)
    })
  })

  describe('the wide prop', () => {
    it.each([375, 768, 1024, 1280, 1920])(
      'stacks the nav above the options at %i px',
      async (width) => {
        await page.viewport(width, 800)
        renderLayout(regions, { wide: true })
        await settle()
        const nav = box(region('nav')!)
        const content = box(region('default')!)
        expect(content.top).toBeGreaterThan(nav.bottom)
        expect(content.left).toBeCloseTo(nav.left, 0)
      },
    )

    it.each([1280, 1920])(
      'fills the row up to content-max at %i px, aligned to the start',
      async (width) => {
        await page.viewport(width, 800)
        renderLayout(regions, { wide: true })
        await settle()
        const content = box(region('default')!)
        const row = box(region('default')!.parentElement!)
        expect(content.width).toBeCloseTo(Math.min(row.width, token('content-max')), 0)
        expect(content.left).toBeCloseTo(row.left, 0)
      },
    )

    it('fits three cards side by side from 1024 px inside app-shell with the nav', async () => {
      await page.viewport(1024, 800)
      mount(() =>
        h(AppShell, null, {
          sidebar: () =>
            h(SidebarContent, null, () =>
              h(SidebarGroup, { heading: 'Account' }, () =>
                h(SidebarItem, { href: '#billing', active: true }, () => 'Billing'),
              ),
            ),
          default: () =>
            h(
              Settings,
              { wide: true },
              {
                header: () => h('h1', 'Billing'),
                nav: () => h('a', { href: '#billing' }, 'Billing'),
                default: () => h('div', 'Plans'),
              },
            ),
        }),
      )
      await settle()
      const width = box(region('default')!).width
      expect(width).toBeGreaterThanOrEqual(3 * 200 + 2 * token('gap-md'))
    })
  })

  describe('narrow', () => {
    it('stacks the nav above the default region just below 1024 px', async () => {
      await page.viewport(1023, 800)
      renderLayout()
      await settle()
      expect(box(region('default')!).top).toBeGreaterThan(box(region('nav')!).bottom)
    })

    it.each(['default', 'loading', 'error', 'long'] as const)(
      'never scrolls sideways at 375 px in the %s demo state',
      async (state) => {
        await page.viewport(375, 800)
        await mountDemo('settings', { state })
        await settle()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
      },
    )
  })

  describe('loading', () => {
    it('marks the default region busy while loading', async () => {
      renderLayout(regions, { loading: true })
      await settle()
      expect(region('default')!.getAttribute('aria-busy')).toBe('true')
    })

    it('leaves the default region unmarked otherwise', async () => {
      renderLayout(regions, { loading: false })
      await settle()
      expect(region('default')!.hasAttribute('aria-busy')).toBe(false)
    })
  })

  describe('axe', () => {
    const states = ['default', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('settings', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it.each(states)('reports no violations at 375 px in the %s state', async (state) => {
      await page.viewport(375, 800)
      await mountDemo('settings', { state })
      await settle()
      await expectNoAxeViolations()
    })
  })
})
