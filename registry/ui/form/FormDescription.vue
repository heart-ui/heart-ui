<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { FieldDescription } from 'reka-ui'
import { cn } from '@/lib/utils/utils'

interface FormDescriptionProps {
  class?: ClassValue
}

defineOptions({ name: 'HFormDescription' })

const props = withDefaults(defineProps<FormDescriptionProps>(), { class: undefined })
</script>

<template>
  <FieldDescription
    data-slot="form-description"
    :class="cn('text-sm text-muted-foreground', props.class)"
  >
    <slot />
  </FieldDescription>
</template>
