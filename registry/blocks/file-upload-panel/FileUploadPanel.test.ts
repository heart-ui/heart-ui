import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { createApp, h, nextTick, reactive, ref } from 'vue'
import {
  expectNoAxeViolations,
  focused,
  mountDemo,
  render,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { buttonVariants } from '@/components/ui/button'
import { Icon } from '@/lib/icon'
import { FileUploadPanel, type FileUploadPanelFile } from '.'

beforeEach(() => page.viewport(1280, 800))
afterEach(unmountAll)

async function settle() {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

const pause = () => new Promise((resolve) => setTimeout(resolve, 100))

const files: FileUploadPanelFile[] = [
  { id: 'f1', name: 'taxi-march-3.pdf', size: '84 KB' },
  { id: 'f2', name: 'hotel-folio.pdf', size: '1.2 MB', status: 'uploading', progress: 40 },
  {
    id: 'f3',
    name: 'dinner.jpg',
    size: '2.1 MB',
    status: 'error',
    error: 'The connection dropped.',
  },
]

function renderPanel(props: Record<string, unknown> = {}) {
  render(() => h(FileUploadPanel, { title: 'Receipts', files, ...props }))
}

const box = (element: Element) => element.getBoundingClientRect()
const root = () => document.querySelector<HTMLElement>('[data-slot="file-upload-panel"]')!
const input = () => root().querySelector<HTMLInputElement>('input[type="file"]')!
const rows = () => [...root().querySelectorAll<HTMLElement>('[data-slot="file-upload-panel-file"]')]
const status = () => root().querySelector<HTMLElement>('[data-slot="file-upload-panel-status"]')!
const choose = () => page.getByRole('button', { name: 'Choose files' }).element() as HTMLElement
const button = (name: string) => page.getByRole('button', { name }).element() as HTMLElement
const text = (element: Element) => element.textContent!.replace(/\s+/g, ' ').trim()

const file = (name: string, type: string, bytes = 10) =>
  new File([new Uint8Array(bytes)], name, { type })

function length(css: string) {
  const probe = document.createElement('div')
  probe.style.height = css
  document.body.append(probe)
  const value = box(probe).height
  probe.remove()
  return value
}

describe('FileUploadPanel', () => {
  describe('structure', () => {
    it('is a group named by its title and described by its description', async () => {
      renderPanel({ description: 'PDF or image, up to 10 MB each.' })
      await settle()
      const group = page.getByRole('group', { name: 'Receipts' }).element()
      expect(group).toBe(root())
      const described = document.getElementById(root().getAttribute('aria-describedby')!)!
      expect(text(described)).toBe('PDF or image, up to 10 MB each.')
      expect(page.getByRole('heading', { level: 2, name: 'Receipts' }).element()).toBeTruthy()
    })

    it('sets the heading level by headingLevel and describes nothing without a description', async () => {
      renderPanel({ headingLevel: 3 })
      await settle()
      expect(page.getByRole('heading', { level: 3, name: 'Receipts' }).element()).toBeTruthy()
      expect(root().hasAttribute('aria-describedby')).toBe(false)
    })

    it('lists the files in the order given, each with its name and size', async () => {
      renderPanel()
      await settle()
      expect(page.getByRole('list').element().tagName).toBe('UL')
      expect(rows().map((row) => row.tagName)).toEqual(['LI', 'LI', 'LI'])
      expect(text(rows()[0]!)).toContain('taxi-march-3.pdf')
      expect(text(rows()[0]!)).toContain('84 KB')
      expect(text(rows()[1]!)).toContain('hotel-folio.pdf')
      expect(text(rows()[2]!)).toContain('dinner.jpg')
    })

    it('has an outline Choose files button and a hidden input taking accept and multiple', async () => {
      renderPanel({ accept: '.pdf,image/*' })
      await settle()
      expect(choose().getAttribute('type')).toBe('button')
      for (const name of buttonVariants({ variant: 'outline' }).split(' '))
        expect(choose().classList.contains(name)).toBe(true)
      expect(input().accept).toBe('.pdf,image/*')
      expect(input().multiple).toBe(true)
      expect(input().getClientRects()).toHaveLength(0)
      unmountAll()
      renderPanel({ multiple: false, chooseLabel: 'Add receipt' })
      await settle()
      expect(input().multiple).toBe(false)
      expect(button('Add receipt')).toBeTruthy()
    })

    it('joins a caller’s aria-labelledby and aria-describedby to its own', async () => {
      render(() =>
        h('div', [
          h('span', { id: 'outer-label' }, 'Claim'),
          h('span', { id: 'outer-hint' }, 'Needed for every claim.'),
          h(FileUploadPanel, {
            title: 'Receipts',
            description: 'PDF or image.',
            files,
            'aria-labelledby': 'outer-label',
            'aria-describedby': 'outer-hint',
          }),
        ]),
      )
      await settle()
      const named = root().getAttribute('aria-labelledby')!.split(' ')
      const described = root().getAttribute('aria-describedby')!.split(' ')
      expect(named[0]).toBe('outer-label')
      expect(text(document.getElementById(named[1]!)!)).toBe('Receipts')
      expect(described[0]).toBe('outer-hint')
      expect(text(document.getElementById(described[1]!)!)).toBe('PDF or image.')
    })

    it('puts a failed file’s Try again before its remove button', async () => {
      renderPanel()
      await settle()
      const order = [...rows()[2]!.querySelectorAll('button')]
      expect(order).toEqual([button('Try again dinner.jpg'), button('Remove dinner.jpg')])
    })

    it('puts attributes and class on the root and emits nothing at mount', async () => {
      const onSelect = vi.fn()
      const onReject = vi.fn()
      const onRemove = vi.fn()
      const onRetry = vi.fn()
      renderPanel({ id: 'receipts', class: 'extra', onSelect, onReject, onRemove, onRetry })
      await settle()
      expect(root().id).toBe('receipts')
      expect(root().classList.contains('extra')).toBe(true)
      for (const spy of [onSelect, onReject, onRemove, onRetry]) expect(spy).not.toHaveBeenCalled()
    })
  })

  describe('choosing', () => {
    it('opens the file input from Choose files', async () => {
      renderPanel()
      await settle()
      const opened = vi.fn((event: Event) => event.preventDefault())
      input().addEventListener('click', opened)
      await userEvent.click(choose())
      expect(opened).toHaveBeenCalledTimes(1)
    })

    it('emits select with the chosen files', async () => {
      const onSelect = vi.fn()
      renderPanel({ onSelect })
      await settle()
      const a = file('a.pdf', 'application/pdf')
      const b = file('b.png', 'image/png')
      await userEvent.upload(input(), [a, b])
      expect(onSelect).toHaveBeenCalledTimes(1)
      expect(onSelect.mock.calls[0]![0].map((chosen: File) => chosen.name)).toEqual([
        'a.pdf',
        'b.png',
      ])
    })

    it('emits the same file again when it is chosen again', async () => {
      const onSelect = vi.fn()
      renderPanel({ onSelect })
      await settle()
      const a = file('a.pdf', 'application/pdf')
      await userEvent.upload(input(), a)
      expect(input().value).toBe('')
      await userEvent.upload(input(), a)
      expect(onSelect).toHaveBeenCalledTimes(2)
    })

    it('rejects files outside accept by extension, type/* and exact type', async () => {
      const onSelect = vi.fn()
      const onReject = vi.fn()
      renderPanel({ accept: '.PDF, image/*, text/csv', onSelect, onReject })
      await settle()
      await userEvent.upload(input(), [
        file('a.pdf', ''),
        file('b.png', 'image/png'),
        file('c.csv', 'text/csv'),
        file('d.zip', 'application/zip'),
        file('e.txt', 'text/plain'),
      ])
      expect(onSelect.mock.calls[0]![0].map((chosen: File) => chosen.name)).toEqual([
        'a.pdf',
        'b.png',
        'c.csv',
      ])
      expect(onReject).toHaveBeenCalledTimes(1)
      expect(
        onReject.mock.calls[0]![0].map((r: { file: File; reason: string }) => [
          r.file.name,
          r.reason,
        ]),
      ).toEqual([
        ['d.zip', 'type'],
        ['e.txt', 'type'],
      ])
    })

    it('ignores accept tokens that are neither an extension nor a type, and takes any for */*', async () => {
      const onSelect = vi.fn()
      const onReject = vi.fn()
      renderPanel({ accept: 'pdf', onSelect, onReject })
      await settle()
      await userEvent.upload(input(), [file('a.zip', 'application/zip')])
      expect(onSelect).toHaveBeenCalledTimes(1)
      unmountAll()
      renderPanel({ accept: 'image/png, */*', onSelect, onReject })
      await settle()
      await userEvent.upload(input(), [file('b.zip', 'application/zip')])
      expect(onSelect).toHaveBeenCalledTimes(2)
      expect(onReject).not.toHaveBeenCalled()
    })

    it('rejects a file with no type against type tokens', async () => {
      const onSelect = vi.fn()
      const onReject = vi.fn()
      renderPanel({ accept: 'image/*', onSelect, onReject })
      await settle()
      await userEvent.upload(input(), [file('scan', '')])
      expect(onSelect).not.toHaveBeenCalled()
      expect(
        onReject.mock.calls[0]![0].map((r: { file: File; reason: string }) => [
          r.file.name,
          r.reason,
        ]),
      ).toEqual([['scan', 'type']])
    })

    it('ignores wildcards other than audio, video and image, and types with parameters', async () => {
      const onSelect = vi.fn()
      const onReject = vi.fn()
      renderPanel({ accept: 'application/*, text/plain;charset=utf-8', onSelect, onReject })
      await settle()
      await userEvent.upload(input(), [file('a.png', 'image/png'), file('b.txt', 'text/plain')])
      expect(onSelect.mock.calls[0]![0]).toHaveLength(2)
      expect(onReject).not.toHaveBeenCalled()
    })

    it('rejects every file for size when maxSize is not a number', async () => {
      const onSelect = vi.fn()
      const onReject = vi.fn()
      renderPanel({ maxSize: Number.NaN, onSelect, onReject })
      await settle()
      await userEvent.upload(input(), [file('a.pdf', 'application/pdf')])
      expect(onSelect).not.toHaveBeenCalled()
      expect(onReject.mock.calls[0]![0][0].reason).toBe('size')
    })

    it('rejects files larger than maxSize, and selects nothing when none fit', async () => {
      const onSelect = vi.fn()
      const onReject = vi.fn()
      renderPanel({ maxSize: 100, onSelect, onReject })
      await settle()
      await userEvent.upload(input(), [file('big.pdf', 'application/pdf', 101)])
      expect(onSelect).not.toHaveBeenCalled()
      expect(onReject.mock.calls[0]![0][0].reason).toBe('size')
      await userEvent.upload(input(), [file('fits.pdf', 'application/pdf', 100)])
      expect(onSelect).toHaveBeenCalledTimes(1)
      expect(onReject).toHaveBeenCalledTimes(1)
    })
  })

  describe('dropping', () => {
    function drop(...chosen: File[]) {
      const data = new DataTransfer()
      for (const one of chosen) data.items.add(one)
      const zone = root().querySelector('[data-slot="file-upload"]')!
      zone.dispatchEvent(
        new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: data }),
      )
    }

    it('takes files dropped on its zone by the same rules as chosen ones', async () => {
      const onSelect = vi.fn()
      const onReject = vi.fn()
      renderPanel({ accept: '.pdf', onSelect, onReject })
      await settle()
      drop(file('a.pdf', 'application/pdf'), file('b.png', 'image/png'))
      expect(onSelect.mock.calls[0]![0].map((chosen: File) => chosen.name)).toEqual(['a.pdf'])
      expect(onReject.mock.calls[0]![0]).toEqual([
        { file: expect.objectContaining({ name: 'b.png' }), reason: 'type' },
      ])
    })

    it('rejects every dropped file past the first by count when multiple is off', async () => {
      const onSelect = vi.fn()
      const onReject = vi.fn()
      renderPanel({ multiple: false, onSelect, onReject })
      await settle()
      drop(file('a.pdf', 'application/pdf'), file('b.pdf', 'application/pdf'))
      expect(onSelect.mock.calls[0]![0].map((chosen: File) => chosen.name)).toEqual(['a.pdf'])
      expect(onReject.mock.calls[0]![0][0].reason).toBe('count')
    })

    it('says where to drop by dropLabel, before Choose files', async () => {
      renderPanel({ dropLabel: 'Drag receipts here, or' })
      await settle()
      const zone = root().querySelector('[data-slot="file-upload"]')!
      expect(text(zone)).toBe('Drag receipts here, or Choose files')
    })
  })

  describe('files', () => {
    it('names an upload’s progress bar by Uploading and the file, at its progress', async () => {
      renderPanel()
      await settle()
      const bar = page.getByRole('progressbar', { name: 'Uploading hotel-folio.pdf' }).element()
      expect(bar.getAttribute('aria-valuenow')).toBe('40')
      expect(rows()[1]!.contains(bar)).toBe(true)
    })

    it('draws the progress track in the muted hover colour, so it shows on the card', async () => {
      renderPanel()
      await settle()
      const bar = page.getByRole('progressbar', { name: 'Uploading hotel-folio.pdf' }).element()
      const probe = document.createElement('div')
      probe.className = 'bg-muted-hover'
      document.body.append(probe)
      expect(getComputedStyle(bar).backgroundColor).toBe(getComputedStyle(probe).backgroundColor)
      probe.remove()
    })

    it('runs an upload’s bar under its buttons, across the row', async () => {
      renderPanel()
      await settle()
      const row = rows()[1]!
      const bar = page.getByRole('progressbar', { name: 'Uploading hotel-folio.pdf' }).element()
      expect(box(bar).top).toBeGreaterThanOrEqual(box(button('Remove hotel-folio.pdf')).bottom)
      expect(box(bar).width).toBeGreaterThan(box(row).width * 0.9)
    })

    it('runs a failed file’s message under its buttons, across the row, at 375 px', async () => {
      await page.viewport(375, 800)
      renderPanel()
      await settle()
      const row = rows()[2]!
      const message = row.querySelector('[data-slot="file-upload-panel-error"]')!
      expect(box(message).top).toBeGreaterThanOrEqual(box(button('Try again dinner.jpg')).bottom)
      expect(box(message).width).toBeGreaterThan(box(row).width * 0.9)
    })

    it('shows an upload of unknown length without progress', async () => {
      renderPanel({ files: [{ id: 'u', name: 'scan.pdf', status: 'uploading' }] })
      await settle()
      const bar = page.getByRole('progressbar', { name: 'Uploading scan.pdf' }).element()
      expect(bar.hasAttribute('aria-valuenow')).toBe(false)
    })

    const iconMarkup = async (name: 'check' | 'error') => {
      const holder = document.createElement('div')
      document.body.append(holder)
      const { createApp } = await import('vue')
      const app = createApp(() => h(Icon, { name }))
      app.mount(holder)
      const markup = holder.querySelector('svg')!.innerHTML
      app.unmount()
      holder.remove()
      return markup
    }
    const statusIcon = (row: HTMLElement) =>
      row.querySelector('[data-slot="file-upload-panel-file-status"] svg')?.innerHTML

    it('shows a done file with a check icon and Uploaded', async () => {
      renderPanel()
      await settle()
      expect(text(rows()[0]!)).toContain('Uploaded')
      expect(statusIcon(rows()[0]!)).toBe(await iconMarkup('check'))
      expect(rows()[0]!.querySelector('[role="progressbar"]')).toBeNull()
    })

    it('shows a failed file with an error icon, Upload failed, its error, and a retry', async () => {
      const onRetry = vi.fn()
      renderPanel({ onRetry })
      await settle()
      const row = rows()[2]!
      expect(text(row)).toContain('Upload failed')
      expect(text(row)).toContain('The connection dropped.')
      expect(statusIcon(row)).toBe(await iconMarkup('error'))
      expect(rows()[0]!.querySelector('[data-slot="file-upload-panel-retry"]')).toBeNull()
      await userEvent.click(button('Try again dinner.jpg'))
      expect(onRetry).toHaveBeenCalledWith('f3')
    })

    it('removes any file by its remove button, named with the file', async () => {
      const onRemove = vi.fn()
      renderPanel({ onRemove })
      await settle()
      for (const [name, id] of [
        ['taxi-march-3.pdf', 'f1'],
        ['hotel-folio.pdf', 'f2'],
        ['dinner.jpg', 'f3'],
      ] as const) {
        await userEvent.click(button(`Remove ${name}`))
        expect(onRemove).toHaveBeenLastCalledWith(id)
      }
    })

    it('renames every label by prop', async () => {
      renderPanel({
        removeLabel: 'Entfernen',
        retryLabel: 'Nochmal',
        uploadingLabel: 'Lädt',
        uploadedLabel: 'Fertig',
        failedLabel: 'Fehlgeschlagen',
      })
      await settle()
      expect(button('Entfernen taxi-march-3.pdf')).toBeTruthy()
      expect(button('Nochmal dinner.jpg')).toBeTruthy()
      expect(page.getByRole('progressbar', { name: 'Lädt hotel-folio.pdf' }).element()).toBeTruthy()
      expect(text(rows()[0]!)).toContain('Fertig')
      expect(text(rows()[2]!)).toContain('Fehlgeschlagen')
    })
  })

  describe('focus', () => {
    function renderOwned(start: FileUploadPanelFile[]) {
      const list = ref<FileUploadPanelFile[]>(start)
      render(() =>
        h('div', [
          h(FileUploadPanel, {
            title: 'Receipts',
            files: list.value,
            onRemove: (id: string) => (list.value = list.value.filter((one) => one.id !== id)),
            onRetry: (id: string) =>
              (list.value = list.value.map((one) =>
                one.id === id ? { ...one, status: 'uploading' as const, error: undefined } : one,
              )),
          }),
          h('button', 'After'),
        ]),
      )
      return list
    }

    async function pressOn(name: string) {
      await settle()
      button(name).focus()
      await userEvent.keyboard('{Enter}')
      await settle()
    }

    it('moves focus to the next file’s remove button when a file is removed', async () => {
      renderOwned(files)
      await pressOn('Remove taxi-march-3.pdf')
      expect(focused()).toBe(button('Remove hotel-folio.pdf'))
    })

    it('moves focus to the file before when the last file is removed', async () => {
      renderOwned(files)
      await pressOn('Remove dinner.jpg')
      expect(focused()).toBe(button('Remove hotel-folio.pdf'))
    })

    it('moves focus to Choose files when the only file is removed', async () => {
      renderOwned([files[0]!])
      await pressOn('Remove taxi-march-3.pdf')
      expect(focused()).toBe(choose())
    })

    it('moves focus to the same file’s remove button when retry removes its button', async () => {
      renderOwned(files)
      await pressOn('Try again dinner.jpg')
      expect(focused()).toBe(button('Remove dinner.jpg'))
    })

    it('moves focus when the page removes the focused file itself', async () => {
      const list = renderOwned(files)
      await settle()
      button('Remove hotel-folio.pdf').focus()
      list.value = list.value.filter((one) => one.id !== 'f2')
      await settle()
      expect(focused()).toBe(button('Remove dinner.jpg'))
    })

    function renderInPlace() {
      const list = reactive<FileUploadPanelFile[]>(files.map((one) => ({ ...one })))
      render(() =>
        h(FileUploadPanel, {
          title: 'Receipts',
          files: list,
          onRemove: (id: string) =>
            list.splice(
              list.findIndex((one) => one.id === id),
              1,
            ),
          onRetry: (id: string) => {
            const one = list.find((item) => item.id === id)!
            one.status = 'uploading'
            one.error = undefined
          },
        }),
      )
    }

    it('moves focus when the page removes a file from its list in place', async () => {
      renderInPlace()
      await pressOn('Remove taxi-march-3.pdf')
      expect(focused()).toBe(button('Remove hotel-folio.pdf'))
    })

    it('moves focus when the page sets a retried file uploading in place', async () => {
      renderInPlace()
      await pressOn('Try again dinner.jpg')
      expect(focused()).toBe(button('Remove dinner.jpg'))
    })

    it('keeps focus on a remove button when the page re-sorts the files', async () => {
      const list = renderOwned(files)
      await settle()
      const orders = [
        [2, 1, 0],
        [1, 2, 0],
        [2, 0, 1],
        [1, 0, 2],
        [0, 2, 1],
      ]
      const lost: string[] = []
      for (const name of ['taxi-march-3.pdf', 'hotel-folio.pdf', 'dinner.jpg'])
        for (const order of orders) {
          const start = [...files]
          list.value = start
          await settle()
          button(`Remove ${name}`).focus()
          list.value = order.map((at) => start[at]!)
          await settle()
          if (focused() !== button(`Remove ${name}`)) lost.push(`${name} ${order.join('')}`)
        }
      expect(lost).toEqual([])
    })

    it('keeps focus on a remove button the re-sort moves inside a shadow root', async () => {
      const host = document.body.appendChild(document.createElement('div'))
      const shadow = host.attachShadow({ mode: 'open' })
      const list = ref<FileUploadPanelFile[]>([...files])
      const app = createApp(() => h(FileUploadPanel, { title: 'Receipts', files: list.value }))
      app.mount(shadow.appendChild(document.createElement('div')))
      try {
        await settle()
        const remove = (id: string) =>
          shadow.querySelector<HTMLElement>(
            `[data-file-id="${id}"] [data-slot="file-upload-panel-remove"]`,
          )!
        remove('f1').focus()
        list.value = [files[1]!, files[2]!, files[0]!]
        await settle()
        expect(shadow.activeElement).toBe(remove('f1'))
      } finally {
        app.unmount()
        host.remove()
      }
    })

    it('moves no focus when a file goes while focus is elsewhere', async () => {
      const list = renderOwned(files)
      await settle()
      const after = button('After')
      after.focus()
      list.value = list.value.slice(1)
      await settle()
      expect(focused()).toBe(after)
    })
  })

  describe('status', () => {
    function renderChanging() {
      const list = ref<FileUploadPanelFile[]>([
        { id: 'a', name: 'a.pdf', status: 'uploading', progress: 90 },
        { id: 'b', name: 'b.pdf', status: 'uploading' },
      ])
      render(() => h(FileUploadPanel, { title: 'Receipts', files: list.value }))
      return list
    }

    it('mounts the status region empty', async () => {
      renderChanging()
      await settle()
      await pause()
      expect(status().getAttribute('role')).toBe('status')
      expect(text(status())).toBe('')
    })

    it('says a file’s name and Uploaded when its upload ends', async () => {
      const list = renderChanging()
      await settle()
      await pause()
      list.value = [{ ...list.value[0]!, status: 'done' }, list.value[1]!]
      await expect.poll(() => text(status())).toBe('a.pdf Uploaded')
    })

    it('says a file’s name and Upload failed when its upload fails', async () => {
      const list = renderChanging()
      await settle()
      await pause()
      list.value = [list.value[0]!, { ...list.value[1]!, status: 'error', error: 'Too slow.' }]
      await expect.poll(() => text(status())).toBe('b.pdf Upload failed')
    })
  })

  describe('status, more ends', () => {
    function renderMany() {
      const list = ref<FileUploadPanelFile[]>([
        { id: 'a', name: 'a.pdf', status: 'uploading' },
        { id: 'b', name: 'b.pdf', status: 'uploading' },
        { id: 'c', name: 'c.pdf', status: 'uploading' },
      ])
      const show = ref(true)
      render(() =>
        show.value ? h(FileUploadPanel, { title: 'Receipts', files: list.value }) : h('p', 'Gone'),
      )
      const end = (id: string, status: 'done' | 'error' = 'done') =>
        (list.value = list.value.map((one) => (one.id === id ? { ...one, status } : one)))
      return { list, show, end }
    }
    const lines = () => [...status().children].map((line) => text(line))

    it('says every upload that ends before the last message is said', async () => {
      const { end } = renderMany()
      await settle()
      await pause()
      end('a')
      await nextTick()
      end('b')
      await expect.poll(lines).toEqual(['a.pdf Uploaded', 'b.pdf Uploaded'])
    })

    it('says two uploads that end in one update as separate lines', async () => {
      const { list } = renderMany()
      await settle()
      await pause()
      list.value = list.value.map((one) =>
        one.id === 'c' ? one : { ...one, status: one.id === 'a' ? 'done' : 'error' },
      )
      await expect.poll(lines).toEqual(['a.pdf Uploaded', 'b.pdf Upload failed'])
      for (const line of status().children) expect(getComputedStyle(line).display).toBe('block')
    })

    it('clears the region before saying the same words again', async () => {
      const { list, end } = renderMany()
      await settle()
      await pause()
      end('a')
      await expect.poll(lines).toEqual(['a.pdf Uploaded'])
      list.value = list.value.map((one) => (one.id === 'a' ? { ...one, status: 'uploading' } : one))
      await settle()
      end('a')
      await nextTick()
      expect(text(status())).toBe('')
      await expect.poll(lines).toEqual(['a.pdf Uploaded'])
    })

    it('says nothing for a file removed while it uploads or added already done', async () => {
      const { list } = renderMany()
      await settle()
      await pause()
      list.value = [...list.value.slice(1), { id: 'd', name: 'd.pdf' }]
      await settle()
      await pause()
      expect(text(status())).toBe('')
    })

    it('cancels a waiting message when it unmounts, and throws nothing', async () => {
      const { show, end } = renderMany()
      await settle()
      await pause()
      const errors: unknown[] = []
      const onError = (event: ErrorEvent) => {
        errors.push(event.error)
        event.preventDefault()
      }
      window.addEventListener('error', onError)
      const frames = vi.spyOn(window, 'requestAnimationFrame')
      const cancels = vi.spyOn(window, 'cancelAnimationFrame')
      end('a')
      await nextTick()
      const frame = frames.mock.results.at(-1)!.value as number
      show.value = false
      await settle()
      expect(cancels).toHaveBeenCalledWith(frame)
      frames.mockRestore()
      cancels.mockRestore()
      await pause()
      window.removeEventListener('error', onError)
      expect(errors).toEqual([])
    })
  })

  describe('empty', () => {
    const empty = () => root().querySelector<HTMLElement>('[data-slot="file-upload-panel-empty"]')!

    it('says No files yet at the start of the panel, renamed by emptyLabel', async () => {
      renderPanel({ files: [] })
      await settle()
      expect(root().querySelector('[role="list"], ul')).toBeNull()
      expect(text(empty())).toBe('No files yet')
      // The panel's start: the drop zone's edge, with Choose files centred inside it.
      const zone = root().querySelector('[data-slot="file-upload"]')!
      expect(box(empty()).left).toBeCloseTo(box(zone).left, 0)
      unmountAll()
      render(() => h(FileUploadPanel, { title: 'Receipts', emptyLabel: 'Keine Dateien' }))
      await settle()
      expect(text(empty())).toBe('Keine Dateien')
    })
  })

  describe('demo', () => {
    it('uploads a chosen file and shows it uploaded', async () => {
      await mountDemo('file-upload-panel')
      await settle()
      await userEvent.upload(input(), file('parking.pdf', 'application/pdf'))
      await expect.poll(() => rows().some((row) => text(row).includes('parking.pdf'))).toBe(true)
      const row = () => rows().find((one) => text(one).includes('parking.pdf'))!
      await expect.poll(() => text(row()), { timeout: 5000 }).toContain('Uploaded')
    })

    it('uploads a failed file again from Try again in the error state', async () => {
      await mountDemo('file-upload-panel', { state: 'error' })
      await settle()
      const name = rows().find((row) => text(row).includes('Upload failed'))!
      const label = name.querySelector('[data-slot="file-upload-item-name"]')!.textContent!.trim()
      await userEvent.click(button(`Try again ${label}`))
      const row = () => rows().find((one) => text(one).includes(label))!
      await expect.poll(() => text(row()), { timeout: 5000 }).toContain('Uploaded')
    })

    it('shows an alert for a file of the wrong type and does not add it', async () => {
      await mountDemo('file-upload-panel')
      await settle()
      const before = rows().length
      await userEvent.upload(input(), file('notes.zip', 'application/zip'))
      await expect
        .poll(() => page.getByRole('alert').query()?.textContent ?? '')
        .toContain('notes.zip')
      expect(rows()).toHaveLength(before)
    })
  })

  describe('responsive', () => {
    it('never scrolls sideways at 375 px in any demo state', async () => {
      await page.viewport(375, 800)
      for (const state of ['default', 'empty', 'loading', 'error', 'long']) {
        await mountDemo('file-upload-panel', { state })
        await settle()
        expect(root()).toBeTruthy()
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
        unmountAll()
      }
    })

    it('makes every button at least control-md tall at 375 px in every demo state', async () => {
      await page.viewport(375, 800)
      const min = length('var(--spacing-control-md)')
      for (const state of ['default', 'empty', 'loading', 'error', 'long']) {
        await mountDemo('file-upload-panel', { state })
        await settle()
        for (const one of root().querySelectorAll('button'))
          expect(box(one).height).toBeGreaterThanOrEqual(min - 0.5)
        unmountAll()
      }
    })
  })

  describe('axe', () => {
    const states = ['default', 'empty', 'loading', 'error', 'long'] as const

    it.each(['light', 'dark'] as const)(
      'reports no violations in each %s demo state',
      async (mode) => {
        for (const state of states) {
          await mountDemo('file-upload-panel', { mode, state })
          await settle()
          await expectNoAxeViolations()
          unmountAll()
        }
      },
    )

    it('reports no violations in each demo state at 375 px', async () => {
      await page.viewport(375, 800)
      for (const state of states) {
        await mountDemo('file-upload-panel', { state })
        await settle()
        await expectNoAxeViolations()
        unmountAll()
      }
    })
  })
})
