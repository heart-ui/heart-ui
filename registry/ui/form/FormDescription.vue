<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { FieldDescription, injectFieldRootContext } from 'reka-ui'
import { cn } from '@/lib/utils/utils'

interface FormDescriptionProps {
  class?: ClassValue
}

defineOptions({ name: 'HFormDescription' })

const props = withDefaults(defineProps<FormDescriptionProps>(), { class: undefined })
// Outside a FormField there is no field to describe: plain text, rather than Reka's throw.
const inField = injectFieldRootContext(null) !== null
</script>

<template>
  <FieldDescription
    v-if="inField"
    data-slot="form-description"
    :class="cn('text-sm text-muted-foreground', props.class)"
  >
    <slot />
  </FieldDescription>
  <p v-else data-slot="form-description" :class="cn('text-sm text-muted-foreground', props.class)">
    <slot />
  </p>
</template>
