import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, reactive, ref } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { buttonVariants } from '@/components/ui/button'
import { Form, FormDescription, FormField, FormLabel, type FormError } from '@/components/ui/form'
import { FileUpload, FileUploadItem, FileUploadList } from '.'

beforeEach(() => page.viewport(1024, 800))
afterEach(unmountAll)

const zone = () => document.querySelector<HTMLElement>('[data-slot="file-upload"]')!
const input = () => zone().querySelector<HTMLInputElement>('input[type="file"]')!
const button = (name: string) => page.getByRole('button', { name }).element() as HTMLButtonElement
const file = (name: string, type: string, bytes = 10) =>
  new File([new Uint8Array(bytes)], name, { type })
const names = (files: File[]) => files.map((one) => one.name)
const reasons = (rejections: { file: File; reason: string }[]) =>
  rejections.map(({ file, reason }) => [file.name, reason])

function upload(props: Record<string, unknown> = {}) {
  const onSelect = vi.fn()
  const onReject = vi.fn()
  render(() => h(FileUpload, { onSelect, onReject, ...props }))
  return { onSelect, onReject }
}

function transfer(...files: File[]) {
  const data = new DataTransfer()
  for (const one of files) data.items.add(one)
  return data
}

function drag(target: Element, type: string, data: DataTransfer) {
  const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data })
  target.dispatchEvent(event)
  return event
}

describe('FileUpload', () => {
  describe('choosing', () => {
    it('opens a hidden file input, out of the tab order, from its outline button', async () => {
      upload()
      await nextTick()
      const choose = button('Choose files')
      expect(choose.type).toBe('button')
      for (const name of buttonVariants({ variant: 'outline' }).split(' '))
        expect(choose.classList.contains(name)).toBe(true)
      expect(input().getClientRects()).toHaveLength(0)
      expect(input().tabIndex).toBe(-1)
      const opened = vi.fn((event: Event) => event.preventDefault())
      input().addEventListener('click', opened)
      await userEvent.click(choose)
      expect(opened).toHaveBeenCalledTimes(1)
    })

    it('passes accept and multiple to the input, one file by default', async () => {
      upload()
      await nextTick()
      expect(input().multiple).toBe(false)
      unmountAll()
      upload({ accept: '.pdf,image/*', multiple: true })
      await nextTick()
      expect(input().accept).toBe('.pdf,image/*')
      expect(input().multiple).toBe(true)
    })

    it('emits select with the chosen files, and again for the same file', async () => {
      const { onSelect, onReject } = upload({ multiple: true })
      await nextTick()
      const a = file('a.pdf', 'application/pdf')
      await userEvent.upload(input(), [a, file('b.png', 'image/png')])
      expect(onSelect).toHaveBeenCalledTimes(1)
      expect(names(onSelect.mock.calls[0]![0])).toEqual(['a.pdf', 'b.png'])
      expect(input().value).toBe('')
      await userEvent.upload(input(), a)
      expect(onSelect).toHaveBeenCalledTimes(2)
      expect(onReject).not.toHaveBeenCalled()
    })

    it('takes a form field’s id, label, description and invalid state on its button', async () => {
      const form = ref<{ setErrors: (errors: FormError[]) => void }>()
      render(() =>
        h(Form, { ref: form, state: reactive({ receipts: [] }) }, () => [
          h(FormField, { name: 'receipts' }, () => [
            h(FormLabel, () => 'Receipts'),
            h(FileUpload),
            h(FormDescription, () => 'PDF only'),
          ]),
        ]),
      )
      await nextTick()
      const choose = page.getByRole('button', { name: 'Receipts Choose files' })
      await expect.element(choose).toBeInTheDocument()
      await expect.element(choose).toHaveAccessibleDescription('PDF only')
      const label = document.querySelector('label')!
      expect(label.htmlFor).toBe((choose.element() as HTMLElement).id)
      form.value!.setErrors([{ name: 'receipts', message: 'Add a receipt' }])
      await nextTick()
      await expect.element(choose).toHaveAttribute('aria-invalid', 'true')
      expect(zone().hasAttribute('data-invalid')).toBe(true)
    })

    it('marks its zone and button invalid by prop, edge in the danger colour', async () => {
      upload()
      await nextTick()
      const edge = getComputedStyle(zone()).borderColor
      unmountAll()
      upload({ invalid: true })
      await nextTick()
      expect(button('Choose files').getAttribute('aria-invalid')).toBe('true')
      expect(zone().hasAttribute('data-invalid')).toBe(true)
      expect(getComputedStyle(zone()).borderColor).not.toBe(edge)
    })

    it('disables its button and input when disabled', async () => {
      upload({ disabled: true })
      await nextTick()
      expect(button('Choose files').disabled).toBe(true)
      expect(input().disabled).toBe(true)
    })
  })

  describe('rules', () => {
    it('rejects files outside accept by extension, type/* and exact type', async () => {
      const { onSelect, onReject } = upload({ accept: '.pdf, image/*, text/csv', multiple: true })
      await nextTick()
      await userEvent.upload(input(), [
        file('a.PDF', ''),
        file('b.png', 'image/png'),
        file('c.csv', 'text/csv'),
        file('d.txt', 'text/plain'),
      ])
      expect(names(onSelect.mock.calls[0]![0])).toEqual(['a.PDF', 'b.png', 'c.csv'])
      expect(onReject).toHaveBeenCalledTimes(1)
      expect(reasons(onReject.mock.calls[0]![0])).toEqual([['d.txt', 'type']])
    })

    it('ignores tokens that are neither an extension nor a plain type, and takes any for */*', async () => {
      for (const accept of ['pdf, application/*, text/plain;charset=utf-8', '.pdf,*/*']) {
        const { onSelect, onReject } = upload({ accept, multiple: true })
        await nextTick()
        await userEvent.upload(input(), [file('a.txt', 'text/plain'), file('b', '')])
        expect(names(onSelect.mock.calls[0]![0])).toEqual(['a.txt', 'b'])
        expect(onReject).not.toHaveBeenCalled()
        unmountAll()
      }
    })

    it('rejects a file with no type against type tokens but not against an extension', async () => {
      const { onSelect, onReject } = upload({ accept: 'image/*,.txt', multiple: true })
      await nextTick()
      await userEvent.upload(input(), [file('photo', ''), file('notes.txt', '')])
      expect(names(onSelect.mock.calls[0]![0])).toEqual(['notes.txt'])
      expect(reasons(onReject.mock.calls[0]![0])).toEqual([['photo', 'type']])
    })

    it('rejects files larger than maxSize, and selects nothing when none fit', async () => {
      const { onSelect, onReject } = upload({ maxSize: 10, multiple: true })
      await nextTick()
      await userEvent.upload(input(), [file('a.pdf', 'application/pdf', 10), file('b.pdf', '', 11)])
      expect(names(onSelect.mock.calls[0]![0])).toEqual(['a.pdf'])
      expect(reasons(onReject.mock.calls[0]![0])).toEqual([['b.pdf', 'size']])
      await userEvent.upload(input(), file('c.pdf', '', 12))
      expect(onSelect).toHaveBeenCalledTimes(1)
      expect(onReject).toHaveBeenCalledTimes(2)
    })

    it('rejects every file for size when maxSize is not a number', async () => {
      const { onSelect, onReject } = upload({ maxSize: Number.NaN })
      await nextTick()
      await userEvent.upload(input(), file('a.pdf', 'application/pdf', 1))
      expect(onSelect).not.toHaveBeenCalled()
      expect(reasons(onReject.mock.calls[0]![0])).toEqual([['a.pdf', 'size']])
    })
  })

  describe('dropping', () => {
    it('marks the zone, edge and fill, while files are dragged over it', async () => {
      upload()
      await nextTick()
      const before = getComputedStyle(zone())
      const [edge, fill] = [before.borderColor, before.backgroundColor]
      const data = transfer(file('a.pdf', 'application/pdf'))
      drag(zone(), 'dragenter', data)
      expect(drag(zone(), 'dragover', data).defaultPrevented).toBe(true)
      await nextTick()
      expect(zone().hasAttribute('data-dragging')).toBe(true)
      expect(getComputedStyle(zone()).borderColor).not.toBe(edge)
      expect(getComputedStyle(zone()).backgroundColor).not.toBe(fill)
      drag(zone(), 'dragleave', data)
      await nextTick()
      expect(zone().hasAttribute('data-dragging')).toBe(false)
    })

    it('keeps the mark while the drag moves over the zone’s own children', async () => {
      upload()
      await nextTick()
      const data = transfer(file('a.pdf', 'application/pdf'))
      const child = button('Choose files')
      drag(zone(), 'dragenter', data)
      drag(child, 'dragenter', data)
      drag(zone(), 'dragleave', data)
      await nextTick()
      expect(zone().hasAttribute('data-dragging')).toBe(true)
      drag(child, 'dragleave', data)
      await nextTick()
      expect(zone().hasAttribute('data-dragging')).toBe(false)
    })

    it('emits select and reject for dropped files by the same rules, and clears the mark', async () => {
      const { onSelect, onReject } = upload({ accept: '.pdf', multiple: true })
      await nextTick()
      const data = transfer(file('a.pdf', 'application/pdf'), file('b.png', 'image/png'))
      drag(zone(), 'dragenter', data)
      expect(drag(zone(), 'drop', data).defaultPrevented).toBe(true)
      await nextTick()
      expect(names(onSelect.mock.calls[0]![0])).toEqual(['a.pdf'])
      expect(reasons(onReject.mock.calls[0]![0])).toEqual([['b.png', 'type']])
      expect(zone().hasAttribute('data-dragging')).toBe(false)
    })

    it('takes only the first file that fits when multiple is off, rejecting the rest by count', async () => {
      const { onSelect, onReject } = upload({ accept: '.pdf' })
      await nextTick()
      const data = transfer(
        file('b.png', 'image/png'),
        file('a.pdf', 'application/pdf'),
        file('c.pdf', 'application/pdf'),
      )
      drag(zone(), 'drop', data)
      await nextTick()
      expect(names(onSelect.mock.calls[0]![0])).toEqual(['a.pdf'])
      expect(reasons(onReject.mock.calls[0]![0])).toEqual([
        ['b.png', 'type'],
        ['c.pdf', 'count'],
      ])
    })

    it('fires a bubbling change for a drop, as the input does for a choice, so a form field hears it', async () => {
      const onChange = vi.fn()
      const disabled = ref(false)
      render(() => h('div', { onChange }, [h(FileUpload, { disabled: disabled.value })]))
      await nextTick()
      drag(zone(), 'drop', transfer(file('a.pdf', 'application/pdf')))
      expect(onChange).toHaveBeenCalledTimes(1)
      disabled.value = true
      await nextTick()
      drag(zone(), 'drop', transfer(file('b.pdf', 'application/pdf')))
      expect(onChange).toHaveBeenCalledTimes(1)
    })

    it('shows the dragged-over edge on an invalid zone, as on any other', async () => {
      upload()
      await nextTick()
      const data = transfer(file('a.pdf', 'application/pdf'))
      drag(zone(), 'dragenter', data)
      await nextTick()
      const edge = getComputedStyle(zone()).borderColor
      unmountAll()
      upload({ invalid: true })
      await nextTick()
      drag(zone(), 'dragenter', data)
      await nextTick()
      expect(getComputedStyle(zone()).borderColor).toBe(edge)
    })

    it('ignores a drag that carries no files', async () => {
      upload()
      await nextTick()
      const data = new DataTransfer()
      data.setData('text/plain', 'words')
      drag(zone(), 'dragenter', data)
      expect(drag(zone(), 'dragover', data).defaultPrevented).toBe(false)
      await nextTick()
      expect(zone().hasAttribute('data-dragging')).toBe(false)
    })

    it('takes no drop when disabled, and keeps the browser from opening the file', async () => {
      const { onSelect } = upload({ disabled: true })
      await nextTick()
      const data = transfer(file('a.pdf', 'application/pdf'))
      drag(zone(), 'dragenter', data)
      expect(drag(zone(), 'dragover', data).defaultPrevented).toBe(true)
      expect(data.dropEffect).toBe('none')
      await nextTick()
      expect(zone().hasAttribute('data-dragging')).toBe(false)
      expect(drag(zone(), 'drop', data).defaultPrevented).toBe(true)
      expect(onSelect).not.toHaveBeenCalled()
    })

    it('clears the mark when disabled mid-drag, and keeps it off when enabled again', async () => {
      const disabled = ref(false)
      render(() => h(FileUpload, { disabled: disabled.value }))
      await nextTick()
      const data = transfer(file('a.pdf', 'application/pdf'))
      drag(zone(), 'dragenter', data)
      await nextTick()
      expect(zone().hasAttribute('data-dragging')).toBe(true)
      disabled.value = true
      await nextTick()
      expect(zone().hasAttribute('data-dragging')).toBe(false)
      drag(zone(), 'dragleave', data)
      disabled.value = false
      await nextTick()
      expect(zone().hasAttribute('data-dragging')).toBe(false)
    })

    it('rejects a dropped folder by type, even when any type fits', async () => {
      const { onSelect, onReject } = upload({ multiple: true })
      await nextTick()
      const folder = file('receipts', '', 0)
      const pdf = file('a.pdf', 'application/pdf')
      const items = [
        { kind: 'file', getAsFile: () => folder, webkitGetAsEntry: () => ({ isDirectory: true }) },
        { kind: 'file', getAsFile: () => pdf, webkitGetAsEntry: () => ({ isDirectory: false }) },
      ]
      const event = new Event('drop', { bubbles: true, cancelable: true })
      Object.defineProperty(event, 'dataTransfer', {
        value: { types: ['Files'], items, files: [folder, pdf], dropEffect: 'none' },
      })
      zone().dispatchEvent(event)
      await nextTick()
      expect(names(onSelect.mock.calls[0]![0])).toEqual(['a.pdf'])
      expect(reasons(onReject.mock.calls[0]![0])).toEqual([['receipts', 'type']])
    })
  })

  describe('parts', () => {
    it('renames its line and button by prop', async () => {
      upload({ chooseLabel: 'Add receipts', dropLabel: 'Drag receipts here, or' })
      await nextTick()
      expect(button('Add receipts')).toBeTruthy()
      expect(zone().textContent).toContain('Drag receipts here, or')
    })

    it('replaces its line and button by the default slot, whose open shows the picker', async () => {
      render(() =>
        h(FileUpload, null, {
          default: ({ open }: { open: () => void }) =>
            h('button', { type: 'button', onClick: open }, 'Browse'),
        }),
      )
      await nextTick()
      expect(zone().textContent).not.toContain('Choose files')
      const opened = vi.fn((event: Event) => event.preventDefault())
      input().addEventListener('click', opened)
      await userEvent.click(button('Browse'))
      expect(opened).toHaveBeenCalledTimes(1)
    })

    it('passes disabled and invalid to the default slot, for a button of the page’s own', async () => {
      render(() =>
        h(
          FileUpload,
          { disabled: true, invalid: true },
          {
            default: ({ disabled, invalid }: { disabled: boolean; invalid: boolean }) =>
              h('button', { type: 'button', disabled, 'aria-invalid': invalid }, 'Browse'),
          },
        ),
      )
      await nextTick()
      expect(button('Browse').disabled).toBe(true)
      expect(button('Browse').getAttribute('aria-invalid')).toBe('true')
    })

    it('merges class last and passes attributes to each part’s root', async () => {
      render(() =>
        h('div', [
          h(FileUpload, { class: 'zone-x', 'data-test': 'zone' }),
          h(FileUploadList, { class: 'list-x', 'data-test': 'list' }, () =>
            h(FileUploadItem, { name: 'a.pdf', class: 'item-x', 'data-test': 'item' }),
          ),
        ]),
      )
      await nextTick()
      for (const [slot, name] of [
        ['file-upload', 'zone'],
        ['file-upload-list', 'list'],
        ['file-upload-item', 'item'],
      ]) {
        const element = document.querySelector(`[data-slot="${slot}"]`)!
        expect(element.getAttribute('data-test')).toBe(name)
        expect(element.className.trim().endsWith(`${name}-x`)).toBe(true)
      }
    })
  })

  describe('list', () => {
    function list(long = false) {
      render(() =>
        h(FileUploadList, null, () => [
          h(
            FileUploadItem,
            {
              name: long
                ? 'invoice-2026-11-14-northern-districts-cooperative-annual-registration.pdf'
                : 'taxi.pdf',
              size: '84 KB',
            },
            {
              details: () => h('span', 'Uploaded'),
              actions: ({ nameId }: { nameId: string }) =>
                h('button', { type: 'button', 'aria-labelledby': `remove ${nameId}` }, [
                  h('span', { id: 'remove' }, 'Remove'),
                ]),
              default: () => h('p', { 'data-test': 'under' }, 'The connection dropped.'),
            },
          ),
          h(FileUploadItem, { name: 'hotel.pdf' }),
        ]),
      )
    }

    it('lists each file’s name, then its size and details', async () => {
      list()
      await nextTick()
      const ul = document.querySelector('[data-slot="file-upload-list"]')!
      expect(ul.tagName).toBe('UL')
      const items = [...ul.querySelectorAll(':scope > [data-slot="file-upload-item"]')]
      expect(items.map((item) => item.tagName)).toEqual(['LI', 'LI'])
      expect(items[0]!.querySelector('[data-slot="file-upload-item-name"]')!.textContent).toBe(
        'taxi.pdf',
      )
      expect(items[0]!.textContent!.replace(/\s+/g, ' ')).toContain('84 KB Uploaded')
      expect(items[1]!.querySelector('[data-slot="file-upload-item-size"]')).toBeNull()
    })

    it('names an action with the file through nameId, and runs content under the row', async () => {
      list()
      await nextTick()
      expect(button('Remove taxi.pdf')).toBeTruthy()
      const item = document.querySelector('[data-slot="file-upload-item"]')!
      const under = item.querySelector('[data-test="under"]')!
      const action = button('Remove taxi.pdf').getBoundingClientRect()
      expect(under.getBoundingClientRect().top).toBeGreaterThanOrEqual(action.bottom)
      expect(under.getBoundingClientRect().width).toBeCloseTo(item.getBoundingClientRect().width, 0)
    })

    it('wraps a long name beside its actions at 375 px, without scrolling sideways', async () => {
      await page.viewport(375, 800)
      list(true)
      await nextTick()
      const item = document.querySelector<HTMLElement>('[data-slot="file-upload-item"]')!
      expect(item.scrollWidth).toBeLessThanOrEqual(item.clientWidth)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
      const name = item.querySelector('[data-slot="file-upload-item-name"]')!
      expect(name.getBoundingClientRect().right).toBeLessThanOrEqual(
        button(
          'Remove invoice-2026-11-14-northern-districts-cooperative-annual-registration.pdf',
        ).getBoundingClientRect().left,
      )
    })
  })

  describe('axe', () => {
    it.each(['light', 'dark'] as const)('reports no violations in the %s demo', async (mode) => {
      await mountDemo('file-upload', { mode })
      await expectNoAxeViolations()
    })

    it('reports no violations in the demo at 375 px', async () => {
      await page.viewport(375, 800)
      await mountDemo('file-upload')
      await expectNoAxeViolations()
    })

    it.each(['light', 'dark'] as const)(
      'reports no violations while files are dragged over the %s demo',
      async (mode) => {
        await mountDemo('file-upload', { mode })
        drag(zone(), 'dragenter', transfer(file('a.pdf', 'application/pdf')))
        await nextTick()
        expect(zone().hasAttribute('data-dragging')).toBe(true)
        await expectNoAxeViolations()
      },
    )

    it.each(['light', 'dark'] as const)(
      'reports no violations for a disabled and an invalid zone in %s mode',
      async (mode) => {
        document.documentElement.classList.toggle('dark', mode === 'dark')
        render(() =>
          h('div', [h(FileUpload, { disabled: true }), h(FileUpload, { invalid: true })]),
        )
        await nextTick()
        expect(document.querySelectorAll('[data-slot="file-upload"][data-disabled]')).toHaveLength(
          1,
        )
        await expectNoAxeViolations()
      },
    )
  })
})
