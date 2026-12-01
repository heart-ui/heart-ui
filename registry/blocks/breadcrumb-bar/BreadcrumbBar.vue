<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { useEventListener, useResizeObserver } from '@vueuse/core'
import {
  computed,
  nextTick,
  onBeforeUpdate,
  onMounted,
  onUpdated,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils/utils'
import type { BreadcrumbBarItem } from './breadcrumb-bar'

interface BreadcrumbBarProps {
  items: BreadcrumbBarItem[]
  /** The landmark's accessible name. */
  navLabel?: string
  /** The name of the menu that holds the folded pages. */
  moreLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HBreadcrumbBar' })

const props = withDefaults(defineProps<BreadcrumbBarProps>(), {
  navLabel: 'Breadcrumb',
  moreLabel: 'More pages',
  class: undefined,
})
const slots = defineSlots<{
  /** An ancestor's link, such as a RouterLink, in the trail and the menu; only for an href. */
  link?(props: { item: LinkedItem }): unknown
}>()
type LinkedItem = BreadcrumbBarItem & { href: string }
const linked = (item: BreadcrumbBarItem) => (item.href ? (item as LinkedItem) : undefined)

// Each entry knows whether it shows below 768 px (narrow) and from it (wide). Below, past two
// items only the menu, the parent and the current page show; from 768 px, past four, the first
// item joins them. CSS picks what shows, so the server renders the same markup at every width.
type Entry = { key: string; item?: BreadcrumbBarItem; at: number; narrow: boolean; wide: boolean }
const entries = computed(() => {
  const count = props.items.length
  const list: Entry[] = props.items.map((item, at) => ({
    key: `item-${at}`,
    item,
    at,
    narrow: count <= 2 || at >= count - 2,
    wide: count <= 4 || at === 0 || at >= count - 2,
  }))
  if (count > 2) list.splice(1, 0, { key: 'more', at: -1, narrow: true, wide: count > 4 })
  return list
})
const visibility = (narrow: boolean, wide: boolean) =>
  narrow && wide ? '' : narrow ? 'md:hidden' : wide ? 'max-md:hidden' : 'hidden'
// A separator shows before an entry when the entry shows and another one shows before it.
const separator = (index: number) => {
  const before = entries.value.slice(0, index)
  const entry = entries.value[index]!
  const narrow = entry.narrow && before.some((other) => other.narrow)
  const wide = entry.wide && before.some((other) => other.wide)
  return narrow || wide ? visibility(narrow, wide) : null
}

const open = ref(false)
const bar = useTemplateRef<InstanceType<typeof Breadcrumb>>('bar')
const root = computed(() => (bar.value?.$el as HTMLElement | undefined) ?? null)
const trigger = shallowRef<HTMLElement | null>(null)
const findTrigger = () => {
  trigger.value =
    root.value?.querySelector<HTMLElement>('[data-slot="breadcrumb-bar-more"]') ?? null
}
// Focus on the trigger or in its menu moves into the trail when the trigger unmounts or hides
// (the items drop to two, or the window grows past 768 px), instead of falling to the page.
const focusInMenu = () =>
  !!document.activeElement &&
  (document.activeElement === trigger.value ||
    !!document.activeElement.closest('[data-breadcrumb-bar-menu]'))
let hadFocus = false
// The browser drops focus from a trigger that stops being displayed before any observer runs, so
// the last element focused is tracked instead.
let triggerHadFocus = false
useEventListener('focusin', (event) => {
  triggerHadFocus = !!trigger.value && event.target === trigger.value
})
// A blur while the trigger still shows is the user leaving it; the browser's own blur of a hidden
// trigger keeps the flag.
useEventListener('focusout', (event) => {
  if (event.target === trigger.value && displayed(trigger.value!)) triggerHadFocus = false
})
onMounted(findTrigger)
onBeforeUpdate(() => {
  hadFocus = focusInMenu()
})
onUpdated(() => {
  findTrigger()
  if (hadFocus && !trigger.value) void nextTick(focusTrail)
})

const displayed = (element: Element) => element.getClientRects().length > 0
// The menu lists the ancestors the trail hides at the current width, so no breakpoint is repeated
// in script. Each item's li carries its position: a link slot's own root may drop attributes.
const folded = shallowRef<{ item: BreadcrumbBarItem; at: number }[]>([])
const readFolded = () => {
  const hidden = new Set(
    [...(root.value?.querySelectorAll<HTMLElement>('li[data-breadcrumb-bar-at]') ?? [])]
      .filter((element) => !displayed(element))
      .map((element) => Number(element.dataset.breadcrumbBarAt)),
  )
  folded.value = props.items.map((item, at) => ({ item, at })).filter(({ at }) => hidden.has(at))
}
let closedByResize = false
function toggle(value: boolean | undefined) {
  if (value) {
    closedByResize = false
    readFolded()
  }
  open.value = !!value
}
watch(
  entries,
  () => {
    if (open.value) readFolded()
  },
  { flush: 'post' },
)
// The menu's entry unmounts at two items or fewer; it must not come back already open.
watch(
  () => props.items.length <= 2,
  (gone) => {
    if (gone) open.value = false
  },
)

// The trigger hides from 768 px when four items or fewer fit; a menu left open then would float
// with no anchor, so it closes. The trigger itself is observed, since the nav may keep its size.
// Reka would return focus to the hidden trigger and drop it on the page, so it moves into the
// trail instead.
useResizeObserver(trigger, ([entry]) => {
  if (!entry?.target.isConnected) return
  if (displayed(entry.target)) {
    if (open.value) readFolded()
  } else if (open.value) {
    closedByResize = true
    open.value = false
  } else if (triggerHadFocus && !root.value?.contains(document.activeElement)) {
    focusTrail()
  }
})
useResizeObserver(root, () => {
  if (open.value) readFolded()
})
function refocus(event: Event) {
  if (!closedByResize) return
  closedByResize = false
  if (focusTrail()) event.preventDefault()
}

// The parent if it can take focus, else the nearest control before it, else the current page,
// which takes focus only until it loses it. Says whether anything took focus.
function focusTrail() {
  for (let index = props.items.length - 2; index >= 0; index--) {
    const item = root.value?.querySelector(`li[data-breadcrumb-bar-at="${index}"]`)
    if (!item || !displayed(item)) continue
    for (const control of item.querySelectorAll<HTMLElement>('a, button, [tabindex]')) {
      control.focus()
      if (document.activeElement === control) return true
    }
  }
  const current = root.value?.querySelector<HTMLElement>('[aria-current="page"]')
  if (!current) return false
  current.setAttribute('tabindex', '-1')
  current.addEventListener('blur', () => current.removeAttribute('tabindex'), { once: true })
  current.focus()
  return document.activeElement === current
}

// Below 768 px a link is a touch target: control-md tall.
const target = 'inline-flex items-center max-md:min-h-control-md'
</script>

<template>
  <Breadcrumb
    ref="bar"
    data-slot="breadcrumb-bar"
    :nav-label="props.navLabel"
    :class="cn('min-w-0', props.class)"
  >
    <template v-for="(entry, index) in entries" :key="entry.key">
      <BreadcrumbSeparator v-if="separator(index) !== null" :class="separator(index)!" />
      <BreadcrumbItem
        v-if="entry.item"
        :class="visibility(entry.narrow, entry.wide)"
        :data-breadcrumb-bar-at="entry.at"
      >
        <BreadcrumbPage
          v-if="entry.at === props.items.length - 1"
          :class="
            cn(
              target,
              'rounded-sm outline-hidden focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background',
            )
          "
        >
          {{ entry.item.label }}
        </BreadcrumbPage>
        <BreadcrumbLink v-else-if="slots.link && linked(entry.item)" as-child :class="target">
          <slot name="link" :item="linked(entry.item)!" />
        </BreadcrumbLink>
        <BreadcrumbLink v-else-if="entry.item.href" :href="entry.item.href" :class="target">
          {{ entry.item.label }}
        </BreadcrumbLink>
        <span v-else :class="target">{{ entry.item.label }}</span>
      </BreadcrumbItem>
      <BreadcrumbItem v-else :class="visibility(entry.narrow, entry.wide)">
        <DropdownMenu :open="open" @update:open="toggle">
          <DropdownMenuTrigger as-child>
            <Button
              variant="ghost"
              data-slot="breadcrumb-bar-more"
              :aria-label="props.moreLabel"
              class="gap-0.5 px-control-px-sm md:h-control-sm"
            >
              <span
                v-for="dot in 3"
                :key="dot"
                aria-hidden="true"
                class="size-1 rounded-full bg-current"
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" data-breadcrumb-bar-menu @close-auto-focus="refocus">
            <template v-for="{ item, at } in folded" :key="at">
              <DropdownMenuItem v-if="slots.link && linked(item)" as-child>
                <slot name="link" :item="linked(item)!" />
              </DropdownMenuItem>
              <DropdownMenuItem v-else-if="item.href" as-child>
                <a :href="item.href">{{ item.label }}</a>
              </DropdownMenuItem>
              <DropdownMenuItem v-else disabled>{{ item.label }}</DropdownMenuItem>
            </template>
          </DropdownMenuContent>
        </DropdownMenu>
      </BreadcrumbItem>
    </template>
  </Breadcrumb>
</template>
