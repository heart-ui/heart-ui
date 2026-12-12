import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, reactive, ref, type VNode } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  tab,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { Checkbox } from '@/components/ui/checkbox'
import { Combobox, ComboboxInput } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  Form,
  FormDescription,
  FormField,
  FormLabel,
  FormMessage,
  type FormError,
  type StandardSchemaV1,
} from '.'

afterEach(unmountAll)

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

interface State {
  name: string
  email: string
}
interface Exposed {
  setErrors: (errors: FormError[], name?: string) => void
  getErrors: (name?: string) => FormError[]
  clear: (name?: string) => void
  validate: (name?: string | string[]) => Promise<boolean>
  submit: () => Promise<void>
  errors: FormError[]
  dirty: Set<string>
  touched: Set<string>
  blurred: Set<string>
  loading: boolean
}

// A Standard Schema written by hand, as any library's would be: issues list email before name,
// so focus order must come from the page, not the schema. The output trims the name.
function signUpSchema(spy?: () => void) {
  return {
    '~standard': {
      version: 1 as const,
      vendor: 'test',
      validate(value: unknown) {
        spy?.()
        const state = value as State
        const issues: StandardSchemaV1.Issue[] = []
        if (!state.email.includes('@'))
          issues.push({ message: 'Enter a full email', path: [{ key: 'email' }] })
        if (!state.name.trim()) issues.push({ message: 'Enter your name', path: ['name'] })
        return issues.length
          ? { issues }
          : { value: { name: state.name.trim(), email: state.email.toLowerCase() } }
      },
    },
  } satisfies StandardSchemaV1<State, State>
}

function textField(state: Record<string, string>, name: string, label: string, extra = {}) {
  return h(FormField, { name, ...extra }, () => [
    h(FormLabel, () => label),
    h(Input, {
      modelValue: state[name],
      'onUpdate:modelValue': (next: string) => (state[name] = next),
    }),
    h(FormMessage),
  ])
}

function mountSignUp(options: Record<string, unknown> = {}, fields?: () => VNode[]) {
  const state = reactive<State>({ name: '', email: '' })
  const form = ref<Exposed>()
  const onSubmit = vi.fn()
  const onError = vi.fn()
  const root = render(() =>
    h(Form, { ref: form, state, schema: signUpSchema(), onSubmit, onError, ...options }, () => [
      ...(fields?.() ?? [
        textField(state as never, 'name', 'Name'),
        textField(state as never, 'email', 'Email'),
      ]),
      h('button', { type: 'submit' }, 'Save'),
    ]),
  )
  const control = (label: string) =>
    root.querySelector<HTMLInputElement>(
      `#${CSS.escape([...root.querySelectorAll('label')].find((l) => l.textContent === label)!.htmlFor)}`,
    )!
  const message = (label: string) =>
    control(label).closest('[data-slot="form-field"]')!.querySelector('[data-slot="form-message"]')
  const submitButton = root.querySelector('button[type="submit"]') as HTMLButtonElement
  return { root, state, form, onSubmit, onError, control, message, submitButton }
}

describe('Form', () => {
  describe('submit', () => {
    it('emits error with names, messages and ids, and focuses the first invalid control', async () => {
      const { onSubmit, onError, control, message, submitButton } = mountSignUp()
      await userEvent.click(submitButton)
      await expect.poll(() => onError.mock.calls.length).toBe(1)
      expect(onSubmit).not.toHaveBeenCalled()
      const errors = onError.mock.calls[0]![0] as FormError[]
      expect(errors).toEqual(
        expect.arrayContaining([
          { name: 'email', message: 'Enter a full email', id: control('Email').id },
          { name: 'name', message: 'Enter your name', id: control('Name').id },
        ]),
      )
      // The schema lists email first; name comes first on the page.
      await expect.poll(() => document.activeElement).toBe(control('Name'))
      expect(message('Name')?.textContent).toBe('Enter your name')
    })

    it('submits the schema output, not the raw state', async () => {
      const { state, onSubmit, submitButton } = mountSignUp()
      state.name = '  Ada  '
      state.email = 'ADA@example.com'
      await nextTick()
      await userEvent.click(submitButton)
      await expect.poll(() => onSubmit.mock.calls.length).toBe(1)
      expect(onSubmit.mock.calls[0]![0]).toEqual({
        data: { name: 'Ada', email: 'ada@example.com' },
      })
      expect(state.name).toBe('  Ada  ')
    })

    it('lets a native constraint stop the submit before the schema runs', async () => {
      const spy = vi.fn()
      const state = reactive({ name: '', email: '' })
      const onSubmit = vi.fn()
      const root = render(() =>
        h(Form, { state, schema: signUpSchema(spy), onSubmit }, () => [
          h(FormField, { name: 'name' }, () => [
            h(FormLabel, () => 'Name'),
            h(Input, { required: true, modelValue: state.name }),
          ]),
          h('button', { type: 'submit' }, 'Save'),
        ]),
      )
      await userEvent.click(root.querySelector('button')!)
      await sleep(50)
      expect(spy).not.toHaveBeenCalled()
      expect(onSubmit).not.toHaveBeenCalled()
    })
  })

  describe('error paths', () => {
    it('joins issue paths with dots and matches by name or errorPattern', async () => {
      const state = reactive({ address: { city: '' }, items: [{ qty: 0 }], note: '' })
      const schema = {
        '~standard': {
          version: 1 as const,
          vendor: 'test',
          validate: () => ({
            issues: [
              { message: 'Enter a city', path: ['address', 'city'] },
              { message: 'At least one', path: [{ key: 'items' }, { key: 0 }, { key: 'qty' }] },
            ],
          }),
        },
      }
      const form = ref<Exposed>()
      const root = render(() =>
        h(Form, { ref: form, state, schema }, () => [
          h(FormField, { name: 'address.city' }, () => [h(Input), h(FormMessage)]),
          h(FormField, { name: 'items', errorPattern: /^items\.\d+\.qty$/ }, () => [
            h(Input),
            h(FormMessage),
          ]),
          h(FormField, { name: 'note' }, () => [h(Input), h(FormMessage)]),
        ]),
      )
      expect(await form.value!.validate()).toBe(false)
      await nextTick()
      const fields = root.querySelectorAll('[data-slot="form-field"]')
      expect(fields[0]!.querySelector('[data-slot="form-message"]')?.textContent).toBe(
        'Enter a city',
      )
      expect(fields[1]!.querySelector('[data-slot="form-message"]')?.textContent).toBe(
        'At least one',
      )
      expect(fields[2]!.querySelector('[data-slot="form-message"]')).toBeNull()
      expect(form.value!.getErrors().map((error) => error.name)).toEqual([
        'address.city',
        'items.0.qty',
      ])
    })

    it('matches a global errorPattern on every call', async () => {
      const form = ref<Exposed>()
      const root = render(() =>
        h(Form, { ref: form, state: {} }, () =>
          h(FormField, { name: 'items', errorPattern: /^items\.\d+$/g }, () => [
            h(Input),
            h(FormMessage),
          ]),
        ),
      )
      form.value!.setErrors([
        { name: 'items.0', message: 'First' },
        { name: 'items.1', message: 'Second' },
      ])
      await nextTick()
      const id = root.querySelector('input')!.id
      expect(form.value!.getErrors().map((error) => error.id)).toEqual([id, id])
      expect(root.querySelector('[data-slot="form-message"]')?.textContent).toBe('First')
    })

    it('keeps an id a caller gives when no field matches', () => {
      const { form } = mountSignUp()
      form.value!.setErrors([{ name: 'plan', message: 'Choose a plan', id: 'plan-select' }])
      expect(form.value!.getErrors()).toEqual([
        { name: 'plan', message: 'Choose a plan', id: 'plan-select' },
      ])
    })
  })

  describe('timing', () => {
    it('validates on blur that field only, keeping the others', async () => {
      const { state, control, message, submitButton } = mountSignUp()
      await userEvent.click(submitButton)
      await expect.poll(() => message('Email')?.textContent).toBe('Enter a full email')
      await userEvent.click(control('Name'))
      state.name = 'Ada'
      await nextTick()
      await tab()
      await expect.poll(() => message('Name')).toBeNull()
      expect(message('Email')?.textContent).toBe('Enter a full email')
    })

    it('validates on input only after the first blur, debounced', async () => {
      const { control, message } = mountSignUp()
      await userEvent.click(control('Email'))
      await userEvent.keyboard('ada')
      await sleep(400)
      expect(message('Email')).toBeNull()
      await tab()
      await expect.poll(() => message('Email')?.textContent).toBe('Enter a full email')
      await userEvent.click(control('Email'))
      await userEvent.keyboard('@x')
      // Still the old message: the input run waits for the debounce.
      expect(message('Email')?.textContent).toBe('Enter a full email')
      await expect.poll(() => message('Email')).toBeNull()
      expect(document.activeElement).toBe(control('Email'))
    })

    it('validates on input before any blur with eagerValidation', async () => {
      const state = reactive({ name: '', email: '' })
      const { control, message } = mountSignUp({ state }, () => [
        textField(state, 'name', 'Name'),
        textField(state, 'email', 'Email', { eagerValidation: true }),
      ])
      await userEvent.click(control('Email'))
      await userEvent.keyboard('ada')
      await expect.poll(() => message('Email')?.textContent).toBe('Enter a full email')
    })

    it('validates on change, for a control bound through the slot', async () => {
      const state = reactive({ terms: false })
      const schema = {
        '~standard': {
          version: 1 as const,
          vendor: 'test',
          validate: (value: unknown) =>
            (value as typeof state).terms
              ? { value }
              : { issues: [{ message: 'Accept the terms', path: ['terms'] }] },
        },
      }
      const root = render(() =>
        h(Form, { state, schema }, () =>
          h(
            FormField,
            { name: 'terms' },
            {
              default: ({ field }: { field: Record<string, string | undefined> }) => [
                h('input', {
                  type: 'checkbox',
                  'aria-label': 'Terms',
                  ...field,
                  checked: state.terms,
                  onChange: (event: Event) =>
                    (state.terms = (event.target as HTMLInputElement).checked),
                }),
                h(FormMessage),
              ],
            },
          ),
        ),
      )
      const box = root.querySelector('input')!
      await userEvent.click(box)
      await userEvent.click(box)
      await expect
        .poll(() => root.querySelector('[data-slot="form-message"]')?.textContent)
        .toBe('Accept the terms')
      expect(box.getAttribute('aria-invalid')).toBe('true')
      expect(box.getAttribute('aria-describedby')).toContain(
        root.querySelector('[data-slot="form-message"]')!.id,
      )
    })
    it('does not count opening a select from the keyboard as leaving the field', async () => {
      const state = reactive({ plan: '' })
      const validate = vi.fn(() => [{ name: 'plan', message: 'Choose a plan' }])
      // Untyped, as in mountSignUp: `h` can't infer a generic component's state type.
      const extra: Record<string, unknown> = { validate }
      const root = render(() =>
        h(Form, { state, ...extra }, () =>
          h(FormField, { name: 'plan' }, () => [
            h(FormLabel, () => 'Plan'),
            h(
              Select,
              {
                modelValue: state.plan,
                'onUpdate:modelValue': (next?: string) => (state.plan = next ?? ''),
              },
              () => [
                h(SelectTrigger),
                h(SelectContent, () => [h(SelectItem, { value: 'team' }, () => 'Team')]),
              ],
            ),
            h(FormMessage),
          ]),
        ),
      )
      root.querySelector('button')!.focus()
      await userEvent.keyboard('{Enter}')
      await expect.poll(() => document.querySelector('[role="listbox"]')).not.toBeNull()
      await sleep(50)
      expect(validate).not.toHaveBeenCalled()
      expect(root.querySelector('[data-slot="form-message"]')).toBeNull()
    })

    it('validates once when a blur follows an edit', async () => {
      const validate = vi.fn(() => [])
      const { control } = mountSignUp({ schema: undefined, validate })
      await userEvent.click(control('Email'))
      await userEvent.keyboard('a')
      await tab()
      await sleep(400)
      expect(validate).toHaveBeenCalledTimes(1)
    })

    it('validates a select left for another field after its list closes', async () => {
      const state = reactive({ plan: '', name: '' })
      const extra: Record<string, unknown> = {
        validate: () => (state.plan ? [] : [{ name: 'plan', message: 'Choose a plan' }]),
      }
      const form = ref<Exposed>()
      const root = render(() =>
        h(Form, { ref: form, state, ...extra }, () => [
          h(FormField, { name: 'plan' }, () => [
            h(FormLabel, () => 'Plan'),
            h(Select, () => [
              h(SelectTrigger),
              h(SelectContent, () => [h(SelectItem, { value: 'team' }, () => 'Team')]),
            ]),
            h(FormMessage),
          ]),
          textField(state, 'name', 'Name'),
        ]),
      )
      await userEvent.click(root.querySelector('button')!)
      await expect.poll(() => document.querySelector('[role="listbox"]')).not.toBeNull()
      // An open select blocks the page; the first click outside closes it, the next one lands.
      await userEvent.keyboard('{Escape}')
      await userEvent.click(root.querySelector('input')!)
      await expect.poll(() => document.querySelector('[role="listbox"]')).toBeNull()
      await expect.poll(() => form.value!.blurred.has('plan')).toBe(true)
    })

    it('validates a number field on a step change before any blur', async () => {
      const state = reactive({ qty: '1' })
      const extra: Record<string, unknown> = {
        validate: () => (Number(state.qty) > 1 ? [{ name: 'qty', message: 'Only one left' }] : []),
      }
      const root = render(() =>
        h(Form, { state, ...extra }, () =>
          h(FormField, { name: 'qty' }, () => [
            h(FormLabel, () => 'Quantity'),
            h(Input, {
              type: 'number',
              modelValue: state.qty,
              'onUpdate:modelValue': (next: string) => (state.qty = next),
            }),
            h(FormMessage),
          ]),
        ),
      )
      const input = root.querySelector('input')!
      input.focus()
      input.stepUp()
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.dispatchEvent(new Event('change', { bubbles: true }))
      await expect
        .poll(() => root.querySelector('[data-slot="form-message"]')?.textContent)
        .toBe('Only one left')
      expect(document.activeElement).toBe(input)
    })

    it('validates a select closed by a click on another field', async () => {
      const state = reactive({ plan: '', name: '' })
      const extra: Record<string, unknown> = {
        validate: () => (state.plan ? [] : [{ name: 'plan', message: 'Choose a plan' }]),
      }
      const root = render(() =>
        h(Form, { state, ...extra }, () => [
          h(FormField, { name: 'plan' }, () => [
            h(FormLabel, () => 'Plan'),
            h(Select, () => [
              h(SelectTrigger),
              h(SelectContent, () => [h(SelectItem, { value: 'team' }, () => 'Team')]),
            ]),
            h(FormMessage),
          ]),
          textField(state, 'name', 'Name'),
        ]),
      )
      await userEvent.click(root.querySelector('button')!)
      await expect.poll(() => document.querySelector('[role="listbox"]')).not.toBeNull()
      const name = root.querySelector('input')!
      // Reka's open select blocks the page, so the first press only closes it.
      await userEvent.click(name, { force: true })
      await expect.poll(() => document.querySelector('[role="listbox"]')).toBeNull()
      await userEvent.click(name)
      await expect
        .poll(() => root.querySelector('[data-slot="form-message"]')?.textContent)
        .toBe('Choose a plan')
    })
  })

  describe('stale results', () => {
    function deferredValidate() {
      const pending: ((errors: FormError[]) => void)[] = []
      const validate = () => new Promise<FormError[]>((resolve) => pending.push(resolve))
      return { pending, validate }
    }

    it('drops a field run that settles after a newer one', async () => {
      const { pending, validate } = deferredValidate()
      const { control, message } = mountSignUp({ schema: undefined, validate })
      await userEvent.click(control('Email'))
      await tab()
      await userEvent.click(control('Email'))
      await tab()
      await expect.poll(() => pending.length).toBe(2)
      pending[1]!([])
      await sleep(10)
      pending[0]!([{ name: 'email', message: 'Old result' }])
      await sleep(10)
      expect(message('Email')).toBeNull()
    })

    it('drops a full run that settles after a newer one', async () => {
      const { pending, validate } = deferredValidate()
      const { form, message } = mountSignUp({ schema: undefined, validate })
      const first = form.value!.validate()
      const second = form.value!.validate()
      pending[1]!([])
      await second
      pending[0]!([{ name: 'email', message: 'Old result' }])
      await first
      await nextTick()
      expect(form.value!.getErrors()).toEqual([])
      expect(message('Email')).toBeNull()
    })

    it('keeps a newer field result when an older full run settles after it', async () => {
      const { pending, validate } = deferredValidate()
      const { form, control, message } = mountSignUp({ schema: undefined, validate })
      const full = form.value!.validate()
      await userEvent.click(control('Email'))
      await tab()
      await expect.poll(() => pending.length).toBe(2)
      pending[1]!([])
      await sleep(10)
      pending[0]!([
        { name: 'email', message: 'Old result' },
        { name: 'name', message: 'Enter your name' },
      ])
      await full
      await nextTick()
      expect(message('Email')).toBeNull()
      expect(message('Name')?.textContent).toBe('Enter your name')
    })

    it('keeps errors set while a run was pending', async () => {
      const { pending, validate } = deferredValidate()
      const { form, control, message } = mountSignUp({ schema: undefined, validate })
      await userEvent.click(control('Email'))
      await tab()
      await expect.poll(() => pending.length).toBe(1)
      form.value!.setErrors([{ name: 'email', message: 'Already registered' }], 'email')
      pending[0]!([])
      await sleep(10)
      expect(message('Email')?.textContent).toBe('Already registered')
      const full = form.value!.validate()
      form.value!.clear()
      pending[1]!([{ name: 'email', message: 'Old result' }])
      await full
      await nextTick()
      expect(form.value!.getErrors()).toEqual([])
    })

    it('still submits when a newer full run started during the submit check', async () => {
      const { pending, validate } = deferredValidate()
      const { form, onSubmit, submitButton } = mountSignUp({ schema: undefined, validate })
      await userEvent.click(submitButton)
      await expect.poll(() => pending.length).toBe(1)
      const other = form.value!.validate()
      pending[0]!([])
      pending[1]!([])
      await other
      await expect.poll(() => pending.length).toBe(3)
      pending[2]!([])
      await expect.poll(() => onSubmit.mock.calls.length).toBe(1)
    })

    it('keeps a newer error on a name a pattern field also covers', async () => {
      const { pending, validate } = deferredValidate()
      const form = ref<Exposed>()
      const extra: Record<string, unknown> = { validate }
      const root = render(() =>
        h(Form, { ref: form, state: { items: [] }, ...extra }, () =>
          h(FormField, { name: 'items', errorPattern: /^items\./ }, () => [
            h(Input),
            h(FormMessage),
          ]),
        ),
      )
      await userEvent.click(root.querySelector('input')!)
      await tab()
      await expect.poll(() => pending.length).toBe(1)
      form.value!.setErrors([{ name: 'items.0.qty', message: 'Out of stock' }], 'items.0.qty')
      pending[0]!([])
      await sleep(10)
      expect(form.value!.getErrors('items.0.qty').map((error) => error.message)).toEqual([
        'Out of stock',
      ])
    })

    it('checks again when a field changed during the submit check', async () => {
      const { pending, validate } = deferredValidate()
      const { onSubmit, onError, control, submitButton } = mountSignUp({
        schema: undefined,
        validate,
      })
      await userEvent.click(submitButton)
      await expect.poll(() => pending.length).toBe(1)
      await userEvent.click(control('Email'))
      await tab()
      await expect.poll(() => pending.length).toBe(2)
      pending[1]!([])
      await sleep(10)
      pending[0]!([{ name: 'email', message: 'Enter a full email' }])
      await expect.poll(() => pending.length).toBe(3)
      pending[2]!([])
      await expect.poll(() => onSubmit.mock.calls.length).toBe(1)
      expect(onError).not.toHaveBeenCalled()
    })
  })

  describe('wiring', () => {
    const controls = [
      ['Input', () => h(Input, { id: 'plan-field', 'aria-describedby': 'own-hint' }), 'input'],
      [
        'Textarea',
        () => h(Textarea, { id: 'plan-field', 'aria-describedby': 'own-hint' }),
        'textarea',
      ],
      [
        'SelectTrigger',
        () =>
          h(Select, () => h(SelectTrigger, { id: 'plan-field', 'aria-describedby': 'own-hint' })),
        'button',
      ],
      [
        'ComboboxInput',
        () =>
          h(Combobox, () => h(ComboboxInput, { id: 'plan-field', 'aria-describedby': 'own-hint' })),
        'input',
      ],
    ] as const

    it.each(controls)(
      'wires %s, keeping its own id, to its label, description and message',
      async (_, control, tag) => {
        const form = ref<Exposed>()
        const root = render(() =>
          h(Form, { ref: form, state: {} }, () =>
            h(FormField, { name: 'plan' }, () => [
              h(FormLabel, () => 'Plan'),
              control(),
              h(FormDescription, () => 'Billed monthly'),
              h(FormMessage),
            ]),
          ),
        )
        await nextTick()
        const element = root.querySelector(`[data-slot="form-field"] ${tag}`) as HTMLElement
        const label = root.querySelector('label')!
        const description = root.querySelector('[data-slot="form-description"]')!
        expect(element.id).toBe('plan-field')
        expect(label.htmlFor).toBe('plan-field')
        expect(element.getAttribute('aria-describedby')).toBe(`own-hint ${description.id}`)
        expect(element.getAttribute('aria-invalid')).not.toBe('true')

        form.value!.setErrors([{ name: 'plan', message: 'Choose a plan' }])
        await nextTick()
        const message = root.querySelector('[data-slot="form-message"]')!
        expect(message.textContent).toBe('Choose a plan')
        expect(element.getAttribute('aria-describedby')).toBe(
          `own-hint ${description.id} ${message.id}`,
        )
        expect(element.getAttribute('aria-invalid')).toBe('true')
        expect(root.querySelector('.border-danger')).not.toBeNull()
      },
    )

    it('keeps a caller invalid without an error, and gives ids without a form', async () => {
      const root = render(() =>
        h(FormField, () => [h(FormLabel, () => 'Name'), h(Input, { invalid: true })]),
      )
      await nextTick()
      const input = root.querySelector('input')!
      expect(input.id).not.toBe('')
      expect(root.querySelector('label')!.htmlFor).toBe(input.id)
      expect(input.getAttribute('aria-invalid')).toBe('true')
      expect(input.hasAttribute('aria-describedby')).toBe(false)
    })

    it('gives the same attributes to any control through the slot', async () => {
      const form = ref<Exposed>()
      const root = render(() =>
        h(Form, { ref: form, state: {} }, () =>
          h(
            FormField,
            { name: 'size' },
            {
              default: ({ field }: { field: Record<string, string | undefined> }) => [
                h(FormLabel, () => 'Size'),
                h('select', field, [h('option', 'S')]),
                h(FormDescription, () => 'Pick one'),
                h(FormMessage),
              ],
            },
          ),
        ),
      )
      await nextTick()
      const select = root.querySelector('select')!
      expect(root.querySelector('label')!.htmlFor).toBe(select.id)
      form.value!.setErrors([{ name: 'size', message: 'Pick a size' }])
      await nextTick()
      expect(select.getAttribute('aria-invalid')).toBe('true')
      expect(select.getAttribute('aria-describedby')).toBe(
        `${root.querySelector('[data-slot="form-description"]')!.id} ${root.querySelector('[data-slot="form-message"]')!.id}`,
      )
    })

    it('leaves a control outside a field as it was', () => {
      const root = render(() => h(Input, { 'aria-label': 'Search' }))
      const input = root.querySelector('input')!
      expect(input.hasAttribute('id')).toBe(false)
      expect(input.hasAttribute('aria-describedby')).toBe(false)
      expect(input.hasAttribute('aria-invalid')).toBe(false)
    })

    it("moves the label when the control's own id changes", async () => {
      const id = ref('first')
      const root = render(() =>
        h(FormField, () => [h(FormLabel, () => 'Name'), h(Input, { id: id.value })]),
      )
      await nextTick()
      expect(root.querySelector('label')!.htmlFor).toBe('first')
      id.value = 'second'
      await nextTick()
      await nextTick()
      expect(root.querySelector('input')!.id).toBe('second')
      expect(root.querySelector('label')!.htmlFor).toBe('second')
    })

    it('drops the error id from aria-describedby when the error clears', async () => {
      const form = ref<Exposed>()
      const root = render(() =>
        h(Form, { ref: form, state: {} }, () =>
          h(FormField, { name: 'plan' }, () => [h(Input), h(FormMessage)]),
        ),
      )
      form.value!.setErrors([{ name: 'plan', message: 'Choose a plan' }])
      await nextTick()
      const input = root.querySelector('input')!
      expect(input.getAttribute('aria-describedby')).not.toBeNull()
      form.value!.clear()
      await nextTick()
      expect(input.hasAttribute('aria-describedby')).toBe(false)
      expect(input.hasAttribute('aria-invalid')).toBe(false)
    })

    it('wires a checkbox named by its own text through the slot id', async () => {
      const state = reactive({ terms: false })
      const form = ref<Exposed>()
      const root = render(() =>
        h(Form, { ref: form, state }, () =>
          h(
            FormField,
            { name: 'terms' },
            {
              default: ({ field }: { field: Record<string, string | undefined> }) => [
                h(Checkbox, { id: field.id, modelValue: state.terms }, () => 'Accept the terms'),
                h(FormMessage),
              ],
            },
          ),
        ),
      )
      await nextTick()
      const button = root.querySelector('button')!
      form.value!.setErrors([{ name: 'terms', message: 'Accept the terms to continue' }])
      await nextTick()
      expect(form.value!.getErrors('terms')[0]!.id).toBe(button.id)
      expect(button.getAttribute('aria-invalid')).toBe('true')
      expect(button.getAttribute('aria-describedby')).toContain(
        root.querySelector('[data-slot="form-message"]')!.id,
      )
      expect(button.hasAttribute('aria-label')).toBe(false)
    })

    it('moves the label when only the control re-renders with a new id', async () => {
      const id = ref('first')
      const Control = defineComponent({ setup: () => () => h(Input, { id: id.value }) })
      const root = render(() => h(FormField, () => [h(FormLabel, () => 'Name'), h(Control)]))
      await nextTick()
      expect(root.querySelector('label')!.htmlFor).toBe('first')
      id.value = 'second'
      await nextTick()
      await nextTick()
      expect(root.querySelector('input')!.id).toBe('second')
      expect(root.querySelector('label')!.htmlFor).toBe('second')
    })
  })

  describe('outside a field', () => {
    it('renders FormLabel and FormDescription as plain text instead of throwing', async () => {
      const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
      const warnings = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        const root = render(() =>
          h(Form, { state: {} }, () => [
            h(FormLabel, null, () => 'Access'),
            h(FormDescription, null, () => 'Only people you invite can see it.'),
          ]),
        )
        await nextTick()
        expect(root.querySelector('label')?.textContent).toContain('Access')
        expect(root.querySelector('[data-slot="form-description"]')?.textContent).toBe(
          'Only people you invite can see it.',
        )
        expect(errors).not.toHaveBeenCalled()
      } finally {
        errors.mockRestore()
        warnings.mockRestore()
      }
    })
  })

  describe('field state', () => {
    it('tracks touched, blurred and dirty per field', async () => {
      const { form, control } = mountSignUp()
      await userEvent.click(control('Name'))
      expect([...form.value!.touched]).toEqual(['name'])
      expect(form.value!.blurred.size).toBe(0)
      await userEvent.keyboard('A')
      expect([...form.value!.dirty]).toEqual(['name'])
      await tab()
      expect([...form.value!.blurred]).toEqual(['name'])
      expect([...form.value!.touched]).toEqual(['name', 'email'])
      expect(form.value!.dirty.has('email')).toBe(false)
    })

    it('is loading during an async submit, ignores a second one and keeps edits dirty', async () => {
      let finish = () => {}
      const onSubmit = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
      const { form, state, control, submitButton } = mountSignUp({ onSubmit })
      await userEvent.click(control('Name'))
      await userEvent.keyboard('Ada')
      await userEvent.click(control('Email'))
      await userEvent.keyboard('ada@example.com')
      expect([...form.value!.dirty].sort()).toEqual(['email', 'name'])
      await userEvent.click(submitButton)
      await expect.poll(() => form.value!.loading).toBe(true)
      await userEvent.click(submitButton)
      await userEvent.click(control('Name'))
      await userEvent.keyboard('!')
      finish()
      await expect.poll(() => form.value!.loading).toBe(false)
      expect(onSubmit).toHaveBeenCalledTimes(1)
      expect(state.name).toBe('Ada!')
      expect([...form.value!.dirty]).toEqual(['name'])
    })
  })

  describe('exposed api', () => {
    it('sets, reads and clears errors by name and in full', async () => {
      const { form, message, control } = mountSignUp()
      form.value!.setErrors([
        { name: 'email', message: 'Already registered' },
        { name: 'name', message: 'Too short' },
      ])
      await nextTick()
      expect(message('Email')?.textContent).toBe('Already registered')
      expect(form.value!.getErrors('email')).toEqual([
        { name: 'email', message: 'Already registered', id: control('Email').id },
      ])
      form.value!.setErrors([{ name: 'name', message: 'Taken' }], 'name')
      await nextTick()
      expect(form.value!.getErrors().map((error) => error.message)).toEqual([
        'Already registered',
        'Taken',
      ])
      form.value!.clear('email')
      await nextTick()
      expect(message('Email')).toBeNull()
      expect(message('Name')?.textContent).toBe('Taken')
      form.value!.clear()
      expect(form.value!.getErrors()).toEqual([])
    })

    it('validates one field or all, joining the validate prop with the schema', async () => {
      const validate = (state: State) =>
        state.name === 'admin' ? [{ name: 'name', message: 'Reserved name' }] : []
      const { form, state, message } = mountSignUp({ validate })
      state.name = 'admin'
      expect(await form.value!.validate('name')).toBe(false)
      await nextTick()
      expect(message('Name')?.textContent).toBe('Reserved name')
      expect(message('Email')).toBeNull()
      expect(await form.value!.validate()).toBe(false)
      expect(form.value!.getErrors().map((error) => error.message)).toEqual([
        'Reserved name',
        'Enter a full email',
      ])
      state.name = 'Ada'
      state.email = 'ada@example.com'
      expect(await form.value!.validate()).toBe(true)
      expect(form.value!.getErrors()).toEqual([])
    })

    it('submits through the exposed submit, after native checks', async () => {
      const { form, state, onSubmit } = mountSignUp()
      state.name = 'Ada'
      state.email = 'ada@example.com'
      await form.value!.submit()
      expect(onSubmit).toHaveBeenCalledWith({ data: { name: 'Ada', email: 'ada@example.com' } })
    })
  })

  describe('axe', () => {
    it.each(['light', 'dark'] as const)(
      'reports no violations in the %s demo, untouched and with errors',
      async (mode) => {
        const root = await mountDemo('form', { mode })
        await expectNoAxeViolations()
        const submit = root.querySelector<HTMLButtonElement>('button[type="submit"]')!
        await userEvent.click(submit)
        await expect
          .poll(() => root.querySelectorAll('[data-slot="form-message"]').length)
          .toBeGreaterThan(1)
        await expectNoAxeViolations()
      },
    )
  })
})
