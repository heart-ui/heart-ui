import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { createApp, h, nextTick, type App, type VNode } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { Auth } from '.'
import { FormPage } from '../form-page'

// Auth renders the page's own main, so it mounts in a plain div.
const apps: App[] = []
function mount(view: () => VNode) {
  const root = document.createElement('div')
  document.body.append(root)
  const app = createApp({ render: view })
  app.mount(root)
  apps.push(app)
  return root
}

beforeEach(() => page.viewport(1280, 800))

afterEach(() => {
  for (const app of apps.splice(0)) app.unmount()
  for (const root of [...document.body.children]) if (!root.childElementCount) root.remove()
  unmountAll()
})

const regions = ['brand', 'default', 'footer'] as const
type Region = (typeof regions)[number]

function renderLayout(only: readonly Region[] = regions, tall = false) {
  const slots = Object.fromEntries(
    only.map((name) => [
      name,
      () =>
        h(
          'div',
          { 'data-testid': name, class: tall && name === 'default' ? 'h-dvh' : 'h-control-md' },
          name,
        ),
    ]),
  )
  mount(() => h(Auth, null, slots))
}

const region = (name: Region) => document.querySelector<HTMLElement>(`[data-slot="auth-${name}"]`)
const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="auth"]')!
const column = () => region('default')!.parentElement!

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.width = css
  document.body.append(probe)
  const value = box(probe).width
  probe.remove()
  return value
}
const token = (name: string) => length(`var(--h-${name})`)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

describe('Auth', () => {
  describe('regions', () => {
    it('renders brand, default and footer in that order, section-gap apart', async () => {
      renderLayout()
      await settle()
      for (const name of regions) {
        expect(region(name)!.contains(page.getByTestId(name).element())).toBe(true)
      }
      const gap = token('section-gap')
      expect(box(region('default')!).top - box(region('brand')!).bottom).toBeCloseTo(gap, 0)
      expect(box(region('footer')!).top - box(region('default')!).bottom).toBeCloseTo(gap, 0)
    })

    it('renders the default region as the page’s one main landmark', async () => {
      renderLayout()
      await settle()
      expect(region('default')!.tagName).toBe('MAIN')
      expect(region('brand')!.tagName).toBe('HEADER')
      expect(region('footer')!.tagName).toBe('FOOTER')
      expect(document.querySelectorAll('main')).toHaveLength(1)
    })

    it('leaves the only main to auth when a content layout sits in its default region', async () => {
      mount(() =>
        h(Auth, null, { default: () => h(FormPage, null, { header: () => h('h1', 'Sign up') }) }),
      )
      await settle()
      expect(document.querySelectorAll('main')).toHaveLength(1)
    })

    it('renders no element for brand or footer without content', async () => {
      renderLayout(['default'])
      await settle()
      expect(region('brand')).toBeNull()
      expect(region('footer')).toBeNull()
      expect(region('default')).not.toBeNull()
    })
  })

  describe('wide', () => {
    it('caps the column at max-w-sm and centers it across the page', async () => {
      renderLayout()
      await settle()
      const page = box(root())
      const col = box(column())
      expect(col.width).toBeCloseTo(length('var(--container-sm)'), 0)
      expect(col.left - page.left).toBeCloseTo(page.right - col.right, 0)
    })

    it('centers the column down the page when it fits', async () => {
      renderLayout()
      await settle()
      const page = box(root())
      expect(page.height).toBeCloseTo(window.innerHeight, 0)
      const above = box(region('brand')!).top - page.top
      const below = page.bottom - box(region('footer')!).bottom
      expect(above).toBeCloseTo(below, 0)
    })
  })

  describe('narrow', () => {
    it('fills the width less page-px on each side at 375 px', async () => {
      await page.viewport(375, 800)
      renderLayout()
      await settle()
      const px = token('page-px')
      const col = box(column())
      expect(col.left).toBeCloseTo(px, 0)
      expect(col.width).toBeCloseTo(window.innerWidth - 2 * px, 0)
    })

    it('starts a column taller than the screen at the top and lets the page scroll', async () => {
      await page.viewport(375, 800)
      renderLayout(regions, true)
      await settle()
      expect(box(region('brand')!).top - box(root()).top).toBeCloseTo(token('section-gap'), 0)
      expect(document.documentElement.scrollHeight).toBeGreaterThan(window.innerHeight)
    })
  })

  describe('axe', () => {
    const states = ['default', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('auth', { mode, state })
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
        await mountDemo('auth', { state })
        await settle()
        await expectNoAxeViolations()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
      },
    )
  })
})
