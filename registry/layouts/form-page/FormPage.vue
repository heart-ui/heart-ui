<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { computed, nextTick, ref, watch } from 'vue'
import { usePageLandmark } from '@/lib/landmark/landmark'
import { cn } from '@/lib/utils/utils'

interface FormPageProps {
  /** The wizard's step titles, in order; without them the page is one form. */
  steps?: string[]
  /** The current step, from 1. */
  step?: number
  /** Names the list of steps for screen readers. */
  stepsLabel?: string
  /** The record is loading: sets `aria-busy` on the default region. */
  loading?: boolean
  class?: ClassValue
}

defineOptions({ name: 'HFormPage' })

const props = withDefaults(defineProps<FormPageProps>(), {
  steps: () => [],
  step: 1,
  stepsLabel: 'Steps',
  loading: false,
  class: undefined,
})
const slots = defineSlots<{
  header?(): unknown
  default?(): unknown
  footer?(): unknown
}>()

// Clamped for display only: the page owns `step`, so nothing is emitted back.
const current = computed(() => {
  const last = Math.max(props.steps.length, 1)
  const step = Number.isNaN(props.step) ? 1 : Math.round(props.step)
  return Math.min(Math.max(step, 1), last)
})
const stateOf = (index: number) =>
  index + 1 < current.value ? 'complete' : index + 1 === current.value ? 'current' : 'upcoming'

// When the step changes under the user, focus lands on where they are now: after Next or Back
// in the footer, or when the focused element went away with the old step (Safari and Firefox
// on macOS leave a clicked button unfocused, on the body). Focus in a field that stays, or
// outside the layout, as when a URL or a loaded draft sets the step, is left where it is.
const list = ref<HTMLOListElement>()
const footer = ref<HTMLElement>()
watch(current, async () => {
  const before = document.activeElement
  await nextTick()
  const lost = !before || before === document.body || !before.isConnected
  if (!lost && !footer.value?.contains(before) && !list.value?.contains(before)) return
  list.value?.querySelector<HTMLElement>('[aria-current="step"]')?.focus()
})

// The page's main, unless app-shell (or a layout around this one) already renders it.
const landmark = usePageLandmark()
</script>

<template>
  <component
    :is="landmark"
    :class="cn('flex w-full max-w-content-narrow min-w-0 flex-col gap-section-gap', props.class)"
  >
    <div v-if="slots.header" data-slot="form-page-header">
      <slot name="header" />
    </div>
    <ol
      v-if="props.steps.length"
      ref="list"
      data-slot="form-page-steps"
      role="list"
      :aria-label="props.stepsLabel"
      class="flex gap-gap-sm"
    >
      <li
        v-for="(title, index) in props.steps"
        :key="index"
        :data-state="stateOf(index)"
        :aria-current="stateOf(index) === 'current' ? 'step' : undefined"
        :tabindex="stateOf(index) === 'current' ? -1 : undefined"
        :class="
          cn(
            'flex min-w-0 flex-1 basis-0 flex-col gap-gap-sm rounded-sm text-sm wrap-break-word outline-hidden',
            'focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background',
            stateOf(index) === 'upcoming' ? 'text-muted-foreground' : 'text-foreground',
            stateOf(index) === 'current' && 'font-medium',
          )
        "
      >
        <span
          aria-hidden="true"
          :class="cn('h-1 rounded-full', stateOf(index) === 'upcoming' ? 'bg-muted' : 'bg-primary')"
        />
        <span
          ><span class="tabular-nums">{{ index + 1 }}</span> {{ title }}</span
        >
      </li>
    </ol>
    <div
      v-if="slots.default"
      data-slot="form-page-default"
      class="min-w-0"
      :aria-busy="props.loading ? 'true' : undefined"
    >
      <slot />
    </div>
    <div v-if="slots.footer" ref="footer" data-slot="form-page-footer">
      <slot name="footer" />
    </div>
  </component>
</template>
