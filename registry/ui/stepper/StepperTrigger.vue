<script setup lang="ts">
import type { ClassValue } from 'clsx'
import {
  injectStepperItemContext,
  injectStepperRootContext,
  StepperTrigger as RekaStepperTrigger,
} from 'reka-ui'
import { computed, inject } from 'vue'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import { stepperItemKey, type StepState } from './StepperItem.vue'
import { stepperMarkerVariants, stepperTriggerVariants } from './stepper.variants'

interface StepperTriggerProps {
  class?: ClassValue
}

const props = withDefaults(defineProps<StepperTriggerProps>(), { class: undefined })

const root = injectStepperRootContext()
const item = injectStepperItemContext()
const state = inject(
  stepperItemKey,
  computed<StepState>(() => 'inactive'),
)

// Reka chooses on mousedown and Enter or Space only; a screen reader in browse mode, switch
// access or a script sends a click alone (`detail` 0), which chooses here. A pointer click whose
// mousedown Reka handled is skipped, so a parent that refuses the change hears it once; one whose
// mousedown never came (a parent cancelled the pointerdown) chooses here. A Ctrl+click is ignored
// as Reka ignores the press. Each press starts with a pointerdown, so the flag can't go stale.
let rekaSawPress = false
function startPress() {
  rekaSawPress = false
}
function press(event: MouseEvent) {
  rekaSawPress = event.button === 0 && !event.ctrlKey
}
function choose(event: MouseEvent) {
  if (event.ctrlKey || (event.detail > 0 && rekaSawPress)) return
  if (root.modelValue.value !== item.step.value) root.changeModelValue(item.step.value)
}

// Reka's arrow keys walk its triggers in the order they mounted; a step shown later (`v-if`) or
// moved in place would be reached out of order, so the list is put in page order first.
function sortTriggers() {
  const triggers = [...root.totalStepperItems.value].sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  )
  const current = [...root.totalStepperItems.value]
  if (triggers.some((trigger, index) => trigger !== current[index])) {
    root.totalStepperItems.value = new Set(triggers)
  }
}
</script>

<template>
  <!-- Named by its content, title then description, rather than Reka's title alone, so the name
       holds all the visible text (WCAG 2.5.3); Reka 2.11 also marks the current step only on the
       item, which a focused button doesn't announce. -->
  <RekaStepperTrigger
    :aria-current="state === 'active' ? 'step' : undefined"
    :data-state="state"
    :aria-labelledby="undefined"
    :aria-describedby="undefined"
    :class="cn(stepperTriggerVariants({ orientation: root.orientation.value, state }), props.class)"
    @pointerdown.capture="startPress"
    @mousedown="press"
    @click="choose"
    @keydown.capture="sortTriggers"
  >
    <span aria-hidden="true" data-slot="stepper-marker" :class="stepperMarkerVariants({ state })">
      <Icon v-if="state === 'completed'" name="check" class="size-4" />
      <template v-else>{{ item.step.value }}</template>
    </span>
    <span
      :class="
        cn(
          'flex min-w-0 flex-col gap-0.5 wrap-anywhere',
          // Lines the title up with the middle of the size-8 marker beside it.
          root.orientation.value === 'vertical' && 'pt-1.5',
        )
      "
    >
      <slot />
    </span>
  </RekaStepperTrigger>
</template>
