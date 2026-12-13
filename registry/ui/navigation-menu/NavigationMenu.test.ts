import { ConfigProvider } from 'reka-ui'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, ref, type Ref, type VNode } from 'vue'
import {
  expectNoAxeViolations,
  mountDemo,
  render,
  tab,
  unmountAll,
} from '../../../apps/playground-vite/test/harness'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '.'

afterEach(async () => {
  unmountAll()
  document.documentElement.removeAttribute('dir')
  await page.viewport(1024, 800)
})

interface Options {
  model?: Ref<string>
  disabled?: boolean
  dir?: string
  active?: boolean
  onSelect?: (event: Event) => void
  classes?: Partial<Record<'root' | 'list' | 'item' | 'trigger' | 'content' | 'link', string>>
}

function menu(options: Options = {}): VNode {
  const model = options.model
  return h(
    NavigationMenu,
    {
      'aria-label': 'Main',
      dir: options.dir,
      class: options.classes?.root,
      ...(model
        ? {
            modelValue: model.value,
            'onUpdate:modelValue': (value: string) => (model.value = value),
          }
        : {}),
    },
    () =>
      h(NavigationMenuList, { class: options.classes?.list }, () => [
        h(NavigationMenuItem, { value: 'products', class: options.classes?.item }, () => [
          h(NavigationMenuTrigger, { class: options.classes?.trigger }, () => 'Products'),
          h(NavigationMenuContent, { class: options.classes?.content }, () => [
            h(
              NavigationMenuLink,
              { href: '#analytics', onSelect: options.onSelect },
              () => 'Analytics',
            ),
            h(NavigationMenuLink, { href: '#billing' }, () => 'Billing'),
          ]),
        ]),
        h(NavigationMenuItem, { value: 'company' }, () => [
          h(NavigationMenuTrigger, { disabled: options.disabled }, () => 'Company'),
          h(NavigationMenuContent, null, () => [
            h(NavigationMenuLink, { href: '#about' }, () => 'About'),
          ]),
        ]),
        h(NavigationMenuItem, { value: 'resources' }, () => [
          h(NavigationMenuTrigger, null, () => 'Resources'),
          h(NavigationMenuContent, null, () => [
            h(NavigationMenuLink, { href: '#docs' }, () => 'Docs'),
            h(NavigationMenuLink, { href: '#guides' }, () => 'Guides'),
          ]),
        ]),
        h(NavigationMenuItem, null, () =>
          h(
            NavigationMenuLink,
            { href: '#pricing', active: options.active ?? true, class: options.classes?.link },
            () => 'Pricing',
          ),
        ),
      ]),
  )
}

const settle = (ms = 80) => new Promise((resolve) => setTimeout(resolve, ms))
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
const trigger = (name: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('button')].find(
    (button) => button.textContent?.trim() === name,
  )!
const link = (name: string) =>
  [...document.querySelectorAll<HTMLAnchorElement>('a')].find(
    (anchor) => anchor.textContent?.trim() === name,
  )
const nav = () => document.querySelector<HTMLElement>('nav')!
const panel = () =>
  document.querySelector<HTMLElement>('[data-slot="navigation-menu-content"][data-state="open"]')
const press = async (key: string) => {
  await userEvent.keyboard(key)
  await settle()
}

describe('NavigationMenu', () => {
  describe('opening', () => {
    it('opens a panel on click, emits its value, and closes it on a second click', async () => {
      const model = ref('')
      render(() => menu({ model }))
      trigger('Products').click()
      await settle()
      expect(trigger('Products').getAttribute('aria-expanded')).toBe('true')
      expect(model.value).toBe('products')
      expect(panel()?.contains(link('Analytics')!)).toBe(true)
      trigger('Products').click()
      await settle(400)
      expect(trigger('Products').getAttribute('aria-expanded')).toBe('false')
      expect(model.value).toBe('')
      expect(panel()).toBeNull()
    })

    it('opens the panel v-model names', async () => {
      const model = ref('resources')
      render(() => menu({ model }))
      await settle()
      expect(trigger('Resources').getAttribute('aria-expanded')).toBe('true')
      expect(panel()?.contains(link('Docs')!)).toBe(true)
    })

    it('keeps the open panel at the top of the viewport while switching panels', async () => {
      const model = ref('products')
      render(() => menu({ model }))
      await settle(300)
      model.value = 'resources'
      await settle(50)
      const viewport = document.querySelector('[data-slot="navigation-menu-viewport"]')!
      expect(panel()?.contains(link('Docs')!)).toBe(true)
      expect(panel()!.getBoundingClientRect().top).toBeCloseTo(
        viewport.getBoundingClientRect().top,
        0,
      )
    })

    it('fades the panel out when it closes instead of removing it at once', async () => {
      render(() => menu())
      trigger('Products').click()
      await frame()
      // Only the panel fades in: two fades at once would multiply into one slower, dimmer one.
      const opening = document.querySelector('[data-slot="navigation-menu-viewport"]')!
      expect(opening.getAnimations()).toHaveLength(0)
      await settle(300)
      trigger('Products').click()
      await frame()
      const viewport = document.querySelector('[data-slot="navigation-menu-viewport"]')
      expect(viewport?.contains(link('Analytics')!)).toBe(true)
      expect(viewport!.getAnimations().length).toBeGreaterThan(0)
    })

    it('opens on hover and closes when the pointer leaves', async () => {
      render(() => h('div', { class: 'p-4' }, [menu(), h('p', 'Away from the menu')]))
      await userEvent.hover(trigger('Products'))
      await settle(500)
      expect(trigger('Products').getAttribute('aria-expanded')).toBe('true')
      await userEvent.hover(page.getByText('Away from the menu'))
      await settle(600)
      expect(trigger('Products').getAttribute('aria-expanded')).toBe('false')
    })

    it('closes on Escape and returns focus to its trigger', async () => {
      render(() => menu())
      trigger('Products').focus()
      await press('{Enter}')
      await press('{ArrowDown}')
      expect(document.activeElement).toBe(link('Analytics'))
      await press('{Escape}')
      expect(panel()).toBeNull()
      expect(document.activeElement).toBe(trigger('Products'))
    })

    it('closes on a click outside', async () => {
      render(() => h('div', [h('button', { type: 'button' }, 'Outside'), menu()]))
      trigger('Products').click()
      await settle()
      expect(panel()).not.toBeNull()
      await userEvent.click(trigger('Outside'))
      await settle(400)
      expect(panel()).toBeNull()
    })
  })

  describe('keyboard', () => {
    it('moves between top-level items with the arrows, Home and End, skipping a disabled trigger', async () => {
      render(() => menu({ disabled: true }))
      trigger('Products').focus()
      await press('{ArrowRight}')
      expect(document.activeElement).toBe(trigger('Resources'))
      await press('{ArrowRight}')
      expect(document.activeElement).toBe(link('Pricing'))
      await press('{Home}')
      expect(document.activeElement).toBe(trigger('Products'))
      await press('{End}')
      expect(document.activeElement).toBe(link('Pricing'))
      await press('{ArrowLeft}')
      expect(document.activeElement).toBe(trigger('Resources'))
    })

    it('enters an open panel with ArrowDown and moves through its links', async () => {
      render(() => menu())
      trigger('Products').focus()
      await press('{Enter}')
      expect(trigger('Products').getAttribute('aria-expanded')).toBe('true')
      await press('{ArrowDown}')
      expect(document.activeElement).toBe(link('Analytics'))
      await press('{ArrowDown}')
      expect(document.activeElement).toBe(link('Billing'))
      await press('{ArrowUp}')
      expect(document.activeElement).toBe(link('Analytics'))
    })

    it('enters an open panel with Tab and goes on to the next item after its last link', async () => {
      render(() => menu())
      trigger('Products').focus()
      await press('{Enter}')
      await tab()
      await settle()
      expect(document.activeElement).toBe(link('Analytics'))
      await tab()
      expect(document.activeElement).toBe(link('Billing'))
      await tab()
      await settle()
      expect(document.activeElement).toBe(trigger('Company'))
    })
  })

  describe('links', () => {
    it('marks the current page with aria-current and a heavier weight, and only it', async () => {
      render(() => menu())
      trigger('Products').click()
      await settle()
      expect(link('Pricing')!.getAttribute('aria-current')).toBe('page')
      expect(link('Analytics')!.hasAttribute('aria-current')).toBe(false)
      expect(link('Pricing')!.getAttribute('href')).toBe('#pricing')
      const weight = (element: Element) => Number(getComputedStyle(element).fontWeight)
      render(() => menu({ active: false }))
      const plain = document.querySelectorAll('nav')[1]!.querySelector('a[href="#pricing"]')!
      expect(weight(link('Pricing')!)).toBeGreaterThan(weight(plain))
    })

    it('closes its panel when a link is followed and returns focus to the trigger', async () => {
      const selected: Event[] = []
      render(() => menu({ onSelect: (event) => selected.push(event) }))
      trigger('Products').focus()
      await press('{Enter}')
      await press('{ArrowDown}')
      await press('{Enter}')
      await settle(300)
      expect(selected).toHaveLength(1)
      expect(panel()).toBeNull()
      expect(document.activeElement).toBe(trigger('Products'))
    })

    it('keeps its panel open when select is prevented', async () => {
      render(() => menu({ onSelect: (event) => event.preventDefault() }))
      trigger('Products').click()
      await settle()
      link('Analytics')!.click()
      await settle(300)
      expect(panel()).not.toBeNull()
    })

    it('keeps the href and aria-current a router link computes (asChild)', async () => {
      // Like RouterLink and NuxtLink: a component that computes its own href and aria-current.
      const RouterLinkStub = defineComponent({
        setup(_, { slots }) {
          return () => h('a', { href: '/pricing', 'aria-current': 'page' }, slots.default?.())
        },
      })
      render(() =>
        h(NavigationMenu, { 'aria-label': 'Main' }, () =>
          h(NavigationMenuList, null, () =>
            h(NavigationMenuItem, null, () =>
              h(NavigationMenuLink, { asChild: true }, () =>
                h(RouterLinkStub, null, () => 'Pricing'),
              ),
            ),
          ),
        ),
      )
      await nextTick()
      expect(link('Pricing')!.getAttribute('href')).toBe('/pricing')
      expect(link('Pricing')!.getAttribute('aria-current')).toBe('page')
    })
  })

  describe('parts', () => {
    it('merges class last on every part', async () => {
      render(() =>
        menu({
          classes: {
            root: 'part-root',
            list: 'part-list',
            item: 'part-item',
            trigger: 'part-trigger',
            content: 'part-content',
            link: 'part-link',
          },
        }),
      )
      trigger('Products').click()
      await settle()
      const last = (element: Element | null | undefined, name: string) =>
        element?.className.trim().endsWith(name)
      expect(last(nav(), 'part-root')).toBe(true)
      expect(last(nav().querySelector('ul'), 'part-list')).toBe(true)
      expect(last(nav().querySelector('li'), 'part-item')).toBe(true)
      expect(last(trigger('Products'), 'part-trigger')).toBe(true)
      expect(last(panel(), 'part-content')).toBe(true)
      expect(last(link('Pricing'), 'part-link')).toBe(true)
    })

    it('renders a disabled trigger as a disabled button that opens nothing', async () => {
      render(() => menu({ disabled: true }))
      const company = trigger('Company')
      expect(company.disabled).toBe(true)
      await userEvent.click(company, { force: true })
      await settle(400)
      expect(company.getAttribute('aria-expanded')).toBe('false')
    })

    it('hides the chevron from screen readers', () => {
      render(() => menu())
      expect(trigger('Products').querySelector('svg')!.getAttribute('aria-hidden')).toBe('true')
    })

    it('lays out a link in a panel as a block row and a top-level link inline', async () => {
      render(() => menu())
      trigger('Products').click()
      await settle()
      expect(getComputedStyle(link('Analytics')!).flexDirection).toBe('column')
      expect(getComputedStyle(link('Pricing')!).flexDirection).toBe('row')
    })
  })

  describe('direction', () => {
    it.each(['page', 'provider without dir'] as const)(
      'moves to the next item with ArrowLeft on an RTL page (%s)',
      async (wrap) => {
        render(() =>
          h('div', { dir: 'rtl' }, [wrap === 'page' ? menu() : h(ConfigProvider, null, menu)]),
        )
        await settle()
        expect(nav().getAttribute('dir')).toBeNull()
        trigger('Products').focus()
        await press('{ArrowLeft}')
        expect(document.activeElement).toBe(trigger('Company'))
        await press('{ArrowRight}')
        expect(document.activeElement).toBe(trigger('Products'))
      },
    )

    it('follows the page when it flips to right to left with no interaction', async () => {
      render(() => menu())
      await nextTick()
      document.documentElement.setAttribute('dir', 'rtl')
      await frame()
      await nextTick()
      trigger('Products').focus()
      await press('{ArrowLeft}')
      expect(document.activeElement).toBe(trigger('Company'))
    })

    it('keeps a dir set on the menu', async () => {
      render(() => menu({ dir: 'rtl' }))
      await settle()
      expect(nav().getAttribute('dir')).toBe('rtl')
      trigger('Products').focus()
      await press('{ArrowLeft}')
      expect(document.activeElement).toBe(trigger('Company'))
    })
  })

  describe('small screens', () => {
    it('keeps the last trigger’s open panel wholly on screen at 375 px', async () => {
      await page.viewport(375, 800)
      render(() => h('div', { class: 'p-4' }, [menu()]))
      trigger('Resources').click()
      await settle(300)
      const box = panel()!.getBoundingClientRect()
      expect(box.left).toBeGreaterThanOrEqual(0)
      expect(box.right).toBeLessThanOrEqual(375)
    })
  })

  describe('axe', () => {
    it.each(['light', 'dark'] as const)('reports no violations in the %s demo', async (mode) => {
      await mountDemo('navigation-menu', { mode })
      await expectNoAxeViolations()
    })

    it('reports no violations in the demo at 375 px', async () => {
      await page.viewport(375, 800)
      await mountDemo('navigation-menu')
      await expectNoAxeViolations()
    })

    it.each(['light', 'dark'] as const)(
      'reports no violations with a panel open in the %s demo',
      async (mode) => {
        await mountDemo('navigation-menu', { mode })
        document.querySelector<HTMLButtonElement>('nav button')!.click()
        await settle(300)
        expect(panel()).not.toBeNull()
        await expectNoAxeViolations()
      },
    )
  })
})
