<script setup lang="ts">
import { computed } from 'vue'
import type { ClassValue } from 'clsx'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils/utils'

interface WizardFooterProps {
  /** The current step, from 1. */
  step: number
  /** How many steps the wizard has. */
  stepCount: number
  /** The step is being checked or saved: the primary button shows loading and Back waits. */
  loading?: boolean
  /** Back's text. */
  backLabel?: string
  /** The primary button's text before the last step. */
  nextLabel?: string
  /** The primary button's text on the last step, such as "Create customer". */
  finishLabel?: string
  class?: ClassValue
}

const props = withDefaults(defineProps<WizardFooterProps>(), {
  loading: false,
  backLabel: 'Back',
  nextLabel: 'Next',
  finishLabel: 'Finish',
  class: undefined,
})
defineOptions({ name: 'HWizardFooter' })
const emit = defineEmits<{ back: [] }>()
defineSlots<{ default?(): unknown }>()

// Clamped for display only: the caller owns `step`, so nothing is emitted back.
const last = computed(() => Math.max(Math.round(props.stepCount) || 1, 1))
const current = computed(() => {
  const step = Number.isNaN(props.step) ? 1 : Math.round(props.step)
  return Math.min(Math.max(step, 1), last.value)
})

function goBack() {
  // A save may still land, so Back waits for it.
  if (props.loading) return
  emit('back')
}
</script>

<template>
  <div
    data-slot="wizard-footer"
    :class="cn('flex flex-wrap items-center justify-end gap-gap-md', props.class)"
  >
    <div v-if="$slots.default" class="me-auto min-w-0">
      <slot />
    </div>
    <Button
      v-if="current > 1"
      type="button"
      variant="outline"
      :aria-disabled="props.loading ? 'true' : undefined"
      :data-disabled="props.loading ? '' : undefined"
      @mousedown.prevent
      @click="goBack"
    >
      {{ props.backLabel }}
    </Button>
    <!-- A press keeps focus in the field: leaving it may validate and move the buttons before
         mouseup, and the click would be lost. -->
    <Button type="submit" variant="primary" :loading="props.loading" @mousedown.prevent>
      {{ current === last ? props.finishLabel : props.nextLabel }}
    </Button>
  </div>
</template>
