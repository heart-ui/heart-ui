<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { StepperDescription as RekaStepperDescription } from 'reka-ui'
import { cn } from '@/lib/utils/utils'

interface StepperDescriptionProps {
  class?: ClassValue
}

const props = withDefaults(defineProps<StepperDescriptionProps>(), { class: undefined })
</script>

<template>
  <RekaStepperDescription
    as="span"
    data-slot="stepper-description"
    :class="
      cn(
        'text-sm text-muted-foreground group-disabled/trigger:text-disabled-foreground',
        props.class,
      )
    "
  >
    <slot />
  </RekaStepperDescription>
</template>
