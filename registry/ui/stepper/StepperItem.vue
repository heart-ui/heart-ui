<script lang="ts">
import type { ComputedRef, InjectionKey } from 'vue'

export type StepState = 'active' | 'completed' | 'inactive'
export const stepperItemKey: InjectionKey<ComputedRef<StepState>> = Symbol('stepper-item')
</script>

<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { injectStepperRootContext, StepperItem as RekaStepperItem } from 'reka-ui'
import { computed, inject, onBeforeUnmount, provide, reactive, ref, watch } from 'vue'
import { cn } from '@/lib/utils/utils'
import { stepperKey } from './Stepper.vue'
import { stepperItemVariants, stepperLineVariants } from './stepper.variants'

interface StepperItemProps {
  /** The step's number, from 1 in order. */
  step: number
  /** Marks the step done; in a linear stepper, steps before the active one are done already. */
  completed?: boolean
  disabled?: boolean
  class?: ClassValue
}

const props = withDefaults(defineProps<StepperItemProps>(), {
  completed: false,
  disabled: false,
  class: undefined,
})

const root = injectStepperRootContext()
const stepper = inject(stepperKey, {
  completedLabel: ref('Completed'),
  linear: ref(true),
  completed: reactive(new Map<symbol, number>()),
})

// Registered in setup, not on mount, so the steps after this one read it in the same render (SSR too).
const entry = Symbol('step')
function register() {
  if (props.completed) stepper.completed.set(entry, props.step)
  else stepper.completed.delete(entry)
}
register()
watch(() => [props.step, props.completed], register)
onBeforeUnmount(() => stepper.completed.delete(entry))
const completedSteps = computed(() => new Set(stepper.completed.values()))

// Reka lets `completed` win over the active step, and counts every step before the active one as
// done even when a non-linear stepper skipped it; the active step comes first here, and only a
// linear stepper counts earlier steps as done.
const state = computed<StepState>(() => {
  const current = root.modelValue.value ?? 1
  if (current === props.step) return 'active'
  if (props.completed || (stepper.linear.value && props.step < current)) return 'completed'
  return 'inactive'
})
provide(stepperItemKey, state)

// Reka's linear rule closes every step past the one after the active step, so going back would
// lock a person out of steps they finished; a step marked completed, and the one after it, stay open.
const reachable = computed(() => {
  if (!stepper.linear.value) return true
  const current = root.modelValue.value ?? 1
  return (
    props.step <= current + 1 ||
    completedSteps.value.has(props.step) ||
    completedSteps.value.has(props.step - 1)
  )
})
</script>

<template>
  <RekaStepperItem :step="props.step" :disabled="props.disabled || !reachable" as-child>
    <!-- Reka marks its item with aria-current="true" and disabled, which the trigger carries, and
         its own state, which the state above replaces. -->
    <li
      :aria-current="undefined"
      :disabled="undefined"
      :data-state="state"
      data-slot="stepper-item"
      :class="cn(stepperItemVariants({ orientation: root.orientation.value }), props.class)"
    >
      <slot />
      <span
        v-if="props.step < root.totalStepperItems.value.size"
        aria-hidden="true"
        data-slot="stepper-line"
        :class="
          stepperLineVariants({
            orientation: root.orientation.value,
            done: state === 'completed',
          })
        "
      />
    </li>
  </RekaStepperItem>
</template>
