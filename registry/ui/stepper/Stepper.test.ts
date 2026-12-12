import { ConfigProvider } from 'reka-ui'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  tab,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { Stepper, StepperDescription, StepperItem, StepperTitle, StepperTrigger } from '.'

beforeEach(() => page.viewport(1024, 800))
afterEach(() => {
  unmountAll()
  document.documentElement.removeAttribute('dir')
})

interface Step {
  title: string
  description?: string
  completed?: boolean
  disabled?: boolean
}

const checkoutSteps: Step[] = [
  { title: 'Cart', description: 'Review your items' },
  { title: 'Shipping', description: 'Where it goes' },
  { title: 'Payment' },
  { title: 'Review', description: 'Check and place the order' },
]

function stepper$(
  props: Record<string, unknown> = {},
  steps: Step[] = checkoutSteps,
  parts: { item?: string; trigger?: string; title?: string; description?: string } = {},
) {
  return h(Stepper, { 'aria-label': 'Checkout', ...props }, () =>
    steps.map((step, index) =>
      h(
        StepperItem,
        {
          step: index + 1,
          completed: step.completed,
          disabled: step.disabled,
          class: parts.item,
        },
        () =>
          h(StepperTrigger, { class: parts.trigger }, () => [
            h(StepperTitle, { class: parts.title }, () => step.title),
            step.description
              ? h(StepperDescription, { class: parts.description }, () => step.description)
              : null,
          ]),
      ),
    ),
  )
}

/** A stepper bound to a ref, as a page with `v-model` has it. */
function bound(start = 1, props: Record<string, unknown> = {}, steps: Step[] = checkoutSteps) {
  const value = ref(start)
  const emitted: number[] = []
  const root = render(() =>
    stepper$(
      {
        ...props,
        modelValue: value.value,
        'onUpdate:modelValue': (next: number) => {
          emitted.push(next)
          value.value = next
        },
      },
      steps,
    ),
  )
  return { value, emitted, root }
}

const triggers = (root: ParentNode = document) => [
  ...root.querySelectorAll<HTMLButtonElement>('button'),
]
const trigger = (title: string) =>
  triggers().find((button) => {
    // The title's own text, without the completed label read after it.
    const nodes = [...(button.querySelector('[data-slot="stepper-title"]')?.childNodes ?? [])]
    const text = nodes
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent)
    return text.join('').trim() === title
  })!
const markers = (root: ParentNode = document) => [
  ...root.querySelectorAll<HTMLElement>('[data-slot="stepper-marker"]'),
]
const lines = (root: ParentNode = document) => [
  ...root.querySelectorAll<HTMLElement>('[data-slot="stepper-line"]'),
]
const items = (root: ParentNode = document) => [...root.querySelectorAll<HTMLElement>('li')]

/** The computed value of one CSS property for a token utility class. */
function tokenValue(className: string, property: string) {
  const probe = document.createElement('span')
  probe.className = className
  document.body.append(probe)
  const value = getComputedStyle(probe).getPropertyValue(property)
  probe.remove()
  return value
}

describe('Stepper', () => {
  describe('choosing', () => {
    it('chooses a step on click and emits its number', async () => {
      const { value, emitted } = bound(2)
      await userEvent.click(trigger('Cart'))
      expect(value.value).toBe(1)
      expect(emitted).toEqual([1])
    })

    it('chooses the focused step with Enter and with Space', async () => {
      const { value } = bound(1, { linear: false })
      trigger('Payment').focus()
      await userEvent.keyboard('{Enter}')
      expect(value.value).toBe(3)
      trigger('Review').focus()
      await userEvent.keyboard(' ')
      expect(value.value).toBe(4)
    })

    it('starts on defaultValue without v-model', async () => {
      render(() => stepper$({ defaultValue: 2 }))
      expect(trigger('Shipping').getAttribute('aria-current')).toBe('step')
      await userEvent.click(trigger('Payment'))
      expect(trigger('Payment').getAttribute('aria-current')).toBe('step')
    })

    it('a linear stepper offers steps only up to the one after the active step', async () => {
      const { value } = bound(1)
      expect(trigger('Cart').disabled).toBe(false)
      expect(trigger('Shipping').disabled).toBe(false)
      expect(trigger('Payment').disabled).toBe(true)
      expect(trigger('Review').disabled).toBe(true)
      await userEvent.click(trigger('Review'), { force: true })
      expect(value.value).toBe(1)
      await userEvent.click(trigger('Shipping'))
      expect(value.value).toBe(2)
      expect(trigger('Payment').disabled).toBe(false)
    })

    it('a stepper with linear false offers every step', async () => {
      const { value } = bound(1, { linear: false })
      expect(triggers().every((button) => !button.disabled)).toBe(true)
      await userEvent.click(trigger('Review'))
      expect(value.value).toBe(4)
    })

    it("a disabled step can't be chosen and is left out of the tab order", async () => {
      const { value } = bound(1, { linear: false }, [
        { title: 'Cart' },
        { title: 'Shipping', disabled: true },
        { title: 'Payment' },
      ])
      expect(trigger('Shipping').disabled).toBe(true)
      await userEvent.click(trigger('Shipping'), { force: true })
      expect(value.value).toBe(1)
      trigger('Cart').focus()
      await tab()
      expect(document.activeElement).toBe(trigger('Payment'))
    })

    it('follows the page’s own change to v-model', async () => {
      const { value } = bound(1)
      value.value = 3
      await nextTick()
      expect(trigger('Payment').getAttribute('aria-current')).toBe('step')
    })

    it('chooses a step from a click event alone, as a screen reader in browse mode sends', async () => {
      const { value } = bound(1)
      trigger('Shipping').click()
      await nextTick()
      expect(value.value).toBe(2)
    })

    it('a linear stepper keeps steps marked completed, and the step after one, open after going back', async () => {
      const done = [
        { title: 'Cart', completed: true },
        { title: 'Shipping', completed: true },
        { title: 'Payment', completed: true },
        { title: 'Review' },
      ]
      const { value } = bound(4, {}, done)
      await userEvent.click(trigger('Cart'))
      expect(value.value).toBe(1)
      expect(trigger('Payment').disabled).toBe(false)
      expect(trigger('Review').disabled).toBe(false)
      await userEvent.click(trigger('Review'))
      expect(value.value).toBe(4)
    })

    it('keeps completed steps open after a step is removed and the rest renumbered', async () => {
      const steps = ref(['Cart', 'Shipping', 'Payment', 'Review'])
      const value = ref(4)
      render(() =>
        h(
          Stepper,
          {
            'aria-label': 'Checkout',
            modelValue: value.value,
            'onUpdate:modelValue': (next: number | undefined) =>
              (value.value = next ?? value.value),
          },
          () =>
            steps.value.map((title, index) =>
              h(StepperItem, { key: title, step: index + 1, completed: title !== 'Review' }, () =>
                h(StepperTrigger, null, () => h(StepperTitle, null, () => title)),
              ),
            ),
        ),
      )
      await nextTick()
      await userEvent.click(trigger('Cart'))
      steps.value = ['Cart', 'Payment', 'Review']
      await nextTick()
      expect(trigger('Payment').disabled).toBe(false)
      expect(trigger('Review').disabled).toBe(false)
    })

    it('ignores a Ctrl+click, as Reka ignores a Ctrl+press', async () => {
      const { value } = bound(1)
      await userEvent.click(trigger('Shipping'), { modifiers: ['Control'] } as never)
      trigger('Shipping').dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: true }))
      await nextTick()
      expect(value.value).toBe(1)
    })

    it('still chooses from a click alone after a press that never became a click', async () => {
      const { value } = bound(2)
      const payment = trigger('Payment')
      payment.dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true, button: 0, ctrlKey: true }),
      )
      payment.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }))
      await nextTick()
      value.value = 2
      await nextTick()
      payment.click()
      await nextTick()
      expect(value.value).toBe(3)
    })

    it('chooses on a click whose press a parent cancelled on pointerdown', async () => {
      const value = ref(1)
      render(() =>
        h('div', { onPointerdown: (event: PointerEvent) => event.preventDefault() }, [
          stepper$({
            linear: false,
            modelValue: value.value,
            'onUpdate:modelValue': (next: number | undefined) =>
              (value.value = next ?? value.value),
          }),
        ]),
      )
      await userEvent.click(trigger('Payment'))
      expect(value.value).toBe(3)
    })

    it('emits once per press when the parent refuses the change', async () => {
      const emitted: number[] = []
      render(() =>
        stepper$({ modelValue: 1, 'onUpdate:modelValue': (next: number) => emitted.push(next) }),
      )
      await userEvent.click(trigger('Shipping'))
      expect(emitted).toEqual([2])
    })
  })

  describe('keyboard', () => {
    it('Tab stops on each step that can be chosen, in order', async () => {
      bound(2)
      await tab()
      expect(document.activeElement).toBe(trigger('Cart'))
      await tab()
      expect(document.activeElement).toBe(trigger('Shipping'))
      await tab()
      expect(document.activeElement).toBe(trigger('Payment'))
      await tab()
      expect(document.activeElement).not.toBe(trigger('Review'))
    })

    it('moves focus with ArrowRight and ArrowLeft when horizontal, without choosing', async () => {
      const { value } = bound(1, { linear: false })
      trigger('Cart').focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(trigger('Shipping'))
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(trigger('Payment'))
      await userEvent.keyboard('{ArrowLeft}')
      expect(document.activeElement).toBe(trigger('Shipping'))
      expect(value.value).toBe(1)
    })

    it('moves focus with ArrowDown and ArrowUp when vertical', async () => {
      const { value } = bound(1, { linear: false, orientation: 'vertical' })
      trigger('Cart').focus()
      await userEvent.keyboard('{ArrowDown}')
      expect(document.activeElement).toBe(trigger('Shipping'))
      await userEvent.keyboard('{ArrowUp}')
      expect(document.activeElement).toBe(trigger('Cart'))
      expect(value.value).toBe(1)
    })

    it('moves in page order to a step shown after the others', async () => {
      const shown = ref(false)
      render(() =>
        h(Stepper, { 'aria-label': 'Checkout', linear: false }, () =>
          [
            { step: 1, title: 'Cart' },
            ...(shown.value ? [{ step: 2, title: 'Shipping' }] : []),
            { step: 3, title: 'Payment' },
          ].map((item) =>
            h(StepperItem, { key: item.title, step: item.step }, () =>
              h(StepperTrigger, null, () => h(StepperTitle, null, () => item.title)),
            ),
          ),
        ),
      )
      await nextTick()
      shown.value = true
      await nextTick()
      trigger('Cart').focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(trigger('Shipping'))
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(trigger('Payment'))
    })

    it('moves in page order after the steps are reordered in place', async () => {
      const order = ref(['Payment', 'Shipping', 'Cart'])
      render(() =>
        h(Stepper, { 'aria-label': 'Checkout', linear: false }, () =>
          order.value.map((title, index) =>
            h(StepperItem, { key: title, step: index + 1 }, () =>
              h(StepperTrigger, null, () => h(StepperTitle, null, () => title)),
            ),
          ),
        ),
      )
      await nextTick()
      order.value = ['Cart', 'Shipping', 'Payment']
      await nextTick()
      trigger('Cart').focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(trigger('Shipping'))
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(trigger('Payment'))
    })

    it('shows the focus ring on the focused step', async () => {
      bound(1)
      await tab()
      expect(getComputedStyle(trigger('Cart')).boxShadow).not.toBe('none')
    })
  })

  describe('states', () => {
    it('draws done, active and ahead markers from the tokens', () => {
      bound(2)
      const [cart, shipping, payment] = markers()
      const primary = tokenValue('bg-primary', 'background-color')
      expect(getComputedStyle(cart!).backgroundColor).toBe(primary)
      expect(cart!.querySelector('svg')).not.toBeNull()
      expect(cart!.textContent?.trim()).toBe('')

      expect(getComputedStyle(shipping!).backgroundColor).not.toBe(primary)
      expect(getComputedStyle(shipping!).borderTopColor).toBe(
        tokenValue('border border-primary', 'border-top-color'),
      )
      expect(getComputedStyle(shipping!).color).toBe(tokenValue('text-primary', 'color'))
      expect(shipping!.textContent?.trim()).toBe('2')

      expect(getComputedStyle(payment!).borderTopColor).toBe(
        tokenValue('border border-border', 'border-top-color'),
      )
      expect(payment!.textContent?.trim()).toBe('3')
      expect(payment!.querySelector('svg')).toBeNull()
    })

    it('shows a step marked completed ahead of the active one as done', () => {
      bound(1, { linear: false }, [
        { title: 'Cart' },
        { title: 'Shipping' },
        { title: 'Payment', completed: true },
      ])
      const payment = markers()[2]!
      expect(getComputedStyle(payment).backgroundColor).toBe(
        tokenValue('bg-primary', 'background-color'),
      )
      expect(payment.querySelector('svg')).not.toBeNull()
    })

    it('colours the line after a done step primary and the rest border, with none after the last', async () => {
      bound(2)
      await nextTick()
      const [afterCart, afterShipping, afterPayment] = lines()
      expect(lines()).toHaveLength(3)
      expect(getComputedStyle(afterCart!).backgroundColor).toBe(
        tokenValue('bg-primary', 'background-color'),
      )
      for (const line of [afterShipping!, afterPayment!]) {
        expect(getComputedStyle(line).backgroundColor).toBe(
          tokenValue('bg-border', 'background-color'),
        )
      }
      expect(items().at(-1)!.querySelector('[data-slot="stepper-line"]')).toBeNull()
    })

    it('keeps the active look and aria-current on an active step marked completed', () => {
      bound(2, {}, [
        { title: 'Cart' },
        { title: 'Shipping', completed: true },
        { title: 'Payment' },
      ])
      expect(trigger('Shipping').getAttribute('aria-current')).toBe('step')
      expect(trigger('Shipping').dataset.state).toBe('active')
      expect(items()[1]!.dataset.state).toBe('active')
      const shipping = markers()[1]!
      expect(shipping.querySelector('svg')).toBeNull()
      expect(shipping.textContent?.trim()).toBe('2')
      expect(getComputedStyle(shipping).color).toBe(tokenValue('text-primary', 'color'))
    })

    it('with linear false, shows only steps marked completed as done, not steps skipped', async () => {
      const { value } = bound(1, { linear: false }, [
        { title: 'Cart', completed: true },
        { title: 'Shipping' },
        { title: 'Payment' },
      ])
      await userEvent.click(trigger('Payment'))
      expect(value.value).toBe(3)
      expect(trigger('Shipping').dataset.state).toBe('inactive')
      expect(items()[1]!.dataset.state).toBe('inactive')
      const [cart, shipping] = markers()
      expect(cart!.querySelector('svg')).not.toBeNull()
      expect(shipping!.querySelector('svg')).toBeNull()
      expect(shipping!.textContent?.trim()).toBe('2')
      await expect
        .element(page.getByRole('button', { name: 'Shipping', exact: true }))
        .toBeInTheDocument()
      expect(getComputedStyle(lines()[1]!).backgroundColor).toBe(
        tokenValue('bg-border', 'background-color'),
      )
    })

    it('greys a step that can’t be chosen', () => {
      bound(1)
      expect(getComputedStyle(trigger('Review')).color).toBe(
        tokenValue('text-disabled-foreground', 'color'),
      )
    })
  })

  describe('accessibility', () => {
    it('is a group named by the caller, with no name of its own without one', () => {
      bound(1)
      expect(page.getByRole('group', { name: 'Checkout' }).query()).not.toBeNull()
      unmountAll()
      render(() =>
        h(Stepper, null, () =>
          h(StepperItem, { step: 1 }, () =>
            h(StepperTrigger, null, () => h(StepperTitle, null, () => 'Cart')),
          ),
        ),
      )
      const group = document.querySelector('[role="group"]')!
      expect(group.hasAttribute('aria-label')).toBe(false)
    })

    it('marks the root data-linear only when linear', () => {
      bound(1)
      expect(document.querySelector('[role="group"]')!.hasAttribute('data-linear')).toBe(true)
      unmountAll()
      bound(1, { linear: false })
      expect(document.querySelector('[role="group"]')!.hasAttribute('data-linear')).toBe(false)
    })

    it('lists the steps in an ordered list', () => {
      bound(1)
      const list = document.querySelector('ol')!
      expect(list).not.toBeNull()
      expect(items(list)).toHaveLength(4)
      for (const item of items(list)) {
        expect(item.hasAttribute('aria-current')).toBe(false)
        expect(item.hasAttribute('disabled')).toBe(false)
      }
    })

    it('names each trigger by its title then its description, so the name holds its visible text', async () => {
      bound(1)
      await expect
        .element(page.getByRole('button', { name: 'Shipping Where it goes', exact: true }))
        .toBeInTheDocument()
      await expect
        .element(page.getByRole('button', { name: 'Payment', exact: true }))
        .toBeInTheDocument()
      for (const button of triggers()) {
        expect(button.hasAttribute('aria-labelledby')).toBe(false)
        expect(button.hasAttribute('aria-describedby')).toBe(false)
      }
    })

    it('marks only the active trigger with aria-current="step"', () => {
      bound(2)
      expect(triggers().map((button) => button.getAttribute('aria-current'))).toEqual([
        null,
        'step',
        null,
        null,
      ])
    })

    it('ends a done step’s name with completedLabel', async () => {
      bound(3, { completedLabel: 'Done' })
      await expect
        .element(page.getByRole('button', { name: 'Cart Done Review your items', exact: true }))
        .toBeInTheDocument()
      await expect
        .element(page.getByRole('button', { name: 'Shipping Done Where it goes', exact: true }))
        .toBeInTheDocument()
      await expect
        .element(page.getByRole('button', { name: 'Payment', exact: true }))
        .toBeInTheDocument()
      unmountAll()
      bound(2)
      await expect
        .element(
          page.getByRole('button', { name: 'Cart Completed Review your items', exact: true }),
        )
        .toBeInTheDocument()
    })

    it('hides the markers from screen readers', () => {
      bound(2)
      for (const marker of markers()) expect(marker.getAttribute('aria-hidden')).toBe('true')
    })
  })

  describe('announcing', () => {
    const regions = () =>
      [...document.querySelectorAll<HTMLElement>('[role="status"]')].filter(
        (region) => !region.hidden && region.closest('[hidden]') === null,
      )

    it('says stepLabel in a polite region when the active step changes', async () => {
      const { value } = bound(1)
      await nextTick()
      expect(regions()).toHaveLength(1)
      const [region] = regions()
      expect(region!.getAttribute('aria-live') ?? 'polite').toBe('polite')
      await userEvent.click(trigger('Shipping'))
      await expect.poll(() => region!.textContent?.trim()).toBe('Step 2 of 4')
      value.value = 3
      await expect.poll(() => region!.textContent?.trim()).toBe('Step 3 of 4')
    })

    it('fills {step} and {total} into a stepLabel of the caller’s', async () => {
      bound(1, { stepLabel: 'Étape {step} sur {total}' })
      await userEvent.click(trigger('Shipping'))
      await expect.poll(() => regions()[0]?.textContent?.trim()).toBe('Étape 2 sur 4')
    })

    it('exposes no English text of Reka’s', async () => {
      bound(1, { stepLabel: 'Étape {step} sur {total}' })
      await userEvent.click(trigger('Shipping'))
      await nextTick()
      for (const region of regions()) expect(region.textContent).not.toMatch(/Step \d/)
      expect(document.querySelector('[aria-label="progress"]')).toBeNull()
    })
  })

  describe('layout', () => {
    it('lays the steps in a row when horizontal', () => {
      bound(1)
      const [a, b] = items().map((item) => item.getBoundingClientRect())
      expect(b!.left).toBeGreaterThanOrEqual(a!.right - 1)
      expect(Math.abs(b!.top - a!.top)).toBeLessThan(1)
    })

    it('stacks the steps when vertical, each marker beside its text', () => {
      bound(1, { orientation: 'vertical' })
      const [a, b] = items().map((item) => item.getBoundingClientRect())
      expect(b!.top).toBeGreaterThanOrEqual(a!.bottom - 1)
      const marker = markers()[0]!.getBoundingClientRect()
      const title = items()[0]!
        .querySelector('[data-slot="stepper-title"]')!
        .getBoundingClientRect()
      expect(title.left).toBeGreaterThanOrEqual(marker.right)
      expect(title.top).toBeLessThan(marker.bottom)
    })

    it('merges class last on each part', () => {
      render(() =>
        stepper$({ class: 'gap-0' }, checkoutSteps, {
          item: 'part-item',
          trigger: 'part-trigger',
          title: 'part-title',
          description: 'part-description',
        }),
      )
      expect(document.querySelector('[role="group"]')!.className).toMatch(/gap-0$/)
      expect(items()[0]!.className).toMatch(/part-item$/)
      expect(triggers()[0]!.className).toMatch(/part-trigger$/)
      expect(document.querySelector('[data-slot="stepper-title"]')!.className).toMatch(
        /part-title$/,
      )
      expect(document.querySelector('[data-slot="stepper-description"]')!.className).toMatch(
        /part-description$/,
      )
    })

    it.each(['horizontal', 'vertical'] as const)(
      'fits four steps with descriptions at 375 px (%s)',
      async (orientation) => {
        await page.viewport(375, 800)
        bound(2, { orientation })
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(375)
        const group = document.querySelector('[role="group"]')!.getBoundingClientRect()
        for (const item of items()) {
          expect(item.getBoundingClientRect().right).toBeLessThanOrEqual(group.right + 1)
        }
      },
    )
  })

  describe('direction', () => {
    it.each(['page', 'provider without dir'] as const)(
      'runs right to left and steps with ArrowLeft on an RTL page (%s)',
      async (setup) => {
        render(() =>
          h('div', { dir: 'rtl' }, [
            setup === 'page'
              ? stepper$({ linear: false })
              : h(ConfigProvider, null, () => stepper$({ linear: false })),
          ]),
        )
        const [a, b] = items().map((item) => item.getBoundingClientRect())
        expect(b!.right).toBeLessThanOrEqual(a!.left + 1)
        trigger('Cart').focus()
        await userEvent.keyboard('{ArrowLeft}')
        expect(document.activeElement).toBe(trigger('Shipping'))
        await userEvent.keyboard('{ArrowRight}')
        expect(document.activeElement).toBe(trigger('Cart'))
      },
    )

    it('steps the right way after the page flips its direction with no interaction', async () => {
      render(() => stepper$({ linear: false }))
      await nextTick()
      document.documentElement.setAttribute('dir', 'rtl')
      await new Promise((resolve) => requestAnimationFrame(resolve))
      await nextTick()
      trigger('Cart').focus()
      await userEvent.keyboard('{ArrowLeft}')
      expect(document.activeElement).toBe(trigger('Shipping'))
    })

    it('keeps a dir set on the stepper', async () => {
      render(() => stepper$({ linear: false, dir: 'rtl' }))
      expect(document.querySelector('[role="group"]')!.getAttribute('dir')).toBe('rtl')
      trigger('Cart').focus()
      await userEvent.keyboard('{ArrowLeft}')
      expect(document.activeElement).toBe(trigger('Shipping'))
    })
  })

  describe('axe', () => {
    it.each(['light', 'dark'] as const)('reports no violations in the %s demo', async (mode) => {
      await mountDemo('stepper', { mode })
      await expectNoAxeViolations()
    })

    it('reports no violations in the demo at 375 px', async () => {
      await page.viewport(375, 800)
      await mountDemo('stepper')
      await expectNoAxeViolations()
    })
  })
})
