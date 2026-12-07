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
import { Input } from '@/components/ui/input'
import { InlineEditRow } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

type Saver = (value: string) => void | string | Promise<void | string>

/** Mounts one row bound to refs, recording every emit. */
function renderRow(
  props: Record<string, unknown> = {},
  { value = 'billing@acme.example', slots = {} as Record<string, unknown> } = {},
) {
  const model = ref(value)
  const editing = ref(false)
  const emitted: { value: string[]; editing: boolean[] } = { value: [], editing: [] }
  render(() =>
    h(
      InlineEditRow,
      {
        label: 'Billing email',
        modelValue: model.value,
        'onUpdate:modelValue': (next: string) => {
          emitted.value.push(next)
          model.value = next
        },
        editing: editing.value,
        'onUpdate:editing': (next: boolean) => {
          emitted.editing.push(next)
          editing.value = next
        },
        ...props,
      },
      slots,
    ),
  )
  return { model, editing, emitted }
}

/** A save the test settles by hand. */
function deferredSave() {
  const calls: string[] = []
  let finish: (result?: string) => void = () => {}
  const onSave: Saver = (value) => {
    calls.push(value)
    return new Promise<void | string>((resolve) => {
      finish = (result) => resolve(result)
    })
  }
  return { calls, onSave, finish: (result?: string) => finish(result) }
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="inline-edit-row"]')!
const edit = () => page.getByRole('button', { name: 'Edit Billing email' }).element() as HTMLElement
const field = () =>
  page.getByRole('textbox', { name: 'Billing email' }).element() as HTMLInputElement
const saveButton = () =>
  page.getByRole('button', { name: 'Save', exact: true }).element() as HTMLElement
const cancelButton = () =>
  page.getByRole('button', { name: 'Cancel', exact: true }).element() as HTMLElement

async function open() {
  await userEvent.click(edit())
  await settle()
}

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('InlineEditRow', () => {
  describe('read mode', () => {
    it('shows emptyLabel for a value bound to null', async () => {
      renderRow({}, { value: null as unknown as string })
      await settle()
      const value = document.getElementById(edit().getAttribute('aria-describedby')!)!
      expect(value.textContent!.trim()).toBe('Not set')
    })

    it('shows the label, the value and an Edit button named by the label', async () => {
      const { emitted } = renderRow()
      await settle()
      expect(root().textContent).toContain('Billing email')
      expect(root().textContent).toContain('billing@acme.example')
      expect(edit().textContent).toContain('Edit')
      const value = document.getElementById(edit().getAttribute('aria-describedby')!)!
      expect(value.textContent!.trim()).toBe('billing@acme.example')
      expect(document.querySelector('input')).toBeNull()
      expect(emitted).toEqual({ value: [], editing: [] })
    })

    it('shows emptyLabel when the value is empty', async () => {
      renderRow({}, { value: '' })
      await settle()
      const value = document.getElementById(edit().getAttribute('aria-describedby')!)!
      expect(value.textContent!.trim()).toBe('Not set')
      unmountAll()
      renderRow({ emptyLabel: 'No email yet', editLabel: 'Change' }, { value: '' })
      await settle()
      expect(root().textContent).toContain('No email yet')
      expect(
        page.getByRole('button', { name: 'Change Billing email' }).element().textContent,
      ).toContain('Change')
    })

    it('shows emptyLabel for a value of only spaces', async () => {
      renderRow({}, { value: '   ' })
      await settle()
      const value = document.getElementById(edit().getAttribute('aria-describedby')!)!
      expect(value.textContent!.trim()).toBe('Not set')
    })

    it('shows the label and value as a term and its description', async () => {
      renderRow()
      await settle()
      const term = root().querySelector('dl > dt')!
      const description = root().querySelector('dl > dd')!
      expect(term.textContent!.trim()).toBe('Billing email')
      expect(description.textContent!.trim()).toBe('billing@acme.example')
      expect(edit().getAttribute('aria-describedby')).toBe(description.id)
    })

    it('passes attributes and class to the root', async () => {
      renderRow({ id: 'email-row', class: 'custom-row' })
      await settle()
      expect(root().id).toBe('email-row')
      expect(root().classList.contains('custom-row')).toBe(true)
    })
  })

  describe('opening', () => {
    it('opens on Edit with the value in a labelled field, focused and selected', async () => {
      const { emitted } = renderRow()
      await open()
      expect(field().value).toBe('billing@acme.example')
      expect(focused()).toBe(field())
      expect(field().selectionStart).toBe(0)
      expect(field().selectionEnd).toBe('billing@acme.example'.length)
      expect(emitted.editing).toEqual([true])
    })

    it('puts Cancel then Save after the field, Save last', async () => {
      renderRow()
      await open()
      const buttons = [...root().querySelectorAll('button')]
      expect(buttons.map((button) => button.textContent!.trim())).toEqual(['Cancel', 'Save'])
      expect(box(saveButton()).top).toBeGreaterThanOrEqual(box(field()).bottom - 0.5)
      expect(box(saveButton()).left).toBeGreaterThan(box(cancelButton()).left)
    })

    it('renders the control slot in place of the input, bound through field', async () => {
      const onSave = deferredSave()
      renderRow(
        { onSave: onSave.onSave },
        {
          slots: {
            control: ({ field }: { field: Record<string, unknown> }) =>
              h(Input, { ...field, type: 'email', 'data-testid': 'custom' }),
          },
        },
      )
      await open()
      const custom = document.querySelector<HTMLInputElement>('[data-testid="custom"]')!
      expect(custom.type).toBe('email')
      expect(custom.value).toBe('billing@acme.example')
      await userEvent.fill(custom, 'ada@acme.example')
      await userEvent.click(saveButton())
      await settle()
      expect(onSave.calls).toEqual(['ada@acme.example'])
    })
  })

  describe('saving', () => {
    it('saves on a second mouse click after a save message', async () => {
      const calls: string[] = []
      const onSave = (value: string) => {
        calls.push(value)
        return calls.length === 1 ? 'Try that again.' : undefined
      }
      const { emitted } = renderRow({ onSave })
      await open()
      await userEvent.fill(field(), 'ada@acme.example')
      await userEvent.click(saveButton())
      await expect.poll(() => root().textContent).toContain('Try that again.')
      await expect.poll(() => focused()).toBe(field())
      // Near the bottom edge: a blur that clears the message lifts the button out from under it.
      const bottom = Math.floor(box(saveButton()).height) - 2
      await userEvent.click(saveButton(), { position: { x: 4, y: bottom } })
      await expect.poll(() => calls).toHaveLength(2)
      await expect.poll(() => emitted.value).toEqual(['ada@acme.example'])
    })

    it('saves on Save, shows loading, then closes and returns focus to Edit', async () => {
      const save = deferredSave()
      const { emitted } = renderRow({ onSave: save.onSave })
      await open()
      await userEvent.fill(field(), 'ada@acme.example')
      await userEvent.click(saveButton())
      await settle()
      expect(save.calls).toEqual(['ada@acme.example'])
      expect(saveButton().getAttribute('aria-busy')).toBe('true')
      await press('Enter')
      await settle()
      expect(save.calls).toHaveLength(1)
      save.finish()
      await settle()
      await settle()
      expect(emitted.value).toEqual(['ada@acme.example'])
      expect(emitted.editing).toEqual([true, false])
      expect(document.querySelector('input')).toBeNull()
      expect(focused()).toBe(edit())
      expect(root().textContent).toContain('ada@acme.example')
    })

    it('closes when onSave resolves to a value that is not a string', async () => {
      // An inline handler such as @save="api.update(id, $event)" hands back what the request
      // resolved to.
      const onSave = (async () => ({ ok: true })) as unknown as (value: string) => Promise<void>
      const { emitted } = renderRow({ onSave })
      await open()
      await userEvent.fill(field(), 'ada@acme.example')
      await press('Enter')
      await expect.poll(() => document.querySelector('input')).toBeNull()
      expect(emitted.value).toEqual(['ada@acme.example'])
      expect(root().textContent).not.toContain('[object Object]')
    })

    it('saves on Enter in the field', async () => {
      const calls: string[] = []
      renderRow({ onSave: (value: string) => void calls.push(value) })
      await open()
      await userEvent.fill(field(), 'ada@acme.example')
      await press('Enter')
      await settle()
      await settle()
      expect(calls).toEqual(['ada@acme.example'])
      expect(focused()).toBe(edit())
    })

    it('closes without calling onSave when the value is unchanged', async () => {
      const calls: string[] = []
      const { emitted } = renderRow({ onSave: (value: string) => void calls.push(value) })
      await open()
      await userEvent.click(saveButton())
      await settle()
      await settle()
      expect(calls).toEqual([])
      expect(emitted.value).toEqual([])
      expect(emitted.editing).toEqual([true, false])
      expect(focused()).toBe(edit())
    })

    it('follows a value that arrives while the row is open and untouched', async () => {
      const { model, editing } = renderRow({}, { value: '' })
      editing.value = true
      await settle()
      model.value = 'ada@acme.example'
      await settle()
      expect(field().value).toBe('ada@acme.example')
    })
  })

  describe('errors', () => {
    const validate = (value: string) =>
      /^\S+@\S+\.\S+$/.test(value) ? undefined : 'Enter a full email address.'

    it('shows a validate message under the field on blur', async () => {
      renderRow({ validate })
      await open()
      await userEvent.fill(field(), 'ada')
      await userEvent.tab()
      await expect.poll(() => root().textContent).toContain('Enter a full email address.')
      expect(field().getAttribute('aria-invalid')).toBe('true')
    })

    it('blocks a save with a validate message and keeps the row open', async () => {
      const calls: string[] = []
      const { emitted } = renderRow({ validate, onSave: (value: string) => void calls.push(value) })
      await open()
      await userEvent.fill(field(), 'ada')
      await press('Enter')
      await expect.poll(() => root().textContent).toContain('Enter a full email address.')
      expect(calls).toEqual([])
      expect(emitted.value).toEqual([])
      expect(field()).toBeTruthy()
      const message = [...root().querySelectorAll('*')].find(
        (element) => element.textContent?.trim() === 'Enter a full email address.',
      )!
      expect(box(message).top).toBeGreaterThanOrEqual(box(field()).bottom - 0.5)
    })

    it('shows a message onSave returns and keeps the row open', async () => {
      const { emitted } = renderRow({ onSave: () => 'That email is already in use.' })
      await open()
      await userEvent.fill(field(), 'taken@example.com')
      await press('Enter')
      await expect.poll(() => root().textContent).toContain('That email is already in use.')
      expect(emitted.value).toEqual([])
      expect(field().value).toBe('taken@example.com')
      expect(field().getAttribute('aria-invalid')).toBe('true')
    })

    it('moves focus to the field when a save clicked with the mouse returns a message', async () => {
      renderRow({ onSave: () => 'That email is already in use.' })
      await open()
      await userEvent.fill(field(), 'taken@example.com')
      await userEvent.click(saveButton())
      await expect.poll(() => root().textContent).toContain('That email is already in use.')
      await expect.poll(() => focused()).toBe(field())
      const described = field().getAttribute('aria-describedby')!.split(' ')
      expect(
        described.some((id) =>
          document.getElementById(id)?.textContent?.includes('That email is already in use.'),
        ),
      ).toBe(true)
    })

    it('shows saveErrorLabel under the field when onSave rejects', async () => {
      const { emitted } = renderRow({ onSave: () => Promise.reject(new TypeError('fetch failed')) })
      await open()
      await userEvent.fill(field(), 'ada@acme.example')
      await press('Enter')
      await expect.poll(() => root().textContent).toContain("Couldn't save. Try again.")
      expect(root().textContent).not.toContain('fetch failed')
      expect(emitted.value).toEqual([])
      expect(field().getAttribute('aria-invalid')).toBe('true')
    })

    it('shows the designed message, not the browser check, for an email control', async () => {
      renderRow(
        { validate },
        {
          slots: {
            control: ({ field: binding }: { field: Record<string, unknown> }) =>
              h(Input, { ...binding, type: 'email' }),
          },
        },
      )
      await open()
      await userEvent.fill(field(), 'ada')
      await press('Enter')
      await expect.poll(() => root().textContent).toContain('Enter a full email address.')
      expect(root().querySelector('form')!.noValidate).toBe(true)
    })

    it('keeps the form field part of the form component', async () => {
      renderRow()
      await open()
      expect(root().querySelector('[data-slot="form-field"]')!.contains(field())).toBe(true)
    })
  })

  describe('closing', () => {
    it('keeps Escape from a drawer around the row while a save runs', async () => {
      const save = deferredSave()
      const outer: string[] = []
      const listen = (event: KeyboardEvent) => void outer.push(event.key)
      window.addEventListener('keydown', listen)
      try {
        renderRow({ onSave: save.onSave })
        await open()
        await userEvent.fill(field(), 'ada@acme.example')
        await press('Enter')
        await settle()
        await press('Escape')
        await settle()
        expect(outer.filter((key) => key === 'Escape')).toEqual([])
        expect(cancelButton().hasAttribute('data-disabled')).toBe(true)
        save.finish()
      } finally {
        window.removeEventListener('keydown', listen)
      }
    })

    it('moves no focus when the caller closes it after focus left to nowhere', async () => {
      const { editing } = renderRow()
      await open()
      field().blur()
      expect(focused()).toBe(document.body)
      editing.value = false
      await settle()
      expect(focused()).toBe(document.body)
    })

    it('cancels on Cancel, keeps the value and returns focus to Edit', async () => {
      const { emitted } = renderRow()
      await open()
      await userEvent.fill(field(), 'ada@acme.example')
      await userEvent.click(cancelButton())
      await settle()
      expect(emitted.value).toEqual([])
      expect(emitted.editing).toEqual([true, false])
      expect(root().textContent).toContain('billing@acme.example')
      expect(focused()).toBe(edit())
    })

    it('cancels on Escape and returns focus to Edit', async () => {
      const { emitted } = renderRow()
      await open()
      await userEvent.fill(field(), 'ada@acme.example')
      await press('Escape')
      await settle()
      expect(emitted.value).toEqual([])
      expect(document.querySelector('input')).toBeNull()
      expect(focused()).toBe(edit())
    })

    it('keeps the row open on Cancel and Escape while a save runs', async () => {
      const save = deferredSave()
      const { emitted } = renderRow({ onSave: save.onSave })
      await open()
      await userEvent.fill(field(), 'ada@acme.example')
      await press('Enter')
      await settle()
      await userEvent.click(cancelButton(), { force: true })
      await press('Escape')
      await settle()
      expect(field()).toBeTruthy()
      save.finish()
      await settle()
      await settle()
      expect(emitted.value).toEqual(['ada@acme.example'])
    })

    it('drops a save still running when the caller closes the row', async () => {
      const save = deferredSave()
      const { emitted, editing } = renderRow({ onSave: save.onSave })
      await open()
      await userEvent.fill(field(), 'ada@acme.example')
      await press('Enter')
      await settle()
      editing.value = false
      await settle()
      save.finish()
      await settle()
      expect(emitted.value).toEqual([])
      expect(root().textContent).toContain('billing@acme.example')
    })

    it('closes on a Cancel click when leaving the field shows a message', async () => {
      const validate = (value: string) => (value.includes('@') ? undefined : 'Enter an email.')
      renderRow({ validate })
      await open()
      await userEvent.fill(field(), 'ada')
      await userEvent.click(cancelButton(), { position: { x: 4, y: 2 } })
      await settle()
      expect(document.querySelector('input')).toBeNull()
      expect(root().textContent).toContain('billing@acme.example')
    })

    it('leaves Escape to a control that handles it or is expanded', async () => {
      const handled: string[] = []
      // Handlers made once, as a compiled template caches them: form re-renders a FormField's
      // slot whenever its control gets a new function prop, so a fresh one each render loops.
      const record = (event: KeyboardEvent) => void handled.push(event.key)
      const prevent = (event: KeyboardEvent) => {
        if (event.key === 'Escape') event.preventDefault()
      }
      const withControl = (props: Record<string, unknown>) => ({
        slots: {
          control: ({ field: binding }: { field: Record<string, unknown> }) =>
            h(Input, { ...binding, ...props }),
        },
      })

      renderRow({}, withControl({ 'aria-expanded': 'true', onKeydown: record }))
      await open()
      await press('Escape')
      await settle()
      expect(handled).toEqual(['Escape'])
      expect(field()).toBeTruthy()
      unmountAll()

      renderRow({}, withControl({ onKeydown: prevent }))
      await open()
      await press('Escape')
      await settle()
      expect(field()).toBeTruthy()
    })

    it('returns focus to Edit when the caller closes it with focus inside', async () => {
      const { editing } = renderRow()
      await open()
      expect(focused()).toBe(field())
      editing.value = false
      await settle()
      expect(focused()).toBe(edit())
    })

    it('moves no focus when the caller opens or closes it from outside', async () => {
      const { editing } = renderRow()
      const outside = document.createElement('button')
      outside.textContent = 'Elsewhere'
      document.body.append(outside)
      outside.focus()
      editing.value = true
      await settle()
      expect(field()).toBeTruthy()
      expect(focused()).toBe(outside)
      editing.value = false
      await settle()
      expect(focused()).toBe(outside)
    })

    it('moves no focus after focus left the row to nowhere, then went elsewhere', async () => {
      const { editing } = renderRow()
      await open()
      await press('Escape')
      await settle()
      expect(focused()).toBe(edit())
      edit().blur()
      const outside = document.createElement('button')
      outside.textContent = 'Elsewhere'
      document.body.append(outside)
      outside.focus()
      editing.value = true
      await settle()
      expect(focused()).toBe(outside)
    })

    it('moves no focus when a parent that ignored Edit opens the row later', async () => {
      const editing = ref(false)
      render(() =>
        h(InlineEditRow, {
          label: 'Billing email',
          modelValue: 'a@b.example',
          editing: editing.value,
          // Bound but ignored: the parent keeps the row closed.
          'onUpdate:editing': () => {},
        }),
      )
      await settle()
      await userEvent.click(edit())
      await settle()
      expect(document.querySelector('input')).toBeNull()
      const outside = document.createElement('button')
      outside.textContent = 'Elsewhere'
      document.body.append(outside)
      outside.focus()
      editing.value = true
      await settle()
      expect(focused()).toBe(outside)
    })
  })

  describe('long content', () => {
    it('wraps a long label and value inside the row', async () => {
      for (const width of [375, 768, 1280]) {
        await page.viewport(width, 800)
        renderRow(
          { label: 'Billing contact for the Basic Learning and Educational Computing Cooperative' },
          { value: 'accounts-payable.finance-office@basic-learning-cooperative.example' },
        )
        await settle()
        expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth + 1)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'empty', 'loading', 'error', 'long']) {
        await mountDemo('inline-edit-row', { state })
        await settle()
        // A profile that couldn't load shows its alert, and one loading shows skeletons, in place
        // of the rows.
        const shown =
          state === 'error'
            ? '[role="alert"]'
            : state === 'loading'
              ? '[data-slot="skeleton"]'
              : '[data-slot="inline-edit-row"]'
        expect(document.querySelector(shown), state).toBeTruthy()
        expect(document.documentElement.scrollWidth, state).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('makes Edit, Cancel and Save at least control-md tall at 375 px', async () => {
      await page.viewport(375, 800)
      renderRow()
      await settle()
      const min = length('var(--spacing-control-md)')
      expect(box(edit()).height).toBeGreaterThanOrEqual(min - 0.5)
      await open()
      expect(box(cancelButton()).height).toBeGreaterThanOrEqual(min - 0.5)
      expect(box(saveButton()).height).toBeGreaterThanOrEqual(min - 0.5)
    })
  })

  describe('axe', () => {
    const states = ['default', 'empty', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('inline-edit-row', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('inline-edit-row', { state })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })

    it('reports no violations with a demo row open and showing an error', async () => {
      await mountDemo('inline-edit-row')
      await settle()
      await userEvent.click(page.getByRole('button', { name: 'Edit Email' }))
      await settle()
      await userEvent.fill(page.getByRole('textbox', { name: 'Email' }), 'taken@example.com')
      await press('Enter')
      await expect
        .poll(() => document.body.textContent, { timeout: 3000 })
        .toContain('That email is already in use.')
      await expectNoAxeViolations()
    })
  })
})
