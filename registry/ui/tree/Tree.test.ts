import { ConfigProvider } from 'reka-ui'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, ref, toRaw, type Component, type VNode } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  tab,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { fluent } from '../../lib/icon'
import { Tree, TreeItem } from '.'

afterEach(() => {
  unmountAll()
  document.documentElement.removeAttribute('dir')
})

interface File {
  id: string
  name: string
  children?: File[]
}

const files: File[] = [
  {
    id: 'src',
    name: 'src',
    children: [
      { id: 'components', name: 'components', children: [{ id: 'button', name: 'Button.vue' }] },
      { id: 'main', name: 'main.ts' },
    ],
  },
  { id: 'docs', name: 'docs', children: [{ id: 'guide', name: 'guide.md' }] },
  { id: 'readme', name: 'README.md' },
]

// The parts are generic components; render functions here pass plain props.
const AnyTree = Tree as unknown as Component
const AnyTreeItem = TreeItem as unknown as Component

interface Options {
  items?: File[]
  multiple?: boolean
  disabled?: boolean
  dir?: string
  modelValue?: unknown
  expanded?: string[]
  disabledIds?: string[]
  treeClass?: string
  itemClass?: string
  leading?: boolean
  onSelect?: (event: Event) => void
  onToggle?: (event: Event) => void
}

function setup(options: Options = {}) {
  const model = ref<unknown>(options.modelValue ?? (options.multiple ? [] : undefined))
  const expanded = ref<string[]>(options.expanded ?? [])
  const view = (): VNode =>
    h(
      AnyTree,
      {
        items: options.items ?? files,
        multiple: options.multiple,
        disabled: options.disabled,
        dir: options.dir,
        class: options.treeClass,
        'aria-label': 'Files',
        modelValue: model.value,
        'onUpdate:modelValue': (value: unknown) => (model.value = value),
        expanded: expanded.value,
        'onUpdate:expanded': (value: string[]) => (expanded.value = value),
      },
      {
        default: ({
          flattenItems,
        }: {
          flattenItems: { _id: string; value: File; bind: object }[]
        }) =>
          flattenItems.map((item) =>
            h(
              AnyTreeItem,
              {
                key: item._id,
                ...item.bind,
                disabled: options.disabledIds?.includes(item.value.id),
                class: options.itemClass,
                onSelect: options.onSelect,
                onToggle: options.onToggle,
              },
              {
                default: () => item.value.name,
                ...(options.leading ? { leading: () => h('svg', { class: 'leading-icon' }) } : {}),
              },
            ),
          ),
      },
    )
  return { model, expanded, view }
}

function mount(options: Options = {}) {
  const state = setup(options)
  render(state.view)
  return state
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 50))
const tree = () => document.querySelector<HTMLElement>('[role="tree"]')!
const rows = () => [...document.querySelectorAll<HTMLElement>('[role="treeitem"]')]
const names = () => rows().map((row) => row.textContent?.trim())
const item = (name: string) => rows().find((row) => row.textContent?.trim() === name)!
const part = (row: HTMLElement, slot: string) =>
  row.querySelector<HTMLElement>(`[data-slot="tree-item-${slot}"]`)
const draws = (element: Element | null, name: keyof typeof fluent) =>
  element?.querySelector('svg path')?.getAttribute('d') ===
  /d="([^"]+)"/.exec(fluent[name].body)![1]
const ids = (value: unknown) => (value as File[]).map((file) => file.id)
const color = (value: string) => {
  const probe = document.createElement('div')
  probe.style.color = value
  document.body.append(probe)
  const computed = getComputedStyle(probe).color
  probe.remove()
  return computed
}
const press = async (key: string) => {
  await userEvent.keyboard(key)
  await settle()
}

describe('Tree', () => {
  describe('single', () => {
    it('chooses an item on click, marks it with a check and clears it on a second click', async () => {
      const { model } = mount()
      await userEvent.click(item('README.md'))
      expect((model.value as File).id).toBe('readme')
      expect(item('README.md').getAttribute('aria-selected')).toBe('true')
      expect(draws(part(item('README.md'), 'check'), 'check')).toBe(true)
      expect(item('docs').getAttribute('aria-selected')).toBe('false')
      expect(part(item('docs'), 'check')).toBeNull()

      await userEvent.click(item('README.md'))
      expect(model.value).toBeUndefined()
      expect(item('README.md').getAttribute('aria-selected')).toBe('false')
      expect(part(item('README.md'), 'check')).toBeNull()
    })

    it('chooses the focused item with Enter and Space, without opening a branch', async () => {
      const { model } = mount()
      item('README.md').focus()
      await press('{Enter}')
      expect((model.value as File).id).toBe('readme')
      item('src').focus()
      await press(' ')
      expect((model.value as File).id).toBe('src')
      expect(item('src').getAttribute('aria-expanded')).toBe('false')
    })

    it('holds the item itself in v-model, not a copy', async () => {
      const { model } = mount()
      await userEvent.click(item('README.md'))
      expect(toRaw(model.value)).toBe(files[2])
      await userEvent.click(item('src'))
      expect(toRaw(model.value)).toBe(files[0])
      await userEvent.click(item('main.ts'))
      expect(toRaw(model.value)).toBe(files[0]!.children![1])
    })

    it('keeps the choice when select is prevented', async () => {
      const { model } = mount({ onSelect: (event) => event.preventDefault() })
      await userEvent.click(item('README.md'))
      expect(model.value).toBeUndefined()
      expect(item('README.md').getAttribute('aria-selected')).toBe('false')
    })
  })

  describe('multiple', () => {
    it('adds and removes items by click and Space, each with a checked mark', async () => {
      const { model } = mount({ multiple: true })
      expect(tree().getAttribute('aria-multiselectable')).toBe('true')
      await userEvent.click(item('README.md'))
      await userEvent.click(item('docs'))
      expect(ids(model.value)).toEqual(['readme', 'docs'])
      expect(draws(part(item('README.md'), 'mark'), 'check-sm')).toBe(true)
      expect(draws(part(item('docs'), 'mark'), 'check-sm')).toBe(true)
      expect(part(item('src'), 'mark')?.querySelector('svg')).toBeNull()

      item('README.md').focus()
      await press(' ')
      expect(ids(model.value)).toEqual(['docs'])
      expect(item('README.md').getAttribute('aria-selected')).toBe('false')
    })

    it('shows no checkbox mark and no aria-multiselectable in a single tree', () => {
      mount()
      expect(tree().hasAttribute('aria-multiselectable')).toBe(false)
      expect(part(item('src'), 'mark')).toBeNull()
    })
  })

  describe('branches', () => {
    it('shows the top level first and opens a branch on click, with each level announced', async () => {
      const { expanded } = mount()
      expect(names()).toEqual(['src', 'docs', 'README.md'])
      expect(item('src').getAttribute('aria-expanded')).toBe('false')
      expect(item('README.md').hasAttribute('aria-expanded')).toBe(false)

      await userEvent.click(item('src'))
      expect(expanded.value).toEqual(['src'])
      expect(names()).toEqual(['src', 'components', 'main.ts', 'docs', 'README.md'])
      expect(item('src').getAttribute('aria-expanded')).toBe('true')
      const main = item('main.ts')
      expect(main.getAttribute('aria-level')).toBe('2')
      expect(main.getAttribute('aria-setsize')).toBe('2')
      expect(main.getAttribute('aria-posinset')).toBe('2')
      expect(item('README.md').getAttribute('aria-level')).toBe('1')
      expect(item('README.md').getAttribute('aria-posinset')).toBe('3')
    })

    it('points a closed branch to the inline end, an open one down, and gives a leaf no chevron', async () => {
      mount()
      expect(draws(part(item('src'), 'chevron'), 'chevron-right')).toBe(true)
      await userEvent.click(item('src'))
      expect(draws(part(item('src'), 'chevron'), 'chevron-down')).toBe(true)
      expect(part(item('README.md'), 'chevron')).not.toBeNull()
      expect(part(item('README.md'), 'chevron')!.querySelector('svg')).toBeNull()
    })

    it('opens and closes branches from v-model:expanded', async () => {
      const { expanded } = mount({ expanded: ['docs'] })
      expect(names()).toContain('guide.md')
      expanded.value = []
      await nextTick()
      expect(names()).not.toContain('guide.md')
    })

    it('fires toggle for a branch only, not for a leaf', async () => {
      const toggled: unknown[] = []
      mount({ onToggle: (event) => toggled.push((event as CustomEvent).detail.value) })
      await userEvent.click(item('README.md'))
      expect(toggled).toEqual([])
      await userEvent.click(item('src'))
      expect(toggled).toEqual([files[0]])
      item('README.md').focus()
      await press('{ArrowRight}')
      expect(toggled).toEqual([files[0]])
      item('docs').focus()
      await press('{ArrowRight}')
      expect(toggled).toEqual([files[0], files[1]])
    })

    it('keeps a branch closed when toggle is prevented', async () => {
      const { expanded } = mount({ onToggle: (event) => event.preventDefault() })
      await userEvent.click(item('src'))
      expect(expanded.value).toEqual([])
      expect(names()).toEqual(['src', 'docs', 'README.md'])
    })
  })

  describe('keyboard', () => {
    it('enters with Tab at the first item and leaves in one stop', async () => {
      const { view } = setup()
      render(() => h('div', [view(), h('button', { type: 'button' }, 'After')]))
      await tab()
      expect(document.activeElement).toBe(item('src'))
      await tab()
      expect(document.activeElement?.textContent).toBe('After')
    })

    it('moves with the arrows, Home and End, skipping a disabled item', async () => {
      mount({ disabledIds: ['docs'] })
      item('src').focus()
      await press('{ArrowDown}')
      expect(document.activeElement).toBe(item('README.md'))
      await press('{ArrowUp}')
      expect(document.activeElement).toBe(item('src'))
      await press('{End}')
      expect(document.activeElement).toBe(item('README.md'))
      await press('{Home}')
      expect(document.activeElement).toBe(item('src'))
    })

    it('opens and enters a branch with ArrowRight, and leaves and closes it with ArrowLeft', async () => {
      const { expanded } = mount()
      item('src').focus()
      await press('{ArrowRight}')
      expect(expanded.value).toEqual(['src'])
      expect(document.activeElement).toBe(item('src'))
      await press('{ArrowRight}')
      expect(document.activeElement).toBe(item('components'))
      await press('{ArrowLeft}')
      expect(document.activeElement).toBe(item('src'))
      await press('{ArrowLeft}')
      expect(expanded.value).toEqual([])
    })

    it('moves to the next item starting with a typed letter', async () => {
      mount()
      item('src').focus()
      await press('r')
      expect(document.activeElement).toBe(item('README.md'))
    })
  })

  describe('disabled', () => {
    it('neither chooses nor opens a disabled item', async () => {
      const { model, expanded } = mount({ disabledIds: ['docs'] })
      expect(item('docs').getAttribute('aria-disabled')).toBe('true')
      expect(item('src').hasAttribute('aria-disabled')).toBe(false)
      await userEvent.click(item('docs'), { force: true })
      expect(model.value).toBeUndefined()
      expect(expanded.value).toEqual([])
    })

    it('shows a chosen item in a disabled tree as disabled, keeping its check', () => {
      mount({ disabled: true, modelValue: files[2] })
      const row = item('README.md')
      expect(getComputedStyle(row).color).toBe(color('var(--h-disabled-foreground)'))
      const unfilled = document.body.appendChild(document.createElement('div'))
      const none = getComputedStyle(unfilled).backgroundColor
      unfilled.remove()
      expect(getComputedStyle(row).backgroundColor).toBe(none)
      expect(draws(part(row, 'check'), 'check')).toBe(true)
    })

    it('dims the checkbox mark of a disabled item, chosen or not', () => {
      mount({ multiple: true, disabledIds: ['readme', 'docs'], modelValue: [files[2]] })
      for (const name of ['README.md', 'docs']) {
        expect(getComputedStyle(part(item(name), 'mark')!).opacity).toBe('0.5')
      }
      expect(getComputedStyle(part(item('src'), 'mark')!).opacity).toBe('1')
      const chosen = item('README.md')
      expect(getComputedStyle(chosen).color).toBe(color('var(--h-disabled-foreground)'))
      expect(draws(part(chosen, 'mark'), 'check-sm')).toBe(true)
    })

    it('chooses and opens nothing in a disabled tree', async () => {
      const { model, expanded } = mount({ disabled: true })
      await userEvent.click(item('src'), { force: true })
      await userEvent.click(item('README.md'), { force: true })
      expect(model.value).toBeUndefined()
      expect(expanded.value).toEqual([])
      expect(item('README.md').getAttribute('aria-disabled')).toBe('true')
    })
  })

  describe('parts', () => {
    it('merges class last on the tree and each item', () => {
      mount({ treeClass: 'part-tree', itemClass: 'rounded-none part-item' })
      expect(tree().className.endsWith('part-tree')).toBe(true)
      const row = item('src')
      expect(row.className.endsWith('rounded-none part-item')).toBe(true)
      expect(row.className).not.toContain('rounded-sm')
    })

    it('hides the leading slot from screen readers', () => {
      mount({ leading: true })
      const leading = part(item('src'), 'leading')!
      expect(leading.getAttribute('aria-hidden')).toBe('true')
      expect(leading.querySelector('.leading-icon')).not.toBeNull()
      expect(part(item('src'), 'chevron')!.getAttribute('aria-hidden')).toBe('true')
    })

    it('indents each level one gap-lg more', () => {
      mount({ expanded: ['src', 'components'] })
      const probe = document.createElement('div')
      probe.style.width = 'var(--h-gap-lg)'
      document.body.append(probe)
      const gap = probe.getBoundingClientRect().width
      const indent = (name: string) => parseFloat(getComputedStyle(item(name)).paddingInlineStart)
      expect(gap).toBeGreaterThan(0)
      expect(indent('components') - indent('src')).toBeCloseTo(gap, 1)
      expect(indent('Button.vue') - indent('components')).toBeCloseTo(gap, 1)
    })

    it('wraps a long unbroken name inside the tree at 375 px', async () => {
      await page.viewport(375, 800)
      mount({ items: [{ id: 'long', name: 'x'.repeat(200) }] })
      await settle()
      expect(tree().scrollWidth).toBeLessThanOrEqual(tree().clientWidth)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(375)
    })
  })

  describe('direction', () => {
    it.each(['page', 'provider without dir'] as const)(
      'runs right to left on an RTL page (%s)',
      async (wrap) => {
        const { view, expanded } = setup()
        render(() =>
          h('div', { dir: 'rtl' }, [wrap === 'page' ? view() : h(ConfigProvider, null, view)]),
        )
        await settle()
        expect(tree().getAttribute('dir')).toBeNull()
        expect(draws(part(item('src'), 'chevron'), 'chevron-left')).toBe(true)
        item('src').focus()
        await press('{ArrowLeft}')
        expect(expanded.value).toEqual(['src'])
      },
    )

    it('follows the page when it flips to right to left with no interaction', async () => {
      const { expanded } = mount()
      await nextTick()
      document.documentElement.setAttribute('dir', 'rtl')
      await new Promise((resolve) => requestAnimationFrame(resolve))
      await nextTick()
      item('src').focus()
      await press('{ArrowLeft}')
      expect(expanded.value).toEqual(['src'])
      expect(draws(part(item('components'), 'chevron'), 'chevron-left')).toBe(true)
    })

    it('keeps a dir set on the tree', async () => {
      const { expanded } = mount({ dir: 'rtl' })
      await settle()
      expect(tree().getAttribute('dir')).toBe('rtl')
      item('src').focus()
      await press('{ArrowLeft}')
      expect(expanded.value).toEqual(['src'])
    })
  })

  describe('axe', () => {
    it.each(['light', 'dark'] as const)('reports no violations in the %s demo', async (mode) => {
      await mountDemo('tree', { mode })
      await expectNoAxeViolations()
    })

    it('reports no violations in the demo at 375 px', async () => {
      await page.viewport(375, 800)
      await mountDemo('tree')
      await expectNoAxeViolations()
    })

    it.each(['light', 'dark'] as const)(
      'reports no violations in a multiple tree with open branches, chosen items and a disabled item (%s)',
      async (mode) => {
        document.documentElement.classList.toggle('dark', mode === 'dark')
        mount({
          multiple: true,
          expanded: ['src', 'components', 'docs'],
          modelValue: [files[2], files[0]!.children![1]],
          disabledIds: ['guide'],
          leading: true,
        })
        await settle()
        await expectNoAxeViolations()
      },
    )

    it('reports no violations in a single tree with a chosen branch', async () => {
      mount({ expanded: ['src'], modelValue: files[0] })
      await settle()
      await expectNoAxeViolations()
    })
  })
})
