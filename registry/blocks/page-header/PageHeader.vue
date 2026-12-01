<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { useResizeObserver } from '@vueuse/core'
import {
  computed,
  nextTick,
  onMounted,
  onUpdated,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils/utils'
import type { PageHeaderAction } from './page-header'

interface PageHeaderProps {
  title: string
  description?: string
  actions?: PageHeaderAction[]
  /** The name of the menu that holds the other actions below 768 px. */
  moreLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HPageHeader' })

const props = withDefaults(defineProps<PageHeaderProps>(), {
  description: undefined,
  actions: () => [],
  moreLabel: 'More actions',
  class: undefined,
})
const emit = defineEmits<{ select: [id: string] }>()
const slots = defineSlots<{
  header?(): unknown
  leading?(): unknown
  footer?(): unknown
}>()

// Past two actions, below 768 px only the primary one (else the last) stays a button; the rest
// move into a menu placed just before it. CSS picks which copy shows, so the server renders the
// same markup at every width.
const collapses = computed(() => props.actions.length > 2)
const kept = computed(() => {
  const primary = props.actions.findIndex((action) => action.variant === 'primary')
  return primary >= 0 ? primary : props.actions.length - 1
})
const folded = computed(() => props.actions.filter((_, at) => at !== kept.value))

// The menu's trigger hides from 768 px; a menu left open then would float with no anchor beside
// the same actions as buttons, so it closes once the trigger is no longer displayed (a trigger
// only squeezed by a narrow container stays). Reka would return focus to the hidden trigger and
// drop it on the page, so it goes to the kept action, or else the first enabled one.
const open = ref(false)
const actionsRow = useTemplateRef<HTMLElement>('actionsRow')
// Found in the row after each render (not a ref inside the v-for, which is an array Vue updates
// in place), so a trigger that mounts again is the one observed.
const trigger = shallowRef<HTMLElement | null>(null)
const findTrigger = () => {
  trigger.value =
    actionsRow.value?.querySelector<HTMLElement>('[data-slot="page-header-more"]') ?? null
}
onMounted(findTrigger)
onUpdated(findTrigger)
// The menu mounts again when actions stop collapsing or the kept action changes (the loop is keyed
// by id), so it closes first; focus that was in it moves to an action instead of the page.
const keptId = computed(() => (collapses.value ? props.actions[kept.value]?.id : undefined))
watch(keptId, () => {
  if (!open.value) return
  const hadFocus = !!document.activeElement?.closest('[data-page-header-menu]')
  open.value = false
  if (hadFocus) void nextTick(focusAction)
})

const displayed = (element: Element) => element.getClientRects().length > 0
let closedByResize = false
watch(open, (value) => {
  if (value) closedByResize = false
})
useResizeObserver(trigger, ([entry]) => {
  if (!open.value || !entry?.target.isConnected || displayed(entry.target)) return
  closedByResize = true
  open.value = false
})

// The kept action, or else the first one that shows and can be used (not disabled or loading).
function focusAction() {
  const buttons = [
    ...(actionsRow.value?.querySelectorAll<HTMLButtonElement>(':scope > button') ?? []),
  ].filter(
    (button) =>
      displayed(button) && !button.disabled && button.getAttribute('aria-disabled') !== 'true',
  )
  const target = buttons.find((button) => button.dataset.slot === 'page-header-kept') ?? buttons[0]
  target?.focus()
  return !!target
}

function refocus(event: Event) {
  if (!closedByResize) return
  closedByResize = false
  if (focusAction()) event.preventDefault()
}

function choose(action: PageHeaderAction) {
  if (action.disabled || action.loading) return
  emit('select', action.id)
}
</script>

<template>
  <header data-slot="page-header" :class="cn('flex min-w-0 flex-col gap-gap-sm', props.class)">
    <div v-if="slots.header" data-slot="page-header-header" class="min-w-0">
      <slot name="header" />
    </div>
    <div class="flex flex-wrap items-start justify-between gap-gap-md">
      <div class="flex min-w-0 grow items-start gap-gap-md">
        <div v-if="slots.leading" data-slot="page-header-leading" class="shrink-0">
          <slot name="leading" />
        </div>
        <div class="flex min-w-0 flex-col gap-gap-sm">
          <h1 class="text-2xl font-semibold wrap-break-word">{{ props.title }}</h1>
          <p v-if="props.description" class="text-sm text-muted-foreground wrap-break-word">
            {{ props.description }}
          </p>
        </div>
      </div>
      <!-- ms-auto keeps the actions on the trailing side when they wrap below the title. -->
      <div
        v-if="props.actions.length"
        ref="actionsRow"
        data-slot="page-header-actions"
        class="ms-auto flex max-w-full min-w-0 flex-wrap items-center justify-end gap-gap-sm"
      >
        <template v-for="(action, at) in props.actions" :key="action.id">
          <DropdownMenu v-if="collapses && at === kept" v-model:open="open">
            <DropdownMenuTrigger as-child>
              <Button
                variant="outline"
                data-slot="page-header-more"
                class="max-w-full *:min-w-0 md:hidden"
              >
                <span class="min-w-0 truncate">{{ props.moreLabel }}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" data-page-header-menu @close-auto-focus="refocus">
              <DropdownMenuItem
                v-for="item in folded"
                :key="item.id"
                :variant="item.variant === 'danger' ? 'danger' : 'default'"
                :disabled="item.disabled || item.loading"
                @select="choose(item)"
              >
                {{ item.label }}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            :variant="action.variant"
            :disabled="action.disabled"
            :loading="action.loading"
            :data-slot="collapses && at === kept ? 'page-header-kept' : undefined"
            :class="cn('max-w-full *:min-w-0', collapses && at !== kept && 'max-md:hidden')"
            @click="choose(action)"
          >
            <!-- A label too long for the row truncates; the button's name stays the full label. -->
            <span class="min-w-0 truncate">{{ action.label }}</span>
          </Button>
        </template>
      </div>
    </div>
    <div v-if="slots.footer" data-slot="page-header-footer" class="min-w-0">
      <slot name="footer" />
    </div>
  </header>
</template>
