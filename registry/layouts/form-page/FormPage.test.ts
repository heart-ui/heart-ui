import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { createApp, h, nextTick, ref, type App, type VNode } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { FormPage } from '.'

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
})

const regions = ['header', 'default', 'footer'] as const
type Region = (typeof regions)[number]

function renderLayout(
  only: readonly Region[] = regions,
  props: Record<string, unknown> | (() => Record<string, unknown>) = {},
) {
  const slots = Object.fromEntries(
    only.map((name) => [
      name,
      () => h('div', { 'data-testid': name, class: 'h-control-md' }, name),
    ]),
  )
  mount(() => h(FormPage, typeof props === 'function' ? props() : props, slots))
}

const region = (name: Region) =>
  document.querySelector<HTMLElement>(`[data-slot="form-page-${name}"]`)
const list = () => document.querySelector<HTMLOListElement>('[data-slot="form-page-steps"]')
const items = () => [...(list()?.querySelectorAll('li') ?? [])]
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

const four = ['Account', 'Company', 'Plan', 'Review']

describe('FormPage', () => {
  describe('regions', () => {
    it('renders header, default and footer in that order, section-gap apart', async () => {
      renderLayout()
      await settle()
      for (const name of regions) {
        expect(region(name)!.contains(page.getByTestId(name).element())).toBe(true)
      }
      const gap = token('section-gap')
      expect(box(region('default')!).top - box(region('header')!).bottom).toBeCloseTo(gap, 0)
      expect(box(region('footer')!).top - box(region('default')!).bottom).toBeCloseTo(gap, 0)
    })

    it('caps the column at content-narrow', async () => {
      renderLayout()
      await settle()
      const root = region('default')!.parentElement!
      expect(box(root).width).toBeCloseTo(token('content-narrow'), 0)
    })

    it('renders no element for a region without content', async () => {
      renderLayout(['default'])
      await settle()
      expect(region('header')).toBeNull()
      expect(region('footer')).toBeNull()
      expect(list()).toBeNull()
    })
  })

  describe('steps', () => {
    it('lists the steps between header and default, the current one marked', async () => {
      renderLayout(regions, { steps: four, step: 2 })
      await settle()
      const steps = list()!
      expect(steps.tagName).toBe('OL')
      // Safari drops list semantics from a list styled without markers.
      expect(steps.getAttribute('role')).toBe('list')
      expect(steps.getAttribute('aria-label')).toBe('Steps')
      expect(box(steps).top).toBeGreaterThan(box(region('header')!).bottom)
      expect(box(region('default')!).top).toBeGreaterThan(box(steps).bottom)
      expect(items().map((item) => item.textContent?.replace(/\s+/g, ' ').trim())).toEqual([
        '1 Account',
        '2 Company',
        '3 Plan',
        '4 Review',
      ])
      expect(items().map((item) => item.getAttribute('aria-current'))).toEqual([
        null,
        'step',
        null,
        null,
      ])
      expect(items().map((item) => item.dataset.state)).toEqual([
        'complete',
        'current',
        'upcoming',
        'upcoming',
      ])
    })

    it('takes its name from stepsLabel', async () => {
      renderLayout(regions, { steps: four, stepsLabel: 'Onboarding progress' })
      await settle()
      expect(list()!.getAttribute('aria-label')).toBe('Onboarding progress')
      expect(items()[0]!.getAttribute('aria-current')).toBe('step')
    })

    it.each([
      [0, 0],
      [-3, 0],
      [9, 3],
      [Number.POSITIVE_INFINITY, 3],
      [Number.NEGATIVE_INFINITY, 0],
    ])('marks the nearest end for step %s', async (step, at) => {
      renderLayout(regions, { steps: four, step })
      await settle()
      expect(items().findIndex((item) => item.getAttribute('aria-current') === 'step')).toBe(at)
    })

    it('marks the first step when step is not a number', async () => {
      renderLayout(regions, { steps: four, step: Number.NaN })
      await settle()
      expect(items()[0]!.getAttribute('aria-current')).toBe('step')
    })

    it('renders no list without steps', async () => {
      renderLayout(regions, { steps: [] })
      await settle()
      expect(list()).toBeNull()
    })
  })

  describe('focus', () => {
    // A footer button inside the layout, as a wizard's Next, and an input outside it.
    // The default region keeps one input mounted on every step; the header holds a stray
    // aria-current="step" that isn't the layout's.
    function renderWizard(steps: () => string[], step: () => number) {
      mount(() =>
        h('div', null, [
          h('input', { 'aria-label': 'Search', 'data-testid': 'outside' }),
          h(
            FormPage,
            { steps: steps(), step: step() },
            {
              header: () => h('p', { 'aria-current': 'step', tabindex: -1 }, 'Header'),
              default: () => [
                h('input', { 'aria-label': 'Notes', 'data-testid': 'kept' }),
                h('input', {
                  key: step(),
                  'aria-label': `Field ${step()}`,
                  'data-testid': 'field',
                }),
              ],
              footer: () => h('button', { type: 'button', 'data-testid': 'next' }, 'Next'),
            },
          ),
        ]),
      )
    }
    const current = () => list()!.querySelector('[aria-current="step"]')

    it('moves focus to the current step when the step changes from inside the layout', async () => {
      const step = ref(1)
      renderWizard(
        () => four,
        () => step.value,
      )
      await settle()
      expect(list()!.contains(document.activeElement)).toBe(false)
      ;(page.getByTestId('next').element() as HTMLElement).focus()
      step.value = 3
      await settle()
      expect(document.activeElement).toBe(items()[2])
      step.value = 2
      await settle()
      expect(document.activeElement).toBe(items()[1])
    })

    it('leaves focus alone when the step changes while focus is outside the layout', async () => {
      const step = ref(1)
      renderWizard(
        () => four,
        () => step.value,
      )
      await settle()
      const outside = page.getByTestId('outside').element() as HTMLElement
      outside.focus()
      step.value = 2
      await settle()
      expect(document.activeElement).toBe(outside)
    })

    it('moves focus to the current step when a click left focus on the page body', async () => {
      const step = ref(1)
      renderWizard(
        () => four,
        () => step.value,
      )
      await settle()
      ;(document.activeElement as HTMLElement | null)?.blur()
      expect(document.activeElement).toBe(document.body)
      step.value = 2
      await settle()
      expect(document.activeElement).toBe(items()[1])
    })

    it('moves focus to the current step when the focused field is replaced', async () => {
      const step = ref(1)
      renderWizard(
        () => four,
        () => step.value,
      )
      await settle()
      ;(page.getByTestId('field').element() as HTMLElement).focus()
      step.value = 2
      await settle()
      expect(document.activeElement).toBe(items()[1])
    })

    it('leaves focus in a field that stays when the step changes', async () => {
      const step = ref(1)
      renderWizard(
        () => four,
        () => step.value,
      )
      await settle()
      const kept = page.getByTestId('kept').element() as HTMLElement
      kept.focus()
      step.value = 3
      await settle()
      expect(document.activeElement).toBe(kept)
    })

    it('focuses the current step after steps are inserted', async () => {
      const steps = ref(['Account', 'Review'])
      const step = ref(1)
      renderWizard(
        () => steps.value,
        () => step.value,
      )
      await settle()
      steps.value = ['Account', 'Company', 'Review']
      await settle()
      ;(page.getByTestId('next').element() as HTMLElement).focus()
      step.value = 3
      await settle()
      expect(current()?.textContent).toContain('Review')
      expect(document.activeElement).toBe(current())
    })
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

  describe('narrow', () => {
    it('fits four long step titles in the column at 375 px', async () => {
      await page.viewport(375, 800)
      renderLayout(regions, {
        steps: [
          'Your account details',
          'Company and billing information',
          'Choose a plan',
          'Review and confirm',
        ],
        step: 2,
      })
      await settle()
      const column = box(list()!)
      for (const item of items()) {
        expect(box(item).right).toBeLessThanOrEqual(column.right + 0.5)
        expect(box(item).left).toBeGreaterThanOrEqual(column.left - 0.5)
      }
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
    })
  })

  describe('axe', () => {
    const states = ['default', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('form-page', { mode, state })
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
        await mountDemo('form-page', { state })
        await settle()
        await expectNoAxeViolations()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
      },
    )
  })
})
