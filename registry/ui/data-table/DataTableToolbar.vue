<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { cn } from '@/lib/utils/utils'

interface DataTableToolbarProps {
  class?: ClassValue
}

defineOptions({ name: 'HDataTableToolbar' })

const props = withDefaults(defineProps<DataTableToolbarProps>(), { class: undefined })
defineSlots<{ default?(): unknown }>()
</script>

<template>
  <div
    data-slot="data-table-toolbar"
    :class="cn('flex w-full min-w-0 flex-wrap items-center gap-gap-sm', props.class)"
  >
    <slot />
  </div>
</template>
