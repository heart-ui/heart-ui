<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { StepperTitle as RekaStepperTitle } from 'reka-ui'
import { computed, inject } from 'vue'
import { cn } from '@/lib/utils/utils'
import { stepperKey } from './Stepper.vue'
import { stepperItemKey, type StepState } from './StepperItem.vue'

interface StepperTitleProps {
  class?: ClassValue
}

const props = withDefaults(defineProps<StepperTitleProps>(), { class: undefined })

const stepper = inject(stepperKey, null)
const completedLabel = computed(() => stepper?.completedLabel.value ?? 'Completed')
const state = inject(
  stepperItemKey,
  computed<StepState>(() => 'inactive'),
)
</script>

<template>
  <!-- A span: the title sits inside the trigger button, where a heading isn't allowed. Being
       done is said in the trigger's name, after the title, not by colour alone. -->
  <RekaStepperTitle
    as="span"
    data-slot="stepper-title"
    :class="cn('text-sm font-medium', props.class)"
  >
    <slot />
    <span v-if="state === 'completed'" class="sr-only">{{ ` ${completedLabel}` }}</span>
  </RekaStepperTitle>
</template>
