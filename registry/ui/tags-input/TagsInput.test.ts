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
import { TagsInput, tagsInputVariants } from '.'

afterEach(unmountAll)

/** A tags input bound to a ref, recording every update and refusal. */
function bound(initial: string[], props: Record<string, unknown> = {}, wrap?: string) {
  const value = ref<string[]>(initial)
  const updates: string[][] = []
  const onInvalid = vi.fn()
  const field = () =>
    h(TagsInput, {
      modelValue: value.value,
      'onUpdate:modelValue': (next: string[]) => {
        updates.push(next)
        value.value = next
      },
      onInvalid,
      'aria-label': 'Topics',
      ...props,
    })
  const root = render(() => h('div', { class: 'w-96 p-4', dir: wrap }, [field()]))
  return { root, value, updates, onInvalid }
}

const wrapper = (root: Element) => root.querySelector<HTMLElement>('[data-slot="tags-input"]')!
const text = (root: Element) => root.querySelector<HTMLInputElement>('input:not([type="hidden"])')!
const tags = (root: Element) => [
  ...root.querySelectorAll<HTMLElement>('[data-slot="tags-input-tag"]'),
]
const chosen = (root: Element) =>
  root.querySelector<HTMLElement>('[data-slot="tags-input-tag"][data-state="active"]')
const removers = (root: Element) => [
  ...root.querySelectorAll<HTMLButtonElement>('[data-slot="tags-input-remove"]'),
]

function paste(root: Element, data: string) {
  text(root).focus()
  const clipboard = new DataTransfer()
  clipboard.setData('text', data)
  text(root).dispatchEvent(
    new ClipboardEvent('paste', { clipboardData: clipboard, bubbles: true, cancelable: true }),
  )
}

describe('TagsInput', () => {
  describe('adding', () => {
    it('keeps focus and the typed text when a remove button is pressed', async () => {
      const { root, value } = bound(['design', 'research'])
      await userEvent.click(text(root))
      await userEvent.keyboard('foo')
      await userEvent.click(removers(root)[0]!)
      await nextTick()
      expect(value.value).toEqual(['research'])
      expect(text(root).value).toBe('foo')
      expect(document.activeElement).toBe(text(root))
    })

    it("keeps the typed text when the box's padding is pressed", async () => {
      const { root, value } = bound(['design'])
      await userEvent.click(text(root))
      await userEvent.keyboard('resea')
      const box = wrapper(root).getBoundingClientRect()
      await userEvent.click(wrapper(root), { position: { x: box.width - 4, y: 4 } })
      await nextTick()
      expect(value.value).toEqual(['design'])
      expect(text(root).value).toBe('resea')
      expect(document.activeElement).toBe(text(root))
    })

    it('adds the typed text on Enter and on a comma, and clears the field', async () => {
      const { root, updates } = bound([])
      await userEvent.click(text(root))
      await userEvent.keyboard('design{Enter}')
      await userEvent.keyboard('research,')
      await nextTick()
      expect(updates).toEqual([['design'], ['design', 'research']])
      expect(tags(root).map((tag) => tag.textContent?.trim())).toEqual(['design', 'research'])
      expect(text(root).value).toBe('')
    })

    it('adds what was typed when the field is left', async () => {
      const { root, value } = bound(['design'])
      await userEvent.click(text(root))
      await userEvent.keyboard('qa')
      await tab()
      expect(value.value).toEqual(['design', 'qa'])
    })

    it('splits pasted text on commas, trimmed, skipping blanks', async () => {
      const { root, value } = bound([])
      text(root).focus()
      const data = new DataTransfer()
      data.setData('text', 'alpha, beta,, gamma')
      text(root).dispatchEvent(
        new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
      )
      await nextTick()
      expect(value.value).toEqual(['alpha', 'beta', 'gamma'])
    })

    it('adds nothing for blank text', async () => {
      const { root, updates } = bound(['design'])
      await userEvent.click(text(root))
      await userEvent.keyboard('   {Enter}')
      await nextTick()
      expect(updates).toEqual([])
      expect(tags(root)).toHaveLength(1)
    })
  })

  describe('keyboard', () => {
    it('chooses the last tag with Backspace, then removes it', async () => {
      const { root, value } = bound(['a', 'b', 'c'])
      await userEvent.click(text(root))
      await userEvent.keyboard('{Backspace}')
      expect(chosen(root)?.textContent).toContain('c')
      expect(getComputedStyle(chosen(root)!).boxShadow).not.toBe('none')
      await userEvent.keyboard('{Backspace}')
      expect(value.value).toEqual(['a', 'b'])
    })

    it('moves between tags with the arrow keys and removes the chosen one with Delete', async () => {
      const { root, value } = bound(['a', 'b', 'c'])
      await userEvent.click(text(root))
      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
      expect(chosen(root)?.textContent).toContain('b')
      await userEvent.keyboard('{ArrowRight}')
      expect(chosen(root)?.textContent).toContain('c')
      await userEvent.keyboard('{ArrowLeft}{Delete}')
      expect(value.value).toEqual(['a', 'c'])
    })

    it('shows what the parent holds when it keeps its value', async () => {
      const root = render(() =>
        h(TagsInput, {
          modelValue: ['a'],
          'onUpdate:modelValue': () => {},
          'aria-label': 'Topics',
        }),
      )
      await userEvent.click(text(root))
      await userEvent.keyboard('b{Enter}')
      await nextTick()
      await nextTick()
      expect(tags(root).map((tag) => tag.textContent?.trim())).toEqual(['a'])
      // Reka forgot the refused tag too, so it isn't refused as a duplicate later.
      await userEvent.keyboard('b{Enter}')
      await nextTick()
      expect(wrapper(root).hasAttribute('data-invalid')).toBe(false)
    })
  })

  describe('remove buttons', () => {
    it('are named by removeLabel and the tag, stay out of the tab order and remove their tag', async () => {
      const { root, value } = bound(['design', 'research'])
      await expect.element(page.getByRole('button', { name: 'Remove design' })).toBeInTheDocument()
      expect(removers(root).every((button) => button.tabIndex === -1)).toBe(true)
      await userEvent.click(removers(root)[0]!)
      expect(value.value).toEqual(['research'])
    })

    it('take a translated label', async () => {
      bound(['thiết kế'], { removeLabel: 'Xoá' })
      await expect.element(page.getByRole('button', { name: 'Xoá thiết kế' })).toBeInTheDocument()
    })
  })

  describe('refused', () => {
    it('refuses nothing for blank text, even at max, and blank pieces of a paste', async () => {
      const atMax = bound(['a'], { max: 1 })
      await userEvent.click(text(atMax.root))
      await userEvent.keyboard('   {Enter}')
      await tab()
      await nextTick()
      expect(atMax.onInvalid).not.toHaveBeenCalled()
      expect(wrapper(atMax.root).hasAttribute('data-invalid')).toBe(false)
      unmountAll()

      const pasted = bound([])
      paste(pasted.root, 'a,,,b')
      await nextTick()
      expect(pasted.value.value).toEqual(['a', 'b'])
      expect(pasted.onInvalid).not.toHaveBeenCalled()
      expect(wrapper(pasted.root).hasAttribute('data-invalid')).toBe(false)
    })

    it('counts only real tags of a paste toward max', async () => {
      const { root, value, onInvalid } = bound([], { max: 2 })
      paste(root, 'a,,b,c')
      await nextTick()
      expect(value.value).toEqual(['a', 'b'])
      expect(onInvalid).toHaveBeenCalledWith('c')
    })

    it('refuses a duplicate: no update, invalid emitted, text kept, danger border', async () => {
      const { root, updates, onInvalid } = bound(['design'])
      // Read the border as it ends, not mid-transition.
      wrapper(root).style.transition = 'none'
      await userEvent.click(text(root))
      await userEvent.keyboard('design{Enter}')
      await nextTick()
      expect(updates).toEqual([])
      expect(onInvalid).toHaveBeenCalledWith('design')
      expect(text(root).value).toBe('design')
      expect(wrapper(root).hasAttribute('data-invalid')).toBe(true)
      const danger = getComputedStyle(wrapper(root)).borderTopColor
      await userEvent.keyboard('x')
      expect(wrapper(root).hasAttribute('data-invalid')).toBe(false)
      expect(getComputedStyle(wrapper(root)).borderTopColor).not.toBe(danger)
    })

    // The border as it ends, not mid-transition, compared with the field's own invalid border.
    function borderOf(root: Element) {
      wrapper(root).style.transition = 'none'
      return getComputedStyle(wrapper(root)).borderTopColor
    }
    function dangerBorder() {
      const reference = bound([], { invalid: true })
      return borderOf(reference.root)
    }

    it('refuses a tag past max, keeping the text and showing the danger border', async () => {
      const danger = dangerBorder()
      const { root, updates, onInvalid } = bound(['a', 'b'], { max: 2 })
      await userEvent.click(text(root))
      await userEvent.keyboard('c{Enter}')
      await nextTick()
      expect(updates).toEqual([])
      expect(onInvalid).toHaveBeenCalledWith('c')
      expect(text(root).value).toBe('c')
      expect(borderOf(root)).toBe(danger)
      await userEvent.keyboard('{Backspace}')
      expect(borderOf(root)).not.toBe(danger)
    })

    it('shows the danger border for a tag refused by a typed comma', async () => {
      const danger = dangerBorder()
      const duplicate = bound(['design'])
      await userEvent.click(text(duplicate.root))
      await userEvent.keyboard('design,')
      await nextTick()
      expect(duplicate.onInvalid).toHaveBeenCalledWith('design')
      expect(borderOf(duplicate.root)).toBe(danger)
      const full = bound(['a', 'b'], { max: 2 })
      await userEvent.click(text(full.root))
      await userEvent.keyboard('c,')
      await nextTick()
      expect(full.onInvalid).toHaveBeenCalledWith('c')
      expect(borderOf(full.root)).toBe(danger)
    })

    it('clears the danger border when a tag is then added or removed', async () => {
      const danger = dangerBorder()
      const { root, value } = bound(['a'])
      await userEvent.click(text(root))
      await userEvent.keyboard('x')
      paste(root, 'a')
      await nextTick()
      expect(borderOf(root)).toBe(danger)
      await userEvent.keyboard('{Enter}')
      await nextTick()
      expect(value.value).toEqual(['a', 'x'])
      expect(borderOf(root)).not.toBe(danger)

      paste(root, 'a')
      await nextTick()
      expect(borderOf(root)).toBe(danger)
      await userEvent.click(removers(root)[1]!)
      await nextTick()
      expect(value.value).toEqual(['a'])
      expect(borderOf(root)).not.toBe(danger)

      // A paste that adds one piece and refuses another keeps the border.
      paste(root, 'b,a')
      await nextTick()
      expect(value.value).toEqual(['a', 'b'])
      expect(borderOf(root)).toBe(danger)
    })

    it('shows the danger border for a refused paste, a duplicate or past max', async () => {
      const danger = dangerBorder()
      const duplicate = bound(['a'])
      paste(duplicate.root, 'a')
      await nextTick()
      expect(duplicate.onInvalid).toHaveBeenCalledWith('a')
      expect(borderOf(duplicate.root)).toBe(danger)
      const full = bound(['a'], { max: 1 })
      paste(full.root, 'b')
      await nextTick()
      expect(borderOf(full.root)).toBe(danger)
    })

    it('splits a pasted list on new lines too', async () => {
      const { root, value } = bound([])
      paste(root, 'a\nb\r\nc')
      await nextTick()
      expect(value.value).toEqual(['a', 'b', 'c'])
    })
  })

  describe('variants', () => {
    it.each(['sm', 'md', 'lg'] as const)('is at least the input height at %s', (size) => {
      const { root } = bound([], { size })
      const height = inputVariants({ size })
        .split(' ')
        .find((name) => name.startsWith('h-'))!
      expect(wrapper(root).classList.contains(`min-${height}`)).toBe(true)
      for (const name of tagsInputVariants({ size }).split(' ')) {
        expect(wrapper(root).classList.contains(name), name).toBe(true)
      }
    })

    it('marks an invalid field and draws the danger border', () => {
      const { root } = bound([], { invalid: true })
      expect(text(root).getAttribute('aria-invalid')).toBe('true')
      expect(wrapper(root).classList.contains('border-danger')).toBe(true)
    })

    it('disables the text input and the remove buttons', async () => {
      const { root, value } = bound(['design'], { disabled: true })
      expect(text(root).disabled).toBe(true)
      expect(removers(root)[0]!.disabled).toBe(true)
      removers(root)[0]!.click()
      await nextTick()
      expect(value.value).toEqual(['design'])
    })

    it('merges class last on the wrapper', () => {
      const { root } = bound([], { class: 'w-40 rounded-none' })
      expect(wrapper(root).classList.contains('w-40')).toBe(true)
      expect(wrapper(root).classList.contains('w-full')).toBe(false)
      expect(wrapper(root).classList.contains('rounded-none')).toBe(true)
      expect(wrapper(root).classList.contains('rounded-input')).toBe(false)
    })

    it('draws the focus ring on the wrapper while the text input has focus', async () => {
      const { root } = bound(['design'])
      expect(getComputedStyle(wrapper(root)).boxShadow).toBe('none')
      await tab()
      expect(document.activeElement).toBe(text(root))
      expect(getComputedStyle(wrapper(root)).boxShadow).not.toBe('none')
    })

    it('focuses the text input on a click in the box', async () => {
      const { root } = bound(['design'])
      await userEvent.click(wrapper(root), { position: { x: 300, y: 10 } })
      expect(document.activeElement).toBe(text(root))
    })
  })

  describe('attributes', () => {
    it('locks the tags when readonly: no keys, buttons or paste change them', async () => {
      const { root, updates } = bound(['a', 'b'], { readonly: true })
      expect(text(root).readOnly).toBe(true)
      // Read-only shows as input's does: a muted box, tags without remove buttons.
      expect(wrapper(root).hasAttribute('data-readonly')).toBe(true)
      expect(wrapper(root).classList.contains('data-readonly:bg-muted')).toBe(true)
      expect(removers(root)).toHaveLength(0)
      expect(getComputedStyle(tags(root)[0]!).backgroundColor).not.toBe(
        getComputedStyle(wrapper(root)).backgroundColor,
      )
      await userEvent.click(text(root))
      await userEvent.keyboard('{Backspace}{Backspace}{Delete}')
      paste(root, 'c')
      await nextTick()
      expect(updates).toEqual([])
    })

    it('passes native and aria attributes to the text input, not the wrapper', () => {
      const { root } = bound([], {
        placeholder: 'Add a topic',
        id: 'topics',
        'aria-describedby': 'topics-hint',
      })
      expect(text(root).placeholder).toBe('Add a topic')
      expect(text(root).id).toBe('topics')
      expect(text(root).getAttribute('aria-describedby')).toBe('topics-hint')
      expect(wrapper(root).hasAttribute('placeholder')).toBe(false)
      expect(wrapper(root).hasAttribute('id')).toBe(false)
    })
  })

  describe('form events', () => {
    function inForm(initial: string[], keep = false, props: Record<string, unknown> = {}) {
      const onInput = vi.fn()
      const onChange = vi.fn()
      const value = ref(initial)
      const root = render(() =>
        h('form', { onInput, onChange, onSubmit: (event: Event) => event.preventDefault() }, [
          h(TagsInput, {
            modelValue: value.value,
            'onUpdate:modelValue': (next: string[]) => {
              if (!keep) value.value = next
            },
            name: 'topics',
            'aria-label': 'Topics',
            ...props,
          }),
        ]),
      )
      return { root, value, onInput, onChange, form: () => root.querySelector('form')! }
    }

    it('submits each tag under its name, and counts the tags for required', async () => {
      const required = inForm(['design'], false, { required: true })
      await nextTick()
      expect(required.form().checkValidity()).toBe(true)
      expect(text(required.root).getAttribute('aria-required')).toBe('true')
      required.value.value = []
      await nextTick()
      expect(required.form().checkValidity()).toBe(false)
      unmountAll()

      const { form } = inForm(['design', 'research'])
      await nextTick()
      expect(new FormData(form()).getAll('topics')).toEqual(['design', 'research'])
      expect(text(form()).name).toBe('')
    })

    it("fires input and change on the text field for a person's add and remove", async () => {
      const { root, onChange } = inForm(['design'])
      await userEvent.click(text(root))
      await userEvent.keyboard('qa{Enter}')
      await nextTick()
      await nextTick()
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onChange.mock.calls[0]![0].target).toBe(text(root))
      await userEvent.click(removers(root)[0]!)
      await nextTick()
      await nextTick()
      expect(onChange).toHaveBeenCalledTimes(2)
    })

    it('fires nothing for a change the page makes or the parent rejects', async () => {
      const fromPage = inForm(['design'])
      await nextTick()
      fromPage.value.value = ['design', 'qa']
      await nextTick()
      await nextTick()
      expect(fromPage.onInput).not.toHaveBeenCalled()
      expect(fromPage.onChange).not.toHaveBeenCalled()
      unmountAll()

      const kept = inForm(['design'], true)
      await userEvent.click(text(kept.root))
      await userEvent.keyboard('qa{Enter}')
      await nextTick()
      await nextTick()
      expect(kept.onChange).not.toHaveBeenCalled()
    })
  })

  describe('form field', () => {
    it("takes the field's id, label, description and invalid", async () => {
      const state = reactive({ topics: ['design'] })
      const form = ref<{ setErrors: (errors: FormError[]) => void }>()
      render(() =>
        h(Form, { ref: form, state }, () => [
          h(FormField, { name: 'topics' }, () => [
            h(FormLabel, () => 'Topics'),
            h(TagsInput, {
              modelValue: state.topics,
              'onUpdate:modelValue': (next: string[]) => (state.topics = next),
            }),
            h(FormDescription, () => 'Up to five'),
          ]),
        ]),
      )
      await nextTick()
      const input = page.getByRole('textbox', { name: 'Topics' })
      await expect.element(input).toBeInTheDocument()
      await expect.element(input).toHaveAccessibleDescription('Up to five')
      form.value!.setErrors([{ name: 'topics', message: 'Too many' }])
      await nextTick()
      await expect.element(input).toHaveAttribute('aria-invalid', 'true')
    })
  })

  describe('direction', () => {
    it('writes no dir on a right-to-left page and moves back with ArrowRight', async () => {
      const { root } = bound(['a', 'b', 'c'], {}, 'rtl')
      await nextTick()
      expect(wrapper(root).hasAttribute('dir')).toBe(false)
      await userEvent.click(text(root))
      await userEvent.keyboard('{Backspace}{ArrowRight}')
      expect(chosen(root)?.textContent).toContain('b')
    })

    it('follows the page when it flips its direction', async () => {
      const { root } = bound(['a', 'b', 'c'], {}, 'ltr')
      await nextTick()
      root.querySelector('div')!.setAttribute('dir', 'rtl')
      await nextTick()
      text(root).focus()
      await userEvent.keyboard('{Backspace}{ArrowRight}')
      expect(chosen(root)?.textContent).toContain('b')
    })

    it('keeps a dir the caller sets on the field', () => {
      const { root } = bound(['a'], { dir: 'rtl' })
      expect(wrapper(root).getAttribute('dir')).toBe('rtl')
    })
  })

  describe('axe', () => {
    it.each(['light', 'dark'] as const)('reports no violations in the %s demo', async (mode) => {
      await mountDemo('tags-input', { mode })
      await expectNoAxeViolations()
    })
  })
})
