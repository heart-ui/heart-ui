import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { createApp, h, nextTick, type App, type VNode } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { DetailPage } from '.'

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

const regions = ['header', 'summary', 'main', 'aside'] as const
type Region = (typeof regions)[number]

function renderLayout(only: readonly Region[] = regions) {
  const slots = Object.fromEntries(
    only.map((name) => [
      name,
      () => h('div', { 'data-testid': name, class: 'h-control-md' }, name),
    ]),
  )
  mount(() => h(DetailPage, null, slots))
}

const region = (name: Region) =>
  document.querySelector<HTMLElement>(`[data-slot="detail-page-${name}"]`)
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

describe('DetailPage', () => {
  describe('regions', () => {
    it('renders header, summary, main and aside in that order, section-gap apart', async () => {
      renderLayout()
      await settle()
      for (const name of regions) {
        expect(region(name)!.contains(page.getByTestId(name).element())).toBe(true)
      }
      const gap = token('section-gap')
      expect(box(region('summary')!).top - box(region('header')!).bottom).toBeCloseTo(gap, 0)
      expect(box(region('main')!).top - box(region('summary')!).bottom).toBeCloseTo(gap, 0)
    })

    it('renders no element for a region without content', async () => {
      renderLayout(['main'])
      await settle()
      expect(region('header')).toBeNull()
      expect(region('summary')).toBeNull()
      expect(region('aside')).toBeNull()
    })
  })

  describe('wide', () => {
    it('puts main two thirds wide beside the aside, gap-lg apart', async () => {
      renderLayout()
      await settle()
      const main = box(region('main')!)
      const aside = box(region('aside')!)
      const gap = token('gap-lg')
      expect(aside.top).toBeCloseTo(main.top, 0)
      expect(aside.left - main.right).toBeCloseTo(gap, 0)
      const third = (main.width + aside.width - gap) / 3
      expect(aside.width).toBeCloseTo(third, 0)
      expect(main.width).toBeCloseTo(2 * third + gap, 0)
    })

    it.each(['main', 'aside'] as const)('fills the row with %s alone', async (name) => {
      renderLayout([name])
      await settle()
      const row = region(name)!.parentElement!
      expect(box(region(name)!).width).toBeCloseTo(box(row).width, 0)
      expect(getComputedStyle(row).gridTemplateColumns.split(' ')).toHaveLength(1)
    })

    it('puts main and the aside side by side from 1024 px', async () => {
      await page.viewport(1024, 800)
      renderLayout()
      await settle()
      expect(box(region('aside')!).top).toBeCloseTo(box(region('main')!).top, 0)
    })
  })

  describe('narrow', () => {
    it('stacks main above the aside just below 1024 px', async () => {
      await page.viewport(1023, 800)
      renderLayout()
      await settle()
      expect(box(region('aside')!).top).toBeGreaterThan(box(region('main')!).bottom)
    })

    it('stacks main above the aside at 768 px', async () => {
      await page.viewport(768, 800)
      renderLayout()
      await settle()
      const main = box(region('main')!)
      const aside = box(region('aside')!)
      expect(aside.top).toBeGreaterThan(main.bottom)
      expect(aside.width).toBeCloseTo(main.width, 0)
    })
  })

  describe('direction', () => {
    it('puts the aside on the left in right-to-left text', async () => {
      document.documentElement.dir = 'rtl'
      renderLayout()
      await settle()
      expect(box(region('aside')!).right).toBeLessThan(box(region('main')!).left)
    })
  })

  describe('axe', () => {
    const states = ['default', 'empty', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('detail-page', { mode, state })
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
        await mountDemo('detail-page', { state })
        await settle()
        await expectNoAxeViolations()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
      },
    )
  })
})
