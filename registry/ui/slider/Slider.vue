<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from 'reka-ui'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, useTemplateRef } from 'vue'
import { cn } from '@/lib/utils/utils'
import {
  sliderRangeVariants,
  sliderThumbVariants,
  sliderTrackVariants,
  sliderVariants,
  type SliderVariants,
} from './slider.variants'

type SliderValue = number | [number, number]

interface SliderProps {
  min?: number
  max?: number
  /** Every value snaps to `min` plus a multiple of `step`; keep `max - min` a multiple of it. */
  step?: number
  orientation?: NonNullable<SliderVariants['orientation']>
  disabled?: boolean
  /** Submits each value under this name in its form: one field, or two for a range. */
  name?: string
  /** Names a range's first thumb. */
  startLabel?: string
  /** Names a range's second thumb. */
  endLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HSlider', inheritAttrs: false })

const props = withDefaults(defineProps<SliderProps>(), {
  min: 0,
  max: 100,
  step: 1,
  orientation: 'horizontal',
  name: undefined,
  startLabel: 'Minimum',
  endLabel: 'Maximum',
  class: undefined,
})
const model = defineModel<SliderValue>()
const emit = defineEmits<{
  /** A change ended: the pointer was released, or a key changed the value. */
  commit: [value: SliderValue]
}>()
const attrs = useAttrs()

const isRange = computed(() => Array.isArray(model.value))
const values = computed<number[]>(() => {
  const value = model.value
  if (Array.isArray(value)) return [...value]
  return [value ?? props.min]
})
const toModel = (next: number[]): SliderValue => (isRange.value ? [next[0]!, next[1]!] : next[0]!)

// The thumb is the control a screen reader lands on, so a single slider's name goes there; a
// range's root becomes a group that carries it, and the thumbs take the labels.
const naming = [
  ['aria-label', 'ariaLabel'],
  ['aria-labelledby', 'ariaLabelledby'],
  ['aria-describedby', 'ariaDescribedby'],
] as const
const namingKeys: readonly string[] = naming.flat()
// Read in the render: a computed doesn't track the attrs proxy reliably.
function rootAttrs() {
  if (isRange.value) return attrs
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => !namingKeys.includes(key)))
}
function thumbAttrs(index: number) {
  if (isRange.value) return { 'aria-label': index === 0 ? props.startLabel : props.endLabel }
  return Object.fromEntries(naming.map(([kebab, camel]) => [kebab, attrs[kebab] ?? attrs[camel]]))
}

// Reka writes dir="ltr" on its root unless told otherwise, so an RTL page's slider would fill
// from the left and step backwards. Our element writes only a dir the caller set; Reka gets the
// computed direction, read again whenever a dir changes on the page.
const callerDir = () => attrs.dir as string | undefined
const rootElement = useTemplateRef<HTMLElement>('root')
const direction = ref<'ltr' | 'rtl'>()
function readDirection() {
  if (!rootElement.value) return
  direction.value = getComputedStyle(rootElement.value).direction === 'rtl' ? 'rtl' : 'ltr'
}
let directionObserver: MutationObserver | undefined
onMounted(() => {
  readDirection()
  directionObserver = new MutationObserver(readDirection)
  directionObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['dir'],
    subtree: true,
  })
})
onBeforeUnmount(() => directionObserver?.disconnect())

// The form sees a native range input's events: `input` for each change a person makes, `change`
// once when it ends. Reka emits only for a person's change; the page's own arrive through the prop.
const inputs = useTemplateRef<HTMLInputElement[]>('inputs')
let lastUpdate: Promise<void> = Promise.resolve()
let changedSinceCommit = false
function update(next: number[] | undefined) {
  if (!next) return
  const before = [...values.value]
  model.value = toModel(next)
  lastUpdate = nextTick().then(() => {
    // A parent that keeps its value rejected the change: nothing moved, so nothing fires.
    const moved = values.value.findIndex((value, index) => value !== before[index])
    if (moved === -1) return
    changedSinceCommit = true
    inputs.value?.[moved]?.dispatchEvent(new Event('input', { bubbles: true }))
  })
}
async function commit() {
  // On a key, Reka emits the commit before the update that follows it in the same call.
  await Promise.resolve()
  await lastUpdate
  if (!changedSinceCommit) return
  changedSinceCommit = false
  inputs.value?.[0]?.dispatchEvent(new Event('change', { bubbles: true }))
  emit('commit', toModel(values.value))
}
</script>

<template>
  <SliderRoot
    :model-value="values"
    :min="props.min"
    :max="props.max"
    :step="props.step"
    :orientation="props.orientation"
    :disabled="props.disabled"
    :dir="direction"
    as-child
    @update:model-value="update"
    @value-commit="commit"
  >
    <span
      ref="root"
      v-bind="rootAttrs()"
      :dir="callerDir()"
      :role="isRange ? 'group' : undefined"
      data-slot="slider"
      :class="cn(sliderVariants({ orientation: props.orientation }), props.class)"
      @pointerenter="readDirection"
      @focusin="readDirection"
    >
      <SliderTrack
        data-slot="slider-track"
        :class="sliderTrackVariants({ orientation: props.orientation })"
      >
        <SliderRange
          data-slot="slider-range"
          :class="sliderRangeVariants({ orientation: props.orientation })"
        />
      </SliderTrack>
      <SliderThumb
        v-for="(_, index) in values"
        :key="index"
        v-bind="thumbAttrs(index)"
        data-slot="slider-thumb"
        :class="sliderThumbVariants()"
      />
      <template v-if="props.name">
        <input
          v-for="(value, index) in values"
          ref="inputs"
          :key="index"
          type="hidden"
          :name="props.name"
          :value="value"
          :disabled="props.disabled"
        />
      </template>
    </span>
  </SliderRoot>
</template>
