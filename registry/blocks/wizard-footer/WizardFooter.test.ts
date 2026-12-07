import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import {
  expectNoAxeViolations,
  focused,
  mountDemo,
  press,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { WizardFooter } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

/** Mounts one footer in a native form with a field, bound to a step ref, recording emits and submits. */
function renderFooter(
  props: Record<string, unknown> = {},
  {
    step = 2,
    slot,
    blurMessage = false,
  }: { step?: number; slot?: string; blurMessage?: boolean } = {},
) {
  const current = ref(step)
  // Like a form that validates on blur: leaving the field shows a message above the footer.
  const message = ref('')
  const emitted: { back: number; all: string[] } = { back: 0, all: [] }
  const submits = ref(0)
  render(() =>
    h(
      'form',
      {
        onSubmit: (event: Event) => {
          event.preventDefault()
          submits.value += 1
        },
      },
      [
        h('label', { for: 'name' }, 'Name'),
        h('input', {
          id: 'name',
          name: 'name',
          onBlur: () => {
            if (blurMessage) message.value = "Enter the customer's name."
          },
        }),
        message.value ? h('p', message.value) : null,
        h(
          WizardFooter,
          {
            step: current.value,
            stepCount: 3,
            onBack: () => {
              emitted.back += 1
              emitted.all.push('back')
            },
            ...props,
          },
          slot ? { default: () => [h('p', { role: 'status' }, slot)], _: 1 } : undefined,
        ),
      ],
    ),
  )
  return { current, emitted, submits }
}

const root = () => document.querySelector<HTMLElement>('[data-slot="wizard-footer"]')!
const buttons = () => [...root().querySelectorAll('button')]
const back = () => page.getByRole('button', { name: 'Back' }).element() as HTMLButtonElement
const primary = () => buttons().at(-1)!
const box = (element: Element) => element.getBoundingClientRect()

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('WizardFooter', () => {
  describe('structure', () => {
    it('shows Back then Next, the primary last, with default labels', async () => {
      const { emitted, submits } = renderFooter()
      await settle()
      expect(buttons().map((button) => button.textContent?.trim())).toEqual(['Back', 'Next'])
      expect(back().getAttribute('type')).toBe('button')
      expect(primary().getAttribute('type')).toBe('submit')
      expect(primary().className).toContain('bg-primary')
      expect(back().className).toContain('border')
      expect(emitted.all).toEqual([])
      expect(submits.value).toBe(0)
    })

    it('has no Back on the first step', async () => {
      renderFooter({}, { step: 1 })
      await settle()
      expect(buttons().map((button) => button.textContent?.trim())).toEqual(['Next'])
    })

    it('reads finishLabel on the last step', async () => {
      renderFooter({}, { step: 3 })
      await settle()
      expect(primary().textContent?.trim()).toBe('Finish')
      unmountAll()
      renderFooter({ finishLabel: 'Create customer' }, { step: 3 })
      await settle()
      expect(primary().textContent?.trim()).toBe('Create customer')
    })

    it('uses the labels it is given', async () => {
      renderFooter({ backLabel: 'Previous', nextLabel: 'Continue' })
      await settle()
      expect(buttons().map((button) => button.textContent?.trim())).toEqual([
        'Previous',
        'Continue',
      ])
    })

    it('puts the default slot at the start of the row, before the buttons', async () => {
      renderFooter({}, { slot: 'Draft saved.' })
      await settle()
      const status = root().querySelector('[role="status"]')!
      expect(status.textContent).toBe('Draft saved.')
      expect(status.compareDocumentPosition(back()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })

    it('passes attributes and class to the root', async () => {
      renderFooter({ class: 'mt-gap-lg', 'data-test': 'footer', id: 'wizard' })
      await settle()
      expect(root().classList.contains('mt-gap-lg')).toBe(true)
      expect(root().dataset.test).toBe('footer')
      expect(root().id).toBe('wizard')
    })
  })

  describe('moving', () => {
    it('keeps a Back click when leaving the field shows a message above the footer', async () => {
      const { emitted } = renderFooter({}, { blurMessage: true })
      await settle()
      ;(document.getElementById('name') as HTMLInputElement).focus()
      await userEvent.click(back(), { position: { x: 4, y: 2 } })
      await settle()
      expect(emitted.back).toBe(1)
    })

    it('keeps a Next click when leaving the field shows a message above the footer', async () => {
      const { submits } = renderFooter({}, { blurMessage: true })
      await settle()
      ;(document.getElementById('name') as HTMLInputElement).focus()
      await userEvent.click(primary(), { position: { x: 4, y: 2 } })
      await settle()
      expect(submits.value).toBe(1)
    })

    it('emits back once per click on Back', async () => {
      const { emitted, submits } = renderFooter()
      await settle()
      await userEvent.click(back())
      expect(emitted.back).toBe(1)
      await userEvent.click(back())
      expect(emitted.back).toBe(2)
      expect(submits.value).toBe(0)
    })

    it('submits the form from the primary button and from Enter in a field, emitting nothing', async () => {
      const { emitted, submits } = renderFooter()
      await settle()
      await userEvent.click(primary())
      expect(submits.value).toBe(1)
      ;(document.getElementById('name') as HTMLInputElement).focus()
      await press('Enter')
      expect(submits.value).toBe(2)
      expect(emitted.all).toEqual([])
    })
  })

  describe('loading', () => {
    it('shows loading on the primary button and blocks its submit', async () => {
      const { submits } = renderFooter({ loading: true }, { step: 3 })
      await settle()
      expect(primary().getAttribute('aria-busy')).toBe('true')
      await userEvent.click(primary(), { force: true })
      expect(submits.value).toBe(0)
    })

    it('makes Back aria-disabled and silent while loading', async () => {
      const { emitted } = renderFooter({ loading: true })
      await settle()
      expect(back().getAttribute('aria-disabled')).toBe('true')
      await userEvent.click(back(), { force: true })
      expect(emitted.back).toBe(0)
    })
  })

  describe('step range', () => {
    it('shows the nearest end for a step outside the range, and emits nothing', async () => {
      const cases: [number, string[]][] = [
        [9, ['Back', 'Finish']],
        [0, ['Next']],
        [-2, ['Next']],
        [Number.NaN, ['Next']],
      ]
      for (const [step, labels] of cases) {
        const { emitted } = renderFooter({}, { step })
        await settle()
        expect(
          buttons().map((button) => button.textContent?.trim()),
          String(step),
        ).toEqual(labels)
        expect(emitted.all).toEqual([])
        unmountAll()
      }
    })
  })

  describe('demo', () => {
    const steps = () => [...document.querySelectorAll('[data-slot="form-page-steps"] li')]
    const current = () =>
      document.querySelector<HTMLElement>('[data-slot="form-page-steps"] [aria-current="step"]')

    it('moves on with Next, back with Back, and saves with Finish', async () => {
      await mountDemo('wizard-footer')
      await settle()
      expect(steps()).toHaveLength(3)
      expect(current()?.textContent).toContain('Contact')

      await userEvent.click(page.getByRole('button', { name: 'Next' }))
      await expect.poll(() => current()?.textContent).toContain('Company')
      await settle()
      expect(focused()).toBe(current())

      await userEvent.click(page.getByRole('button', { name: 'Back' }))
      await expect.poll(() => current()?.textContent).toContain('Contact')

      await userEvent.click(page.getByRole('button', { name: 'Next' }))
      await expect.poll(() => current()?.textContent).toContain('Company')
      await userEvent.click(page.getByRole('button', { name: 'Next' }))
      await expect.poll(() => current()?.textContent).toContain('Review')
      await userEvent.click(page.getByRole('button', { name: 'Create customer' }))
      await expect
        .poll(() => document.querySelector('[role="status"]')?.textContent, { timeout: 3000 })
        .toContain('Customer created.')
    })

    it('returns focus to the current step after Back to the first step', async () => {
      await mountDemo('wizard-footer')
      await settle()
      await userEvent.click(page.getByRole('button', { name: 'Next' }))
      await expect.poll(() => current()?.textContent).toContain('Company')
      await userEvent.click(page.getByRole('button', { name: 'Back' }))
      await expect.poll(() => current()?.textContent).toContain('Contact')
      await settle()
      expect(focused()).toBe(current())
    })

    it('clears the saved status on Back, and starts a blank customer after one is created', async () => {
      await mountDemo('wizard-footer', { state: 'loading' })
      await settle()
      await userEvent.click(page.getByRole('button', { name: 'default' }))
      await settle()
      for (let next = 0; next < 2; next++) {
        await userEvent.click(page.getByRole('button', { name: 'Next' }))
        await settle()
      }
      await userEvent.click(page.getByRole('button', { name: 'Create customer' }))
      const status = () => document.querySelector('[role="status"]')?.textContent ?? ''
      await expect.poll(status, { timeout: 3000 }).toContain('Customer created.')
      // The created customer can't be sent twice: the form starts over, blank.
      await expect.poll(() => current()?.textContent).toContain('Contact')
      expect(
        (page.getByRole('textbox', { name: /^Name/ }).element() as HTMLInputElement).value,
      ).toBe('')
      await userEvent.fill(page.getByRole('textbox', { name: /^Name/ }), 'Grace Hopper')
      await userEvent.fill(page.getByRole('textbox', { name: /^Email/ }), 'grace@example.com')
      await userEvent.click(page.getByRole('button', { name: 'Next' }))
      await expect.poll(() => current()?.textContent).toContain('Company')
      expect(status()).toBe('')
      await userEvent.click(page.getByRole('button', { name: 'Back' }))
      expect(status()).toBe('')
    })

    it('clears the last state messages when the demo state changes', async () => {
      await mountDemo('wizard-footer')
      await settle()
      await userEvent.fill(page.getByRole('textbox', { name: /^Name/ }), '')
      await userEvent.click(page.getByRole('button', { name: 'Next' }))
      await expect.poll(() => document.body.textContent).toContain("Enter the customer's name.")
      await userEvent.click(page.getByRole('button', { name: 'long' }))
      await settle()
      await userEvent.click(page.getByRole('button', { name: 'default' }))
      await settle()
      expect(current()?.textContent).toContain('Contact')
      expect(document.body.textContent).not.toContain("Enter the customer's name.")
    })

    it('keeps a demo state chosen while a save runs', async () => {
      await mountDemo('wizard-footer', { state: 'error' })
      await settle()
      await userEvent.click(page.getByRole('button', { name: 'Create customer' }))
      await userEvent.click(page.getByRole('button', { name: 'long' }))
      await new Promise((done) => setTimeout(done, 900))
      await settle()
      expect(current()?.textContent).toContain('Company and billing plan')
      expect(
        (page.getByRole('textbox', { name: /^Company/ }).element() as HTMLInputElement).value,
      ).toContain('Basic Learning')
    })

    it('hides the failure alert once a retry succeeds', async () => {
      await mountDemo('wizard-footer', { state: 'error' })
      await settle()
      expect(document.querySelector('[role="alert"]')).toBeTruthy()
      await userEvent.click(page.getByRole('button', { name: 'Create customer' }))
      await expect
        .poll(() => document.querySelector('[role="status"]')?.textContent, { timeout: 3000 })
        .toContain('Customer created.')
      expect(document.querySelector('[role="alert"]')).toBeNull()
    })

    it('wraps a long status onto its own line at 375 px without scrolling sideways', async () => {
      await page.viewport(375, 800)
      await mountDemo('wizard-footer', { state: 'long' })
      await settle()
      const status = root().querySelector('[role="status"]')!
      expect(status.textContent?.length).toBeGreaterThan(60)
      expect(box(status).bottom).toBeLessThanOrEqual(box(back()).top + 1)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
    })

    it('stays on a step whose fields are invalid and shows why', async () => {
      await mountDemo('wizard-footer')
      await settle()
      await userEvent.fill(page.getByRole('textbox', { name: /^Name/ }), '')
      await userEvent.click(page.getByRole('button', { name: 'Next' }))
      await expect.poll(() => document.body.textContent).toContain("Enter the customer's name.")
      expect(current()?.textContent).toContain('Contact')
    })
  })

  describe('responsive', () => {
    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'loading', 'error', 'long']) {
        await mountDemo('wizard-footer', { state })
        await settle()
        expect(root(), state).toBeTruthy()
        expect(document.documentElement.scrollWidth, state).toBeLessThanOrEqual(window.innerWidth)
        expect(root().scrollWidth, state).toBeLessThanOrEqual(root().clientWidth + 1)
        unmountAll()
      }
    })

    it('makes Back and the primary button at least control-md tall at 375 px', async () => {
      await page.viewport(375, 800)
      renderFooter()
      await settle()
      const min = length('var(--spacing-control-md)')
      expect(box(back()).height).toBeGreaterThanOrEqual(min - 0.5)
      expect(box(primary()).height).toBeGreaterThanOrEqual(min - 0.5)
    })
  })

  describe('axe', () => {
    const states = ['default', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('wizard-footer', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('wizard-footer', { state })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })
  })
})
