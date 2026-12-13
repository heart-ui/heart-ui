<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { cn } from '@/lib/utils/utils'

interface FileUploadListProps {
  class?: ClassValue
}

const props = withDefaults(defineProps<FileUploadListProps>(), { class: undefined })
</script>

<template>
  <ul
    data-slot="file-upload-list"
    :class="cn('flex min-w-0 flex-col divide-y divide-border', props.class)"
  >
    <slot />
  </ul>
</template>
