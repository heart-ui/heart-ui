import { ConfigProvider } from 'reka-ui'
import { page, userEvent } from 'vitest/browser'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick, reactive, ref } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  tab,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { Form, FormDescription, FormField, FormLabel, type FormError } from '@/components/ui/form'
import { inputVariants } from '@/components/ui/input'
import { NumberInput, numberInputVariants } from '.'

afterEach(unmountAll)

/** A number input bound to a ref, recording every update. */
function bound(initial: number | undefined, props: Record<string, unknown> = {}, locale?: string) {
  const value = ref<number | undefined>(initial)
  const updates: (number | undefined)[] = []
  const field = () =>
    h(NumberInput, {
      modelValue: value.value,
      'onUpdate:modelValue': (next: number | undefined) => {
        updates.push(next)
        value.value = next
      },
      'aria-label': 'Quantity',
      ...props,
    })
  const root = render(() =>
    h('div', { class: 'w-80 p-4' }, [locale ? h(ConfigProvider, { locale }, field) : field()]),
  )
  return { root, value, updates }
}

const wrapper = (root: Element) => root.querySelector<HTMLElement>('[data-slot="number-input"]')!
const field = (root: Element) => root.querySelector<HTMLInputElement>('[role="spinbutton"]')!
const decrease = (root: Element) =>
  root.querySelector<HTMLButtonElement>('[data-slot="number-input-decrement"]')!
const increase = (root: Element) =>
  root.querySelector<HTMLButtonElement>('[data-slot="number-input-increment"]')!

async function typeAndCommit(root: Element, text: string) {
  await userEvent.clear(field(root))
  if (text) await userEvent.type(field(root), text)
  await userEvent.keyboard('{Enter}')
  await nextTick()
}

describe('NumberInput', () => {
  describe('keyboard', () => {
    it('is a spinbutton with its value and limits', async () => {
      const { root } = bound(5, { min: 0, max: 20 })
      await nextTick()
      const input = field(root)
      expect(input.value).toBe('5')
      expect(input.getAttribute('aria-valuenow')).toBe('5')
      expect(input.getAttribute('aria-valuemin')).toBe('0')
      expect(input.getAttribute('aria-valuemax')).toBe('20')
      expect(input.getAttribute('aria-label')).toBe('Quantity')
    })

    it('steps with the arrow and page keys and jumps with Home and End', async () => {
      const { root, updates } = bound(50, { min: 0, max: 200, step: 2 })
      field(root).focus()
      await userEvent.keyboard('{ArrowUp}')
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      await userEvent.keyboard('{PageUp}')
      await userEvent.keyboard('{PageDown}')
      await userEvent.keyboard('{End}')
      await userEvent.keyboard('{Home}')
      expect(updates).toEqual([52, 50, 48, 68, 48, 200, 0])
    })

    it('ignores the mouse wheel on a focused field', async () => {
      const { root, updates } = bound(5)
      field(root).focus()
      field(root).dispatchEvent(
        new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true }),
      )
      field(root).dispatchEvent(
        new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true }),
      )
      await nextTick()
      expect(updates).toEqual([])
    })
  })

  describe('typing and limits', () => {
    it('commits typed text on Enter and on blur', async () => {
      const { root, value } = bound(5)
      await typeAndCommit(root, '17')
      expect(value.value).toBe(17)
      await userEvent.clear(field(root))
      await userEvent.type(field(root), '23')
      await userEvent.click(document.body)
      await nextTick()
      expect(value.value).toBe(23)
    })

    it('clamps to min and max and snaps to the step', async () => {
      const { root, value } = bound(20, { min: 10, max: 50, step: 5 })
      await typeAndCommit(root, '5')
      expect(value.value).toBe(10)
      await typeAndCommit(root, '32')
      expect(value.value).toBe(30)
      expect(field(root).value).toBe('30')
    })

    it('shows what the parent holds when it keeps an empty value', async () => {
      const root = render(() =>
        h(NumberInput, {
          modelValue: undefined,
          'onUpdate:modelValue': () => {},
          'aria-label': 'Quantity',
        }),
      )
      field(root).focus()
      await userEvent.keyboard('{ArrowUp}')
      await nextTick()
      expect(field(root).value).toBe('')
      expect(field(root).hasAttribute('aria-valuenow')).toBe(false)
    })

    it('emits undefined when the field is cleared', async () => {
      const { root, value, updates } = bound(5)
      await typeAndCommit(root, '')
      expect(value.value).toBeUndefined()
      expect(updates.at(-1)).toBeUndefined()
      expect(field(root).value).toBe('')
    })

    it('disables the button and the key at each limit', async () => {
      const { root, updates } = bound(10, { min: 0, max: 10 })
      await nextTick()
      expect(increase(root).disabled).toBe(true)
      expect(decrease(root).disabled).toBe(false)
      field(root).focus()
      await userEvent.keyboard('{ArrowUp}')
      expect(updates).toEqual([])
      await userEvent.keyboard('{Home}')
      await nextTick()
      expect(decrease(root).disabled).toBe(true)
      expect(increase(root).disabled).toBe(false)
    })
  })

  describe('buttons', () => {
    it('step the value and keep focus in the field', async () => {
      const { root, updates } = bound(5, { step: 0.5 })
      await userEvent.click(increase(root))
      await userEvent.click(decrease(root))
      await userEvent.click(decrease(root))
      expect(updates).toEqual([5.5, 5, 4.5])
      expect(document.activeElement).toBe(field(root))
    })

    it('are named by their labels, English by default, and stay out of the tab order', async () => {
      const { root } = bound(5)
      expect(decrease(root).getAttribute('aria-label')).toBe('Decrease')
      expect(increase(root).getAttribute('aria-label')).toBe('Increase')
      await tab()
      expect(document.activeElement).toBe(field(root))
      await tab()
      expect(root.contains(document.activeElement)).toBe(false)

      unmountAll()
      const named = bound(5, { decreaseLabel: 'Bớt', increaseLabel: 'Thêm' })
      expect(decrease(named.root).getAttribute('aria-label')).toBe('Bớt')
      expect(increase(named.root).getAttribute('aria-label')).toBe('Thêm')
    })

    it('are disabled with the field', async () => {
      const { root, updates } = bound(5, { disabled: true })
      await nextTick()
      expect(field(root).disabled).toBe(true)
      expect(decrease(root).disabled).toBe(true)
      expect(increase(root).disabled).toBe(true)
      increase(root).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
      await nextTick()
      expect(updates).toEqual([])
    })
  })

  describe('format', () => {
    it('shows a currency in the provider locale and reads typed text back', async () => {
      const { root, value } = bound(
        1234.5,
        { formatOptions: { style: 'currency', currency: 'EUR' }, step: 0.01 },
        'de-DE',
      )
      await nextTick()
      expect(field(root).value.replace(/\s/g, ' ')).toBe('1.234,50 €')
      await typeAndCommit(root, '2.000,25')
      expect(value.value).toBe(2000.25)
    })

    it('shows a percent', async () => {
      const { root } = bound(0.25, { formatOptions: { style: 'percent' }, step: 0.01 }, 'en-US')
      await nextTick()
      expect(field(root).value).toBe('25%')
      field(root).focus()
      await userEvent.keyboard('{ArrowUp}')
      await nextTick()
      expect(field(root).value).toBe('26%')
    })
  })

  describe('variants', () => {
    it.each(['sm', 'md', 'lg'] as const)('matches the input height at %s', (size) => {
      const { root } = bound(5, { size })
      const height = inputVariants({ size })
        .split(' ')
        .find((name) => name.startsWith('h-'))!
      expect(wrapper(root).classList.contains(height)).toBe(true)
      for (const name of numberInputVariants({ size }).split(' ')) {
        expect(wrapper(root).classList.contains(name), name).toBe(true)
      }
    })

    it('marks an invalid field and draws the danger border', async () => {
      const { root } = bound(5, { invalid: true })
      await nextTick()
      expect(field(root).getAttribute('aria-invalid')).toBe('true')
      expect(wrapper(root).classList.contains('border-danger')).toBe(true)
    })

    it('merges class last on the wrapper', () => {
      const { root } = bound(5, { class: 'w-40 rounded-none' })
      expect(wrapper(root).classList.contains('w-40')).toBe(true)
      expect(wrapper(root).classList.contains('w-full')).toBe(false)
      expect(wrapper(root).classList.contains('rounded-none')).toBe(true)
      expect(wrapper(root).classList.contains('rounded-input')).toBe(false)
    })

    it('draws the focus ring on the wrapper while the field has focus', async () => {
      const { root } = bound(5)
      expect(wrapper(root).hasAttribute('data-focused')).toBe(false)
      await tab()
      expect(wrapper(root).hasAttribute('data-focused')).toBe(true)
      expect(getComputedStyle(wrapper(root)).boxShadow).not.toBe('none')
      field(root).blur()
      await nextTick()
      expect(wrapper(root).hasAttribute('data-focused')).toBe(false)
    })
  })

  describe('attributes', () => {
    it('passes native and aria attributes to the field, not the wrapper', () => {
      const { root } = bound(undefined, {
        placeholder: 'Any',
        id: 'seats',
        'aria-describedby': 'seats-hint',
        'data-test': 'x',
      })
      const input = field(root)
      expect(input.placeholder).toBe('Any')
      expect(input.id).toBe('seats')
      expect(input.getAttribute('aria-describedby')).toBe('seats-hint')
      expect(input.getAttribute('data-test')).toBe('x')
      expect(wrapper(root).hasAttribute('placeholder')).toBe(false)
      expect(wrapper(root).hasAttribute('id')).toBe(false)
    })

    it('locks buttons and keys when readonly', async () => {
      const { root, updates } = bound(5, { readonly: true })
      await nextTick()
      expect(field(root).readOnly).toBe(true)
      expect(increase(root).disabled).toBe(true)
      expect(decrease(root).disabled).toBe(true)
      field(root).focus()
      await userEvent.keyboard('{ArrowUp}{End}')
      expect(updates).toEqual([])
    })

    it('sets no aria-roledescription unless the caller does', () => {
      const { root } = bound(5)
      expect(field(root).hasAttribute('aria-roledescription')).toBe(false)
      unmountAll()
      const own = bound(5, { 'aria-roledescription': 'Zähler' })
      expect(field(own.root).getAttribute('aria-roledescription')).toBe('Zähler')
    })
  })

  describe('form events', () => {
    function inForm(initial: number, props: Record<string, unknown> = {}, keep = false) {
      const onInput = vi.fn()
      const onChange = vi.fn()
      const value = ref(initial)
      const root = render(() =>
        h('form', { onInput, onChange, onSubmit: (event: Event) => event.preventDefault() }, [
          h(NumberInput, {
            modelValue: value.value,
            'onUpdate:modelValue': (next: number | undefined) => {
              if (!keep) value.value = next!
            },
            name: 'qty',
            'aria-label': 'Quantity',
            ...props,
          }),
        ]),
      )
      return { root, value, onInput, onChange, form: () => root.querySelector('form')! }
    }

    it('submits the raw number under its name, not the formatted text', async () => {
      const { form } = inForm(1234.5, { formatOptions: { style: 'currency', currency: 'USD' } })
      await nextTick()
      expect(new FormData(form()).get('qty')).toBe('1234.5')
      expect(field(form()).name).toBe('')
    })

    it('fires input and change from the field for a step by a button or key', async () => {
      const { root, onInput, onChange, form } = inForm(5)
      field(root).focus()
      await userEvent.keyboard('{ArrowUp}')
      await nextTick()
      await nextTick()
      expect(onInput).toHaveBeenCalledTimes(1)
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onChange.mock.calls[0]![0].target).toBe(field(root))
      await userEvent.click(increase(root))
      await nextTick()
      await nextTick()
      expect(onChange).toHaveBeenCalledTimes(2)
      expect(new FormData(form()).get('qty')).toBe('7')
    })

    it('fires nothing for a change the page makes or the parent rejects', async () => {
      const page_ = inForm(5)
      await nextTick()
      page_.onInput.mockClear()
      page_.onChange.mockClear()
      page_.value.value = 9
      await nextTick()
      await nextTick()
      expect(page_.onInput).not.toHaveBeenCalled()
      expect(page_.onChange).not.toHaveBeenCalled()
      unmountAll()

      const kept = inForm(5, {}, true)
      field(kept.root).focus()
      await userEvent.keyboard('{ArrowUp}')
      await nextTick()
      await nextTick()
      expect(kept.onInput).not.toHaveBeenCalled()
      expect(kept.onChange).not.toHaveBeenCalled()
    })

    it('fires input and change once for a touch tap on a button', async () => {
      const { root, onInput, onChange, value } = inForm(5)
      const tap = (type: string) =>
        increase(root).dispatchEvent(
          new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'touch', button: 0 }),
        )
      await nextTick()
      tap('pointerdown')
      tap('pointerup')
      await nextTick()
      await nextTick()
      expect(value.value).toBe(6)
      expect(onInput).toHaveBeenCalledTimes(1)
      expect(onChange).toHaveBeenCalledTimes(1)
    })

    it('keeps firing for every repeat of a held button, also after the pointer leaves', async () => {
      const { root, onChange, value } = inForm(5)
      const press = (target: EventTarget, type: string) =>
        target.dispatchEvent(
          new PointerEvent(type, { bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0 }),
        )
      await nextTick()
      press(increase(root), 'pointerdown')
      wrapper(root).dispatchEvent(new PointerEvent('pointerleave', { pointerId: 1 }))
      await new Promise((resolve) => setTimeout(resolve, 900))
      press(window, 'pointerup')
      await nextTick()
      await nextTick()
      expect(value.value).toBeGreaterThan(6)
      expect(onChange).toHaveBeenCalledTimes(value.value - 5)
    })

    it('leaves typed text to the native events, wherever the press that ends it lands', async () => {
      const { root, onInput, onChange, value } = inForm(5)
      await userEvent.clear(field(root))
      await userEvent.type(field(root), '12')
      onInput.mockClear()
      onChange.mockClear()
      wrapper(root).dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          pointerId: 1,
          pointerType: 'mouse',
          button: 0,
        }),
      )
      field(root).blur()
      await nextTick()
      await nextTick()
      expect(value.value).toBe(12)
      expect(onInput).not.toHaveBeenCalled()
      expect(onChange).toHaveBeenCalledTimes(1)
    })

    it.each(['Tab', 'Enter'] as const)(
      'leaves typed text committed by a real %s to the native events',
      async (key) => {
        const { root, onInput, onChange, value } = inForm(5)
        await userEvent.clear(field(root))
        await userEvent.type(field(root), '12')
        onInput.mockClear()
        onChange.mockClear()
        await userEvent.keyboard(`{${key}}`)
        await nextTick()
        await nextTick()
        expect(value.value).toBe(12)
        expect(onInput).not.toHaveBeenCalled()
        expect(onChange.mock.calls.length).toBeLessThanOrEqual(1)
      },
    )

    it('still fires for a step after an Enter whose handler stops it', async () => {
      const { root, onChange, value } = inForm(5, {
        onKeydown: (event: KeyboardEvent) => event.stopPropagation(),
      })
      field(root).focus()
      await userEvent.keyboard('{Enter}')
      await new Promise((resolve) => setTimeout(resolve, 0))
      onChange.mockClear()
      await userEvent.keyboard('{ArrowUp}')
      await nextTick()
      await nextTick()
      expect(value.value).toBe(6)
      expect(onChange).toHaveBeenCalledTimes(1)
    })

    it('submits through a form attribute to a form elsewhere on the page', async () => {
      const outside = document.createElement('form')
      outside.id = 'checkout'
      document.body.append(outside)
      try {
        render(() =>
          h(NumberInput, { modelValue: 3, name: 'qty', form: 'checkout', 'aria-label': 'Qty' }),
        )
        await nextTick()
        expect(new FormData(outside).get('qty')).toBe('3')
        // The visible field joins the form too, so `required` and Enter work there.
        expect(document.querySelector<HTMLInputElement>('[role="spinbutton"]')!.form).toBe(outside)
      } finally {
        outside.remove()
      }
    })
  })

  describe('form field', () => {
    it("takes the field's id, label, description and invalid", async () => {
      const state = reactive({ seats: 2 })
      const form = ref<{ setErrors: (errors: FormError[]) => void }>()
      render(() =>
        h(Form, { ref: form, state }, () => [
          h(FormField, { name: 'seats' }, () => [
            h(FormLabel, () => 'Seats'),
            h(NumberInput, {
              modelValue: state.seats,
              'onUpdate:modelValue': (next: number | undefined) => (state.seats = next!),
            }),
            h(FormDescription, () => 'Up to ten'),
          ]),
        ]),
      )
      await nextTick()
      const input = page.getByRole('spinbutton', { name: 'Seats' })
      await expect.element(input).toBeInTheDocument()
      await expect.element(input).toHaveAccessibleDescription('Up to ten')
      form.value!.setErrors([{ name: 'seats', message: 'Too many' }])
      await nextTick()
      await expect.element(input).toHaveAttribute('aria-invalid', 'true')
    })
  })

  describe('axe', () => {
    it.each(['light', 'dark'] as const)('reports no violations in the %s demo', async (mode) => {
      await mountDemo('number-input', { mode })
      await expectNoAxeViolations()
    })
  })
})
