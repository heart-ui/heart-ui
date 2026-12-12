<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { usePageLandmark } from '@/lib/landmark/landmark'
import { cn } from '@/lib/utils/utils'

interface DetailPageProps {
  class?: ClassValue
}

defineOptions({ name: 'HDetailPage' })

const props = withDefaults(defineProps<DetailPageProps>(), { class: undefined })
const slots = defineSlots<{
  header?(): unknown
  summary?(): unknown
  main?(): unknown
  aside?(): unknown
}>()

// The page's main, unless app-shell (or a layout around this one) already renders it.
const landmark = usePageLandmark()
</script>

<template>
  <component :is="landmark" :class="cn('flex min-w-0 flex-col gap-section-gap', props.class)">
    <div v-if="slots.header" data-slot="detail-page-header">
      <slot name="header" />
    </div>
    <div v-if="slots.summary" data-slot="detail-page-summary" class="min-w-0">
      <slot name="summary" />
    </div>
    <!-- From 1024 px, not 768: beside the sidebar a third of a 768 px window is too narrow. -->
    <div
      v-if="slots.main || slots.aside"
      :class="cn('grid min-w-0 gap-gap-lg', slots.main && slots.aside && 'lg:grid-cols-3')"
    >
      <div
        v-if="slots.main"
        data-slot="detail-page-main"
        :class="cn('min-w-0', slots.aside && 'lg:col-span-2')"
      >
        <slot name="main" />
      </div>
      <div v-if="slots.aside" data-slot="detail-page-aside" class="min-w-0">
        <slot name="aside" />
      </div>
    </div>
  </component>
</template>
