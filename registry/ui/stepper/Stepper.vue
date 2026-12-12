<script lang="ts">
import type { InjectionKey, Ref } from 'vue'

export interface StepperContext {
  completedLabel: Ref<string>
  linear: Ref<boolean>
  /**
   * The steps marked `completed`, which a linear stepper keeps open after going back; each item
   * owns one entry under its own key, so renumbered steps never remove each other's.
   */
  completed: Map<symbol, number>
}
export const stepperKey: InjectionKey<StepperContext> = Symbol('stepper')
</script>

<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { StepperRoot } from 'reka-ui'
import {
  onBeforeUnmount,
  onMounted,
  provide,
  reactive,
  ref,
  toRef,
  useAttrs,
  useTemplateRef,
  watch,
} from 'vue'
import { cn } from '@/lib/utils/utils'
import { stepperVariants } from './stepper.variants'

interface StepperProps {
  /** The step active at first, without `v-model`. */
  defaultValue?: number
  orientation?: 'horizontal' | 'vertical'
  /** Steps are reached in order: steps up to the one after the active step, a completed step and the one after it. */
  linear?: boolean
  /** Said when the active step changes; `{step}` and `{total}` are replaced. */
  stepLabel?: string
  /** Read after a completed step's title. */
  completedLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HStepper', inheritAttrs: false })

const props = withDefaults(defineProps<StepperProps>(), {
  defaultValue: 1,
  orientation: 'horizontal',
  linear: true,
  stepLabel: 'Step {step} of {total}',
  completedLabel: 'Completed',
  class: undefined,
})
const model = defineModel<number>()
const attrs = useAttrs()
// Read in the render: a computed doesn't track the attrs proxy reliably.
const callerLabel = () => attrs['aria-label'] as string | undefined

provide(stepperKey, {
  completedLabel: toRef(props, 'completedLabel'),
  linear: toRef(props, 'linear'),
  completed: reactive(new Map<symbol, number>()),
})

const rootElement = useTemplateRef<HTMLElement>('root')

// Reka's arrow keys default to left to right unless a ConfigProvider sets a direction, so an RTL
// page's steps would move backwards. Reka gets the computed direction, read again whenever a dir
// changes on the page; the caller's own dir attribute stays on our element.
const direction = ref<'ltr' | 'rtl'>()
function readDirection() {
  if (!rootElement.value) return
  direction.value = getComputedStyle(rootElement.value).direction === 'rtl' ? 'rtl' : 'ltr'
}
let directionObserver: MutationObserver | undefined

// Reka 2.11 renders its own live region beside the root with English text it hard-codes ("Step 1 of 4")
// and no option to change it, so it is hidden and ours says `stepLabel` instead. It stays empty
// until the step first changes, so a page load announces nothing.
const changed = ref(false)
watch(model, () => (changed.value = true))
function status(step: number | undefined, total: number) {
  if (!changed.value || step === undefined) return ''
  return props.stepLabel.replaceAll('{step}', String(step)).replaceAll('{total}', String(total))
}

onMounted(() => {
  readDirection()
  directionObserver = new MutationObserver(readDirection)
  directionObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['dir'],
    subtree: true,
  })
  const rekaStatus = rootElement.value?.nextElementSibling
  if (rekaStatus instanceof HTMLElement && rekaStatus.getAttribute('role') === 'status') {
    rekaStatus.hidden = true
  }
})
onBeforeUnmount(() => directionObserver?.disconnect())
</script>

<template>
  <!-- Reka runs non-linear: its linear rule would close steps a person finished, so each item
       decides which steps are open (StepperItem.vue). -->
  <StepperRoot
    v-slot="{ modelValue, totalSteps }"
    v-model="model"
    :default-value="props.defaultValue"
    :orientation="props.orientation"
    :linear="false"
    :dir="direction"
    as-child
  >
    <!-- Reka names the group "progress" in English; only the caller's name is written. -->
    <div
      ref="root"
      v-bind="attrs"
      :aria-label="callerLabel()"
      data-slot="stepper"
      :data-linear="props.linear ? '' : undefined"
      :class="cn('relative', props.class)"
      @focusin="readDirection"
    >
      <ol :class="stepperVariants({ orientation: props.orientation })">
        <slot />
      </ol>
      <span role="status" aria-live="polite" aria-atomic="true" class="sr-only">{{
        status(modelValue, totalSteps)
      }}</span>
    </div>
  </StepperRoot>
</template>
