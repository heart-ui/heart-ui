<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core'
import type { ClassValue } from 'clsx'
import { FieldRoot, injectFieldRootContext } from 'reka-ui'
import { computed, defineComponent, inject, onBeforeUnmount, provide, ref } from 'vue'
import { cn } from '@/lib/utils/utils'
import { formFieldErrorKey, formKey, matchesField } from './form'

interface FormFieldProps {
  /** The state key or dotted path whose errors this field shows. */
  name?: string
  /** Also shows errors whose name matches, for a control that edits an array (`items.0.qty`). */
  errorPattern?: RegExp
  /** Validates on input before the field's first blur. */
  eagerValidation?: boolean
  /** How long input waits before it validates, in milliseconds. */
  validateOnInputDelay?: number
  class?: ClassValue
}

defineOptions({ name: 'HFormField' })

defineSlots<{
  default?: (props: {
    /** Attributes for a control that doesn't read the field itself. */
    field: {
      id: string | undefined
      'aria-invalid': 'true' | undefined
      'aria-describedby': string | undefined
    }
    error: string | undefined
  }) => unknown
}>()

const props = withDefaults(defineProps<FormFieldProps>(), {
  name: undefined,
  errorPattern: undefined,
  validateOnInputDelay: 300,
  class: undefined,
})

const form = inject(formKey, undefined)
const error = computed(() => {
  const name = props.name
  if (name === undefined) return undefined
  return form?.errors.value.find((each) => matchesField(name, each.name, props.errorPattern))
})
provide(formFieldErrorKey, error)

// Reka's field context exists only below FieldRoot, so this child reads it: it gives the form
// the control's id (for an error's `id` and focus) and the slot its attributes.
const Scope = defineComponent({
  setup(_, { slots }) {
    const field = injectFieldRootContext()
    if (form)
      onBeforeUnmount(
        form.register({
          name: () => props.name,
          pattern: () => props.errorPattern,
          id: () => field.getControlId(),
        }),
      )
    return () =>
      slots.default?.({
        error: error.value?.message,
        field: {
          id: field.getControlId(),
          'aria-invalid': error.value ? 'true' : undefined,
          'aria-describedby': field.describedBy.value,
        },
      })
  },
})

const root = ref<{ $el: HTMLElement }>()
const name = () => (form ? props.name : undefined)
function validate() {
  const own = name()
  if (own !== undefined) void form!.validateField(own, props.errorPattern)
}
const validateLater = useDebounceFn(validate, () => props.validateOnInputDelay)
const on = (event: 'blur' | 'change' | 'input') => form!.validateOn.value.includes(event)

// The field hears its control through the native events that bubble to it, so any control works,
// native or not; Heart's Reka controls fire `input` and `change` for a user's change.
function focusin() {
  const own = name()
  if (own !== undefined) form!.touched.add(own)
}
// Focus that moves into the control's own popup (a select's list) hasn't left the field.
function staysInField(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  if (!next) return false
  if (root.value?.$el.contains(next)) return true
  const popup = (event.target as HTMLElement).getAttribute('aria-controls')
  return !!popup && !!document.getElementById(popup)?.contains(next)
}
function focusout(event: FocusEvent) {
  const own = name()
  if (own === undefined || staysInField(event)) return
  form!.blurred.add(own)
  if (on('blur')) validate()
}
function input() {
  const own = name()
  if (own === undefined) return
  form!.edited(own)
  if (on('input') && (props.eagerValidation || form!.blurred.has(own))) void validateLater()
}
// A text field fires `change` only as it loses focus, so the blur that follows validates it once.
// Not `number`: its step buttons and arrow keys fire `change` while it keeps focus.
function commitsOnBlur(target: EventTarget | null) {
  if (target instanceof HTMLTextAreaElement) return true
  return (
    target instanceof HTMLInputElement &&
    ['text', 'email', 'password', 'search', 'tel', 'url'].includes(target.type)
  )
}
function change(event: Event) {
  const own = name()
  if (own === undefined) return
  form!.edited(own)
  if (on('change') && !(on('blur') && commitsOnBlur(event.target))) validate()
}
</script>

<template>
  <FieldRoot
    ref="root"
    as="div"
    data-slot="form-field"
    :invalid="!!error"
    :class="cn('flex flex-col gap-gap-sm', props.class)"
    @focusin="focusin"
    @focusout="focusout"
    @input="input"
    @change="change"
  >
    <Scope v-slot="scope">
      <slot v-bind="scope" />
    </Scope>
  </FieldRoot>
</template>
