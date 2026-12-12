<script setup lang="ts">
import type { ClassValue } from 'clsx'
import {
  injectFieldRootContext,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
} from 'reka-ui'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, useTemplateRef } from 'vue'
import { fireFormEvents } from '@/lib/form-control'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import {
  numberInputButtonVariants,
  numberInputVariants,
  type NumberInputVariants,
} from './number-input.variants'

interface NumberInputProps {
  size?: NonNullable<NumberInputVariants['size']>
  invalid?: boolean
  min?: number
  max?: number
  /** The buttons and arrow keys move by it; a value snaps to `min` (or 0) plus a multiple of it. */
  step?: number
  /** How the value is shown and read back, in the locale of Reka's `ConfigProvider`. */
  formatOptions?: Intl.NumberFormatOptions
  disabled?: boolean
  decreaseLabel?: string
  increaseLabel?: string
  /** Applied to the wrapper; every other attribute goes to the `input`. */
  class?: ClassValue
}

defineOptions({ name: 'HNumberInput', inheritAttrs: false })

const props = withDefaults(defineProps<NumberInputProps>(), {
  size: 'md',
  min: undefined,
  max: undefined,
  step: 1,
  formatOptions: undefined,
  decreaseLabel: 'Decrease',
  increaseLabel: 'Increase',
  class: undefined,
})
const model = defineModel<number | undefined>()
const attrs = useAttrs()
const focused = ref(false)

// `name` goes to a hidden input, since the visible field holds formatted text; Reka's own hidden
// input fires form events for every change, the page's included. `form` goes to both, so
// `required` and Enter still work in a form elsewhere. `readonly` goes to Reka's root, which then
// locks the buttons and keys too.
const rootOnly = ['name', 'readonly', 'readOnly']
// Read in the render: a computed doesn't track the attrs proxy reliably.
function fieldAttrs() {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => !rootOnly.includes(key)))
}
// Mirrors how Vue applies the attribute: null and false leave the field editable.
const attr = (key: string) => attrs[key] as string | undefined
const readonly = () =>
  [attrs.readonly, attrs.readOnly].some((value) => value != null && value !== false)

// Inside a Reka field (form's FormField) the field names and describes the input, as on `input`.
const fieldContext = injectFieldRootContext(null)
const isInvalid = computed(() => props.invalid || !!fieldContext?.invalid.value)
const fieldId = () => (attrs.id as string | undefined) ?? fieldContext?.fieldId.value
const join = (own: unknown, ids: string | undefined) =>
  [own, ids].filter(Boolean).join(' ') || undefined
const fieldComponent = useTemplateRef<{ $el: HTMLInputElement }>('field')
const fieldElement = () => fieldComponent.value?.$el
let unregister: (() => void) | undefined
onMounted(() => {
  unregister = fieldContext?.registerControl({
    id: fieldId,
    element: fieldElement,
    getValue: () => model.value,
  })
})
onBeforeUnmount(() => unregister?.())
const ariaInvalid = computed(() =>
  isInvalid.value ? 'true' : (attrs['aria-invalid'] as 'true' | 'false' | undefined),
)

// Reka changes the value in two ways: a step (a button, a key, a held button's repeats) and a
// commit of typed text (blur or Enter). A step fires the form events a native number field's
// spinner does; typed text already fired its own. A commit runs inside the field's blur or Enter
// handler, so it is marked in the capture phase before Reka's handler and unmarked once the event
// has passed every listener: the browser runs microtasks between listeners, so a microtask would
// unmark it too soon. The timeout covers an Enter or focusout a caller's handler stops from bubbling.
let committing = false
let pendingStep = false
function markCommit(event: Event) {
  if (event instanceof KeyboardEvent && event.key !== 'Enter') return
  committing = true
  setTimeout(endCommit)
}
function endCommit() {
  committing = false
}
function update(next: number | null | undefined) {
  const before = model.value
  model.value = next ?? undefined
  if (committing || pendingStep) return
  // Reka may report one step twice; the form hears it once, and nothing when the parent kept its
  // value.
  pendingStep = true
  nextTick(() => {
    pendingStep = false
    if (model.value !== before) fireFormEvents(fieldElement())
  })
}
</script>

<template>
  <NumberFieldRoot
    :model-value="model ?? null"
    :min="min"
    :max="max"
    :step="step"
    :format-options="formatOptions"
    :disabled="disabled"
    :readonly="readonly()"
    disable-wheel-change
    data-slot="number-input"
    :data-focused="focused && !disabled ? '' : undefined"
    :class="cn(numberInputVariants({ size, invalid: isInvalid }), props.class)"
    @update:model-value="update"
    @keydown.capture="markCommit"
    @blur.capture="markCommit"
    @keydown="endCommit"
    @focusout="endCommit"
  >
    <NumberFieldInput
      :id="fieldId()"
      ref="field"
      v-bind="fieldAttrs()"
      :aria-labelledby="join(attrs['aria-labelledby'], fieldContext?.labelId.value)"
      :aria-describedby="join(attrs['aria-describedby'], fieldContext?.describedBy.value)"
      :aria-invalid="ariaInvalid"
      :aria-roledescription="attr('aria-roledescription')"
      data-slot="number-input-field"
      class="h-full min-w-0 flex-1 bg-transparent pe-control-px-sm tabular-nums outline-hidden placeholder:text-subtle-foreground disabled:cursor-not-allowed"
      @focus="focused = true"
      @blur="focused = false"
    />
    <NumberFieldDecrement
      data-slot="number-input-decrement"
      :aria-label="decreaseLabel"
      :class="numberInputButtonVariants()"
      @mousedown.prevent
    >
      <Icon name="minus" class="size-4" />
    </NumberFieldDecrement>
    <NumberFieldIncrement
      data-slot="number-input-increment"
      :aria-label="increaseLabel"
      :class="numberInputButtonVariants()"
      @mousedown.prevent
    >
      <Icon name="add" class="size-4" />
    </NumberFieldIncrement>
    <input
      v-if="attr('name')"
      type="hidden"
      :name="attr('name')"
      :form="attr('form')"
      :value="model ?? ''"
      :disabled="disabled"
    />
  </NumberFieldRoot>
</template>
