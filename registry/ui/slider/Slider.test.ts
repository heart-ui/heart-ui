import { ConfigProvider } from 'reka-ui'
import { page, userEvent } from 'vitest/browser'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  tab,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import { Slider } from '.'

afterEach(unmountAll)

type Value = number | [number, number]

/** A slider bound to a ref, recording every update and commit. */
function bound(initial: Value | undefined, props: Record<string, unknown> = {}) {
  const value = ref<Value | undefined>(initial)
  const updates: Value[] = []
  const onCommit = vi.fn()
  const root = render(() =>
    h('div', { class: 'w-80 p-4' }, [
      h(Slider, {
        modelValue: value.value,
        'onUpdate:modelValue': (next: Value | undefined) => {
          updates.push(next!)
          value.value = next
        },
        onCommit,
        ...props,
      }),
    ]),
  )
  return { root, value, updates, onCommit }
}

const thumbs = (root: Element) => [...root.querySelectorAll<HTMLElement>('[role="slider"]')]
const sliderRoot = (root: Element) => root.querySelector<HTMLElement>('[data-slot="slider"]')!
const track = (root: Element) => root.querySelector<HTMLElement>('[data-slot="slider-track"]')!
const fill = (root: Element) => root.querySelector<HTMLElement>('[data-slot="slider-range"]')!

describe('Slider', () => {
  describe('single value', () => {
    it('is one named thumb with its value, range and orientation', async () => {
      const { root } = bound(40, { 'aria-label': 'Volume' })
      await nextTick()
      const [thumb, extra] = thumbs(root)
      expect(extra).toBeUndefined()
      expect(thumb!.getAttribute('aria-valuenow')).toBe('40')
      expect(thumb!.getAttribute('aria-valuemin')).toBe('0')
      expect(thumb!.getAttribute('aria-valuemax')).toBe('100')
      expect(thumb!.getAttribute('aria-orientation')).toBe('horizontal')
      expect(thumb!.getAttribute('aria-label')).toBe('Volume')
    })

    it('starts at min without a value', async () => {
      const { root } = bound(undefined, { min: 10, 'aria-label': 'Volume' })
      await nextTick()
      expect(thumbs(root)[0]!.getAttribute('aria-valuenow')).toBe('10')
    })

    it('steps with the arrow, page, Home and End keys, emitting a number and a commit', async () => {
      const { root, value, updates, onCommit } = bound(40, { 'aria-label': 'Volume' })
      await tab()
      expect(document.activeElement).toBe(thumbs(root)[0])
      await userEvent.keyboard('{ArrowRight}')
      expect(value.value).toBe(41)
      await userEvent.keyboard('{ArrowDown}')
      expect(value.value).toBe(40)
      await userEvent.keyboard('{PageUp}')
      expect(value.value).toBe(50)
      await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}')
      expect(value.value).toBe(40)
      await userEvent.keyboard('{End}')
      expect(value.value).toBe(100)
      await userEvent.keyboard('{Home}')
      expect(value.value).toBe(0)
      expect(updates.every((update) => typeof update === 'number')).toBe(true)
      expect(onCommit).toHaveBeenCalledTimes(6)
      expect(onCommit).toHaveBeenLastCalledWith(0)
      expect(thumbs(root)[0]!.getAttribute('aria-valuenow')).toBe('0')
    })

    it('fills the track from the start up to the thumb, in the primary colour', async () => {
      const { root } = bound(25, { 'aria-label': 'Volume' })
      await nextTick()
      const box = track(root).getBoundingClientRect()
      const filled = fill(root).getBoundingClientRect()
      expect(filled.left).toBe(box.left)
      expect(filled.width / box.width).toBeCloseTo(0.25, 2)
      const probe = document.createElement('span')
      probe.className = 'bg-primary'
      document.body.append(probe)
      expect(getComputedStyle(fill(root)).backgroundColor).toBe(
        getComputedStyle(probe).backgroundColor,
      )
      probe.remove()
    })

    it('passes the new value to a commit handler that reads its v-model', async () => {
      const volume = ref(40)
      const seen: number[] = []
      render(() =>
        h(Slider, {
          modelValue: volume.value,
          'onUpdate:modelValue': (next: Value | undefined) => (volume.value = next as number),
          onCommit: () => seen.push(volume.value),
          'aria-label': 'Volume',
        }),
      )
      await tab()
      await userEvent.keyboard('{ArrowRight}')
      await nextTick()
      expect(seen).toEqual([41])
    })

    it('outlines the track and borders the fill, so both stay visible when colours are forced', () => {
      const { root } = bound(25, { 'aria-label': 'Volume' })
      const trackStyle = getComputedStyle(track(root))
      expect(trackStyle.outlineStyle).not.toBe('none')
      expect(parseFloat(trackStyle.outlineWidth)).toBeGreaterThan(0)
      // The track clips its overflow, which would hide an outline on the fill.
      expect(parseFloat(getComputedStyle(fill(root)).borderTopWidth)).toBeGreaterThan(0)
    })

    it('is a control-md tall press area below 768 px', () => {
      const { root } = bound(25, { 'aria-label': 'Volume' })
      const probe = document.createElement('div')
      probe.className = 'h-control-md'
      document.body.append(probe)
      expect(window.innerWidth).toBeLessThan(768)
      expect(sliderRoot(root).getBoundingClientRect().height).toBe(
        probe.getBoundingClientRect().height,
      )
      probe.remove()
    })
  })

  describe('range', () => {
    it('has two thumbs named by startLabel and endLabel, inside a group with the caller name', async () => {
      bound([20, 80], { 'aria-label': 'Price', startLabel: 'Lowest', endLabel: 'Highest' })
      await expect.element(page.getByRole('group', { name: 'Price' })).toBeVisible()
      await expect
        .element(page.getByRole('slider', { name: 'Lowest' }))
        .toHaveAttribute('aria-valuenow', '20')
      await expect
        .element(page.getByRole('slider', { name: 'Highest' }))
        .toHaveAttribute('aria-valuenow', '80')
    })

    it('names the thumbs Minimum and Maximum by default', async () => {
      bound([20, 80], { 'aria-label': 'Price' })
      await expect.element(page.getByRole('slider', { name: 'Minimum' })).toBeVisible()
      await expect.element(page.getByRole('slider', { name: 'Maximum' })).toBeVisible()
    })

    it('moves each thumb with the keys, emitting a pair, and fills between them', async () => {
      const { root, value, updates } = bound([20, 80], { 'aria-label': 'Price' })
      await tab()
      await userEvent.keyboard('{ArrowRight}')
      expect(value.value).toEqual([21, 80])
      await tab()
      await userEvent.keyboard('{ArrowLeft}')
      expect(value.value).toEqual([21, 79])
      expect(updates.every((update) => Array.isArray(update) && update.length === 2)).toBe(true)
      const box = track(root).getBoundingClientRect()
      const filled = fill(root).getBoundingClientRect()
      expect((filled.left - box.left) / box.width).toBeCloseTo(0.21, 2)
      expect(filled.width / box.width).toBeCloseTo(0.58, 2)
    })

    it('never lets the thumbs pass each other out of order', async () => {
      const { value } = bound([50, 51], { 'aria-label': 'Price' })
      await tab()
      await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}')
      const [start, end] = value.value as [number, number]
      expect(start).toBeLessThanOrEqual(end)
    })
  })

  describe('min, max and step', () => {
    it('snaps to the step, stays within min and max, and lands on max past the last step', async () => {
      const { value } = bound(20, { min: 20, max: 60, step: 15, 'aria-label': 'Tickets' })
      await tab()
      await userEvent.keyboard('{ArrowRight}')
      expect(value.value).toBe(35)
      await userEvent.keyboard('{ArrowRight}')
      expect(value.value).toBe(50)
      // 65 is past max, so the last step lands on max itself, off the step.
      await userEvent.keyboard('{ArrowRight}{ArrowRight}')
      expect(value.value).toBe(60)
      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}')
      expect(value.value).toBe(20)
    })

    it('sets the nearest step where the track is pressed, and commits on release', async () => {
      const { root, value, onCommit } = bound(0, { step: 10, 'aria-label': 'Volume' })
      const box = track(root).getBoundingClientRect()
      await userEvent.click(track(root), { position: { x: box.width * 0.7, y: box.height / 2 } })
      expect(value.value).toBeGreaterThanOrEqual(60)
      expect(value.value).toBeLessThanOrEqual(80)
      expect((value.value as number) % 10).toBe(0)
      expect(onCommit).toHaveBeenCalledWith(value.value)
    })

    it('ends on the last step at or below max with End, and reaches max by stepping past it', async () => {
      const { value } = bound(0, { max: 10, step: 3, 'aria-label': 'Seats' })
      await tab()
      await userEvent.keyboard('{End}')
      expect(value.value).toBe(9)
      await userEvent.keyboard('{ArrowRight}')
      expect(value.value).toBe(10)
    })
  })

  describe('orientation', () => {
    it('stands vertical, h-40 tall by default, stepping up with ArrowUp and filling from the bottom', async () => {
      const { root, value } = bound(25, { orientation: 'vertical', 'aria-label': 'Volume' })
      expect(thumbs(root)[0]!.getAttribute('aria-orientation')).toBe('vertical')
      const probe = document.createElement('div')
      probe.className = 'h-40'
      document.body.append(probe)
      expect(sliderRoot(root).getBoundingClientRect().height).toBe(
        probe.getBoundingClientRect().height,
      )
      probe.remove()
      const box = track(root).getBoundingClientRect()
      const filled = fill(root).getBoundingClientRect()
      expect(filled.bottom).toBe(box.bottom)
      expect(filled.height / box.height).toBeCloseTo(0.25, 2)
      await tab()
      await userEvent.keyboard('{ArrowUp}')
      expect(value.value).toBe(26)
    })
  })

  describe('disabled', () => {
    it('leaves the tab order and ignores presses', async () => {
      const root = render(() =>
        h('div', { class: 'w-80 p-4' }, [
          h(Slider, { modelValue: 40, disabled: true, 'aria-label': 'Volume' }),
          h('button', 'After'),
        ]),
      )
      const [thumb] = thumbs(root)
      expect(thumb!.hasAttribute('tabindex')).toBe(false)
      expect(sliderRoot(root).getAttribute('aria-disabled')).toBe('true')
      await tab()
      expect(document.activeElement?.textContent).toBe('After')
      const box = track(root).getBoundingClientRect()
      await userEvent.click(track(root), {
        position: { x: box.width * 0.9, y: box.height / 2 },
        force: true,
      })
      expect(thumb!.getAttribute('aria-valuenow')).toBe('40')
    })

    it('reports each thumb as disabled', async () => {
      bound([20, 80], { disabled: true, 'aria-label': 'Price' })
      await expect.element(page.getByRole('slider', { name: 'Minimum' })).toBeDisabled()
      await expect.element(page.getByRole('slider', { name: 'Maximum' })).toBeDisabled()
    })
  })

  describe('names and attributes', () => {
    it('puts a single slider name on its thumb and other attributes on the root, class last', () => {
      const { root } = bound(40, {
        'aria-label': 'Volume',
        'aria-describedby': 'volume-help',
        id: 'volume',
        'data-test': 'x',
        class: 'w-40',
      })
      const [thumb] = thumbs(root)
      expect(thumb!.getAttribute('aria-label')).toBe('Volume')
      expect(thumb!.getAttribute('aria-describedby')).toBe('volume-help')
      const element = sliderRoot(root)
      expect(element.hasAttribute('aria-label')).toBe(false)
      expect(element.getAttribute('role')).toBeNull()
      expect(element.id).toBe('volume')
      expect(element.dataset.test).toBe('x')
      expect(element.className).toMatch(/(^| )w-40$/)
    })

    it('names a single thumb by aria-labelledby', async () => {
      render(() =>
        h('div', [
          h('span', { id: 'volume-label' }, 'Volume'),
          h(Slider, { modelValue: 40, 'aria-labelledby': 'volume-label' }),
        ]),
      )
      await expect.element(page.getByRole('slider', { name: 'Volume' })).toBeVisible()
    })

    it('names a single thumb from camelCase ariaLabel and ariaLabelledby too', async () => {
      render(() =>
        h('div', [
          h('span', { id: 'bass-label' }, 'Bass'),
          h(Slider, { modelValue: 40, ariaLabel: 'Volume' }),
          h(Slider, { modelValue: 40, ariaLabelledby: 'bass-label' }),
        ]),
      )
      await expect.element(page.getByRole('slider', { name: 'Volume' })).toBeVisible()
      await expect.element(page.getByRole('slider', { name: 'Bass' })).toBeVisible()
      expect(document.querySelector('[data-slot="slider"][aria-label]')).toBeNull()
    })
  })

  describe('form', () => {
    it('submits a single value, and both values of a range, under its name', async () => {
      const form = document.createElement('form')
      document.body.append(form)
      render(() =>
        h('div', [
          h(Slider, { modelValue: 40, name: 'volume', 'aria-label': 'Volume' }),
          h(Slider, { modelValue: [20, 80], name: 'price', 'aria-label': 'Price' }),
        ]),
      )
      const host = document.body.lastElementChild!
      form.append(host)
      const data = new FormData(form)
      expect(data.getAll('volume')).toEqual(['40'])
      expect(data.getAll('price')).toEqual(['20', '80'])
      form.remove()
    })

    it('fires input and change on its form when a person changes it, not when the page does', async () => {
      const onInput = vi.fn()
      const onChange = vi.fn()
      const value = ref(40)
      render(() =>
        h('form', { onInput, onChange }, [
          h(Slider, {
            modelValue: value.value,
            'onUpdate:modelValue': (next: Value | undefined) => (value.value = next as number),
            name: 'volume',
            'aria-label': 'Volume',
          }),
        ]),
      )
      value.value = 45
      await nextTick()
      expect(onInput).not.toHaveBeenCalled()
      await tab()
      await userEvent.keyboard('{ArrowRight}')
      await nextTick()
      expect(onInput).toHaveBeenCalledTimes(1)
      expect(onChange).toHaveBeenCalledTimes(1)
      const data = new FormData(document.querySelector('form')!)
      expect(data.get('volume')).toBe('46')
    })

    it('fires change once when a drag ends, and input along the way', async () => {
      const onInput = vi.fn()
      const onChange = vi.fn()
      const value = ref(10)
      const root = render(() =>
        h('form', { onInput, onChange, class: 'w-80 p-4' }, [
          h(Slider, {
            modelValue: value.value,
            'onUpdate:modelValue': (next: Value | undefined) => (value.value = next as number),
            name: 'volume',
            'aria-label': 'Volume',
          }),
        ]),
      )
      await nextTick()
      const box = track(root).getBoundingClientRect()
      // Chrome grants pointer capture only to a real pointer, so a scripted drag stubs the capture
      // calls at the browser boundary; Reka's own handlers run as they would for a mouse.
      let captured = false
      const spies = [
        vi
          .spyOn(Element.prototype, 'setPointerCapture')
          .mockImplementation(() => (captured = true)),
        vi
          .spyOn(Element.prototype, 'releasePointerCapture')
          .mockImplementation(() => (captured = false)),
        vi.spyOn(Element.prototype, 'hasPointerCapture').mockImplementation(() => captured),
      ]
      const at = (type: string, share: number) =>
        track(root).dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            pointerId: 1,
            pointerType: 'mouse',
            button: 0,
            buttons: type === 'pointerup' ? 0 : 1,
            clientX: box.left + box.width * share,
            clientY: box.top + box.height / 2,
          }),
        )
      at('pointerdown', 0.2)
      for (const share of [0.4, 0.6, 0.8]) {
        at('pointermove', share)
        await nextTick()
      }
      at('pointerup', 0.8)
      for (const spy of spies) spy.mockRestore()
      await nextTick()
      await nextTick()
      // Reka moves the thumb by the pointer's travel after the press, from 20 at the press.
      expect(value.value).toBeGreaterThan(30)
      expect(onInput.mock.calls.length).toBeGreaterThan(1)
      expect(onInput).toHaveBeenCalled()
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(new FormData(root.querySelector('form')!).get('volume')).toBe(String(value.value))
    })

    it('fires nothing, commit included, when the parent keeps the value', async () => {
      const onInput = vi.fn()
      const onChange = vi.fn()
      const onCommit = vi.fn()
      render(() =>
        h('form', { onInput, onChange }, [
          h(Slider, {
            modelValue: 50,
            'onUpdate:modelValue': () => {},
            onCommit,
            name: 'speed',
            'aria-label': 'Speed',
          }),
        ]),
      )
      await tab()
      await userEvent.keyboard('{ArrowRight}')
      await nextTick()
      expect(onInput).not.toHaveBeenCalled()
      expect(onChange).not.toHaveBeenCalled()
      expect(onCommit).not.toHaveBeenCalled()
    })

    it("fires input from the moved thumb's own field in a range", async () => {
      const targets: string[] = []
      const value = ref<Value>([20, 80])
      render(() =>
        h(
          'form',
          { onInput: (event: Event) => targets.push((event.target as HTMLInputElement).value) },
          [
            h(Slider, {
              modelValue: value.value,
              'onUpdate:modelValue': (next: Value | undefined) => (value.value = next!),
              name: 'price',
              'aria-label': 'Price',
            }),
          ],
        ),
      )
      await tab()
      await tab()
      await userEvent.keyboard('{ArrowRight}')
      await nextTick()
      expect(targets).toEqual(['81'])
    })
  })

  describe('direction', () => {
    it.each(['page', 'provider without dir'] as const)(
      'follows a right-to-left page: no dir of its own, fills from the right, ArrowLeft steps up (%s)',
      async (setup) => {
        const value = ref<Value>(25)
        const slider = () =>
          h(Slider, {
            modelValue: value.value,
            'onUpdate:modelValue': (next: Value | undefined) => (value.value = next!),
            'aria-label': 'Volume',
          })
        const root = render(() =>
          h('div', { dir: 'rtl', class: 'w-80 p-4' }, [
            setup === 'page' ? slider() : h(ConfigProvider, null, () => slider()),
          ]),
        )
        await nextTick()
        expect(sliderRoot(root).getAttribute('dir'), setup).toBeNull()
        expect(getComputedStyle(sliderRoot(root)).direction, setup).toBe('rtl')
        await expect
          .poll(() => fill(root).getBoundingClientRect().right)
          .toBe(track(root).getBoundingClientRect().right)
        await tab()
        await userEvent.keyboard('{ArrowLeft}')
        expect(value.value, setup).toBe(26)
      },
    )
  })

  describe('direction flip', () => {
    it('steps the right way after the page direction flips', async () => {
      const dir = ref<'ltr' | 'rtl'>('ltr')
      const value = ref<Value>(25)
      render(() =>
        h('div', { dir: dir.value, class: 'w-80 p-4' }, [
          h(Slider, {
            modelValue: value.value,
            'onUpdate:modelValue': (next: Value | undefined) => (value.value = next!),
            'aria-label': 'Volume',
          }),
        ]),
      )
      dir.value = 'rtl'
      await nextTick()
      await tab()
      await userEvent.keyboard('{ArrowLeft}')
      expect(value.value).toBe(26)
    })

    it('keeps stepping the right way when the page flips while a thumb has focus', async () => {
      const dir = ref<'ltr' | 'rtl'>('ltr')
      const value = ref<Value>(25)
      render(() =>
        h('div', { dir: dir.value, class: 'w-80 p-4' }, [
          h(Slider, {
            modelValue: value.value,
            'onUpdate:modelValue': (next: Value | undefined) => (value.value = next!),
            'aria-label': 'Volume',
          }),
        ]),
      )
      await tab()
      dir.value = 'rtl'
      await nextTick()
      await userEvent.keyboard('{ArrowLeft}')
      expect(value.value).toBe(26)
    })

    it('redraws the fill from the right when the page flips, with no interaction', async () => {
      const dir = ref<'ltr' | 'rtl'>('ltr')
      const root = render(() =>
        h('div', { dir: dir.value, class: 'w-80 p-4' }, [
          h(Slider, { modelValue: 25, 'aria-label': 'Volume' }),
          h('p', { class: 'away' }, 'Elsewhere'),
        ]),
      )
      // A pointer resting on the slider would re-read the direction on its own.
      await userEvent.hover(root.querySelector('.away')!)
      await nextTick()
      dir.value = 'rtl'
      await expect
        .poll(() => fill(root).getBoundingClientRect().right)
        .toBe(track(root).getBoundingClientRect().right)
    })

    it('follows a dir the caller sets on the slider itself', async () => {
      const value = ref<Value>(25)
      const root = render(() =>
        h('div', { class: 'w-80 p-4' }, [
          h(Slider, {
            dir: 'rtl',
            modelValue: value.value,
            'onUpdate:modelValue': (next: Value | undefined) => (value.value = next!),
            'aria-label': 'Volume',
          }),
        ]),
      )
      expect(sliderRoot(root).getAttribute('dir')).toBe('rtl')
      await tab()
      await userEvent.keyboard('{ArrowLeft}')
      expect(value.value).toBe(26)
    })
  })

  describe('axe', () => {
    it.each(['light', 'dark'] as const)('reports no violations in the %s demo', async (mode) => {
      await mountDemo('slider', { mode })
      await expectNoAxeViolations()
    })
  })
})
