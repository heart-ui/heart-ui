<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { injectFieldRootContext } from 'reka-ui'
import { computed, onBeforeUnmount, onMounted, ref, useAttrs } from 'vue'
import { cn } from '@/lib/utils/utils'
import { textareaVariants, type TextareaVariants } from './textarea.variants'

interface TextareaProps {
  size?: NonNullable<TextareaVariants['size']>
  invalid?: boolean
  /** Grows with its content; cap it with a `max-h-*` class. */
  autoresize?: boolean
  disabled?: boolean
  class?: ClassValue
}

// The caller's attributes are bound first, so `invalid` below wins over a passed aria-invalid.
defineOptions({ name: 'HTextarea', inheritAttrs: false })

const props = withDefaults(defineProps<TextareaProps>(), { size: 'md', class: undefined })
const model = defineModel<string>({ default: '' })
const attrs = useAttrs()
// Mirrors how Vue applies the attribute: null and false leave the field editable.
const readonly = computed(() =>
  [attrs.readonly, attrs.readOnly].some((value) => value != null && value !== false),
)
const element = ref<HTMLTextAreaElement>()
// Inside a Reka field (form's FormField) the field names and describes the textarea, and it registers
// as the field's control, so the label follows a caller's own id.
const fieldContext = injectFieldRootContext(null)
const isInvalid = computed(() => props.invalid || !!fieldContext?.invalid.value)
const fieldId = () => (attrs.id as string | undefined) ?? fieldContext?.fieldId.value
const join = (own: unknown, ids: string | undefined) =>
  [own, ids].filter(Boolean).join(' ') || undefined
let unregister: (() => void) | undefined
onMounted(() => {
  unregister = fieldContext?.registerControl({
    id: fieldId,
    element: () => element.value,
    getValue: () => model.value,
  })
})
onBeforeUnmount(() => unregister?.())
const ariaInvalid = computed(() =>
  isInvalid.value ? 'true' : (attrs['aria-invalid'] as 'true' | 'false' | undefined),
)
</script>

<template>
  <textarea
    :id="fieldId()"
    ref="element"
    v-bind="$attrs"
    v-model="model"
    :aria-labelledby="join(attrs['aria-labelledby'], fieldContext?.labelId.value)"
    :aria-describedby="join(attrs['aria-describedby'], fieldContext?.describedBy.value)"
    :disabled="props.disabled"
    :aria-invalid="ariaInvalid"
    :data-readonly="readonly ? '' : undefined"
    :class="
      cn(
        textareaVariants({
          size: props.size,
          invalid: isInvalid,
          autoresize: props.autoresize,
        }),
        props.class,
      )
    "
  />
</template>
