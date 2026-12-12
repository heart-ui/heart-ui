import { ConfigProvider } from 'reka-ui'
import { page, userEvent } from 'vitest/browser'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick, ref } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  tab,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { ScrollArea } from '.'

afterEach(unmountAll)

/** The colour a token utility resolves to, read from a probe element. */
function token(className: string) {
  const probe = document.createElement('span')
  probe.className = className
  document.body.append(probe)
  const value = getComputedStyle(probe).backgroundColor
  probe.remove()
  return value
}

const area = (root: Element) => root.querySelector<HTMLElement>('[data-slot="scroll-area"]')!
const viewport = (root: Element) =>
  root.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]')!
const bar = (root: Element, orientation: 'vertical' | 'horizontal') =>
  root.querySelector<HTMLElement>(
    `[data-slot="scroll-area-scrollbar"][data-orientation="${orientation}"]`,
  )
const visible = (element: HTMLElement | null) =>
  element !== null &&
  element.dataset.state === 'visible' &&
  element.getBoundingClientRect().width > 0

/** Lines of text, each its own paragraph: twenty overflow an `h-40` area. */
const lines = (count: number) =>
  Array.from({ length: count }, (_, index) => h('p', { class: 'py-1' }, `Line ${index + 1}`))
/** One row much wider than a `w-60` area. */
const wideRow = () =>
  h(
    'div',
    { class: 'flex w-max gap-gap-sm' },
    Array.from({ length: 30 }, (_, index) => h('span', `Item ${index + 1}`)),
  )

describe('ScrollArea', () => {
  describe('vertical', () => {
    it('scrolls tall content inside its set height, with a vertical bar only', async () => {
      const root = render(() => h(ScrollArea, { class: 'h-40 w-60' }, () => lines(40)))
      const box = area(root)
      const scroller = viewport(root)
      expect(box.dataset.orientation).toBe('vertical')
      expect(box.getBoundingClientRect().height).toBe(scroller.getBoundingClientRect().height)
      expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight)
      scroller.scrollTop = 80
      expect(scroller.scrollTop).toBe(80)
      await expect.poll(() => visible(bar(root, 'vertical'))).toBe(true)
      expect(bar(root, 'horizontal')).toBeNull()
      const thumb = bar(root, 'vertical')!.querySelector<HTMLElement>(
        '[data-slot="scroll-area-thumb"]',
      )!
      expect(token('bg-border-control')).not.toBe(token('bg-transparent'))
      expect(getComputedStyle(thumb).backgroundColor).toBe(token('bg-border-control'))
    })

    it('grows with short content up to a max-h cap, then scrolls', async () => {
      const count = ref(2)
      const root = render(() => h(ScrollArea, { class: 'max-h-40 w-60' }, () => lines(count.value)))
      const scroller = viewport(root)
      const short = area(root).getBoundingClientRect().height
      expect(scroller.scrollHeight).toBe(scroller.clientHeight)
      count.value = 40
      await nextTick()
      const capped = area(root).getBoundingClientRect().height
      expect(capped).toBeGreaterThan(short)
      expect(scroller.getBoundingClientRect().height).toBe(capped)
      expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight)
      await expect.poll(() => visible(bar(root, 'vertical'))).toBe(true)
    })
  })

  describe('horizontal and both', () => {
    it('scrolls wide content sideways with a horizontal bar only', async () => {
      const root = render(() =>
        h(ScrollArea, { orientation: 'horizontal', class: 'w-60' }, () => wideRow()),
      )
      const scroller = viewport(root)
      expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth)
      expect(area(root).getBoundingClientRect().width).toBe(scroller.getBoundingClientRect().width)
      await expect.poll(() => visible(bar(root, 'horizontal'))).toBe(true)
      expect(bar(root, 'vertical')).toBeNull()
    })

    it('scrolls both ways with two bars and a corner', async () => {
      const root = render(() =>
        h(ScrollArea, { orientation: 'both', class: 'h-40 w-60' }, () => [wideRow(), ...lines(40)]),
      )
      const scroller = viewport(root)
      expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth)
      expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight)
      await expect.poll(() => visible(bar(root, 'vertical'))).toBe(true)
      await expect.poll(() => visible(bar(root, 'horizontal'))).toBe(true)
      expect(root.querySelector('[data-slot="scroll-area-corner"]')).not.toBeNull()
    })

    it('clips content past the edge it does not scroll', () => {
      const root = render(() => h(ScrollArea, { class: 'h-40 w-60' }, () => wideRow()))
      const scroller = viewport(root)
      expect(getComputedStyle(scroller).overflowX).toBe('hidden')
      expect(bar(root, 'horizontal')).toBeNull()
    })
  })

  describe('tab stop', () => {
    it('is a tab stop with a focus ring while its content overflows, and none when it fits', async () => {
      const root = render(() =>
        h('div', [
          h(ScrollArea, { class: 'h-40 w-60 long' }, () => lines(40)),
          h(ScrollArea, { class: 'h-40 w-60 short' }, () => lines(2)),
        ]),
      )
      const long = viewport(root.querySelector('.long')!)
      const short = viewport(root.querySelector('.short')!)
      await expect.poll(() => long.getAttribute('tabindex')).toBe('0')
      await expect.poll(() => short.hasAttribute('tabindex')).toBe(false)
      await tab()
      expect(document.activeElement).toBe(long)
      expect(getComputedStyle(long).boxShadow).not.toBe('none')
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(() => long.scrollTop).toBeGreaterThan(0)
      const afterArrow = long.scrollTop
      await userEvent.keyboard('{PageDown}')
      await expect.poll(() => long.scrollTop).toBeGreaterThan(afterArrow)
      await userEvent.keyboard('{End}')
      await expect.poll(() => long.scrollTop).toBe(long.scrollHeight - long.clientHeight)
    })

    it('scrolls a horizontal area sideways with the arrow keys', async () => {
      const root = render(() =>
        h(ScrollArea, { orientation: 'horizontal', class: 'w-60' }, () => wideRow()),
      )
      const scroller = viewport(root)
      await expect.poll(() => scroller.getAttribute('tabindex')).toBe('0')
      await tab()
      expect(document.activeElement).toBe(scroller)
      await userEvent.keyboard('{ArrowRight}')
      await expect.poll(() => scroller.scrollLeft).toBeGreaterThan(0)
    })

    it('becomes a tab stop when content added later overflows it', async () => {
      const count = ref(2)
      const root = render(() => h(ScrollArea, { class: 'h-40 w-60' }, () => lines(count.value)))
      const scroller = viewport(root)
      await expect.poll(() => scroller.hasAttribute('tabindex')).toBe(false)
      count.value = 40
      await expect.poll(() => scroller.getAttribute('tabindex')).toBe('0')
      // Text that grows inside an existing node, which no element resize reports.
      count.value = 1
      await expect.poll(() => scroller.hasAttribute('tabindex')).toBe(false)
      scroller.querySelector('p')!.textContent = 'Line\n'.repeat(200)
      scroller.querySelector('p')!.style.whiteSpace = 'pre'
      await expect.poll(() => scroller.getAttribute('tabindex')).toBe('0')
    })

    it('counts only the direction it scrolls', async () => {
      const root = render(() => h(ScrollArea, { class: 'h-40 w-60' }, () => wideRow()))
      const scroller = viewport(root)
      await nextTick()
      await expect.poll(() => scroller.hasAttribute('tabindex')).toBe(false)
    })

    it('keeps focus on a focused viewport whose content stops overflowing, until focus leaves', async () => {
      const count = ref(40)
      const root = render(() =>
        h('div', [
          h(ScrollArea, { class: 'h-40 w-60' }, () => lines(count.value)),
          h('button', { class: 'after' }, 'After'),
        ]),
      )
      const scroller = viewport(root)
      await expect.poll(() => scroller.getAttribute('tabindex')).toBe('0')
      scroller.focus()
      count.value = 2
      await nextTick()
      await new Promise((resolve) => requestAnimationFrame(resolve))
      expect(scroller.getAttribute('tabindex')).toBe('0')
      expect(document.activeElement).toBe(scroller)
      root.querySelector<HTMLElement>('.after')!.focus()
      await expect.poll(() => scroller.hasAttribute('tabindex')).toBe(false)
    })
  })

  describe('names and attributes', () => {
    it('is a region named by a caller aria-label, and no region without a name', async () => {
      render(() =>
        h('div', [
          h(ScrollArea, { class: 'h-40 w-60', 'aria-label': 'Release notes' }, () => lines(40)),
          h(ScrollArea, { class: 'h-40 w-60 unnamed' }, () => lines(40)),
        ]),
      )
      await expect.element(page.getByRole('region', { name: 'Release notes' })).toBeVisible()
      expect(viewport(document.querySelector('.unnamed')!).getAttribute('role')).toBeNull()
    })

    it('is a region named by aria-labelledby', async () => {
      render(() =>
        h('div', [
          h('h2', { id: 'log-heading' }, 'Build log'),
          h(ScrollArea, { class: 'h-40 w-60', 'aria-labelledby': 'log-heading' }, () => lines(4)),
        ]),
      )
      await expect.element(page.getByRole('region', { name: 'Build log' })).toBeVisible()
    })

    it('passes attributes to the viewport and merges class last on the outer box', () => {
      const root = render(() =>
        h(ScrollArea, { id: 'notes', 'data-test': 'x', class: 'h-40 w-60 rounded-md' }, () =>
          lines(4),
        ),
      )
      const scroller = viewport(root)
      expect(scroller.id).toBe('notes')
      expect(scroller.dataset.test).toBe('x')
      expect(area(root).id).toBe('')
      expect(area(root).className).toMatch(/(^| )rounded-md$/)
    })
  })

  describe('direction', () => {
    it.each(['page', 'provider without dir', 'provider and page'] as const)(
      'follows a right-to-left page: content reads right to left, the vertical bar at the left edge (%s)',
      async (setup) => {
        const scrollArea = () => h(ScrollArea, { class: 'h-40 w-60' }, () => lines(40))
        const root = render(() =>
          setup === 'page'
            ? h('div', { dir: 'rtl' }, [scrollArea()])
            : setup === 'provider without dir'
              ? h('div', { dir: 'rtl' }, [h(ConfigProvider, null, () => scrollArea())])
              : h(ConfigProvider, { dir: 'rtl' }, () => h('div', { dir: 'rtl' }, [scrollArea()])),
        )
        await expect.poll(() => visible(bar(root, 'vertical'))).toBe(true)
        expect(area(root).getAttribute('dir'), setup).toBeNull()
        expect(getComputedStyle(viewport(root).querySelector('p')!).direction, setup).toBe('rtl')
        const box = area(root).getBoundingClientRect()
        const scrollbar = bar(root, 'vertical')!.getBoundingClientRect()
        expect(scrollbar.left, setup).toBe(box.left)
      },
    )

    it('scrolls a both-ways area in right-to-left text, with the corner at the left', async () => {
      const root = render(() =>
        h('div', { dir: 'rtl' }, [
          h(ScrollArea, { orientation: 'both', class: 'h-40 w-60' }, () => [
            wideRow(),
            ...lines(40),
          ]),
        ]),
      )
      const scroller = viewport(root)
      await expect.poll(() => visible(bar(root, 'horizontal'))).toBe(true)
      await expect.poll(() => visible(bar(root, 'vertical'))).toBe(true)
      const box = area(root).getBoundingClientRect()
      expect(bar(root, 'vertical')!.getBoundingClientRect().left).toBe(box.left)
      const corner = root.querySelector('[data-slot="scroll-area-corner"]')!.getBoundingClientRect()
      expect(corner.left).toBe(box.left)
      await tab()
      expect(document.activeElement).toBe(scroller)
      await userEvent.keyboard('{ArrowLeft}')
      await expect.poll(() => scroller.scrollLeft).toBeLessThan(0)
    })

    it('moves its bar when the page direction flips after mount', async () => {
      const dir = ref<'ltr' | 'rtl'>('ltr')
      const root = render(() =>
        h('div', { dir: dir.value }, [h(ScrollArea, { class: 'h-40 w-60' }, () => lines(40))]),
      )
      await expect.poll(() => visible(bar(root, 'vertical'))).toBe(true)
      const box = area(root).getBoundingClientRect()
      expect(bar(root, 'vertical')!.getBoundingClientRect().right).toBe(box.right)
      dir.value = 'rtl'
      await nextTick()
      await userEvent.hover(area(root))
      // An RTL parent also moves the area itself to its right side.
      const flipped = area(root).getBoundingClientRect()
      await expect
        .poll(() => bar(root, 'vertical')!.getBoundingClientRect().left)
        .toBe(flipped.left)
    })

    it('keeps the vertical bar at the right edge on a left-to-right page', async () => {
      const root = render(() => h(ScrollArea, { class: 'h-40 w-60' }, () => lines(40)))
      await expect.poll(() => visible(bar(root, 'vertical'))).toBe(true)
      const box = area(root).getBoundingClientRect()
      expect(bar(root, 'vertical')!.getBoundingClientRect().right).toBe(box.right)
    })
  })

  describe('axe', () => {
    it.each(['light', 'dark'] as const)('reports no violations in the %s demo', async (mode) => {
      await mountDemo('scroll-area', { mode })
      await expectNoAxeViolations()
    })
  })
})
