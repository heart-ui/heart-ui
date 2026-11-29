<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { FieldLabel } from 'reka-ui'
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
</script>

<!-- Reka's FieldLabel points `for` at the field's control and gives the id its aria-labelledby
     names; `label` draws it and the required marker. -->
<template>
  <FieldLabel as-child>
    <Label :required="props.required" :required-label="props.requiredLabel" :class="props.class">
      <slot />
    </Label>
  </FieldLabel>
</template>
