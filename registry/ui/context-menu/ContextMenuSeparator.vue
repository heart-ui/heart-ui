<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { ContextMenuSeparator as RekaContextMenuSeparator } from 'reka-ui'
import { cn } from '@/lib/utils/utils'

interface ContextMenuSeparatorProps {
  class?: ClassValue
}

const props = withDefaults(defineProps<ContextMenuSeparatorProps>(), { class: undefined })
</script>

<template>
  <RekaContextMenuSeparator :class="cn('-mx-1 my-1 h-px bg-border', props.class)" />
</template>
