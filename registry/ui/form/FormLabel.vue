<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { FieldLabel, injectFieldRootContext } from 'reka-ui'
import { Label } from '@/components/ui/label'

interface FormLabelProps {
  required?: boolean
  /** Read by screen readers in place of the required marker. */
  requiredLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HFormLabel' })

const props = withDefaults(defineProps<FormLabelProps>(), {
  requiredLabel: 'required',
  class: undefined,
})
// Outside a FormField there is no control to point at: a plain label, rather than Reka's throw.
const inField = injectFieldRootContext(null) !== null
</script>

<!-- Reka's FieldLabel points `for` at the field's control and gives the id its aria-labelledby
     names; `label` draws it and the required marker. -->
<template>
  <FieldLabel v-if="inField" as-child>
    <Label :required="props.required" :required-label="props.requiredLabel" :class="props.class">
      <slot />
    </Label>
  </FieldLabel>
  <Label
    v-else
    :required="props.required"
    :required-label="props.requiredLabel"
    :class="props.class"
  >
    <slot />
  </Label>
</template>
