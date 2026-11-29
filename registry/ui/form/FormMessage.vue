<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { FieldError } from 'reka-ui'
import { inject } from 'vue'
import { cn } from '@/lib/utils/utils'
import { formFieldErrorKey } from './form'

interface FormMessageProps {
  class?: ClassValue
}

defineOptions({ name: 'HFormMessage' })

const props = withDefaults(defineProps<FormMessageProps>(), { class: undefined })
const error = inject(formFieldErrorKey, undefined)
</script>

<!-- Reka's FieldError shows while the field is invalid (FormField sets that from the form's
     errors) and adds its id to the control's aria-describedby. The text is the form's error. Gated on
     it too: Reka's Presence would keep the message a moment after the error clears. -->
<template>
  <FieldError
    v-if="error"
    as="p"
    data-slot="form-message"
    :class="cn('text-sm text-danger-subtle-foreground', props.class)"
  >
    <slot :message="error.message">{{ error.message }}</slot>
  </FieldError>
</template>
