<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { provide } from 'vue'
import { Dialog, DialogContent, DialogTitle, type DialogVariants } from '@/components/ui/dialog'
import { cn } from '@/lib/utils/utils'
import Command, { commandDialogKey } from './Command.vue'

interface CommandDialogProps {
  /** Hides items whose text doesn't contain the typed text; `false` for a list the caller loads. */
  filter?: boolean
  size?: NonNullable<DialogVariants['size']>
  /** The dialog's accessible name, heard by screen readers only. */
  titleLabel?: string
  class?: ClassValue
}

// The dialog root renders no element, so attributes go to the dialog element by hand.
defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<CommandDialogProps>(), {
  filter: true,
  size: 'md',
  titleLabel: 'Command palette',
  class: undefined,
})
const open = defineModel<boolean>('open', { default: false })
provide(commandDialogKey, { close: () => (open.value = false) })
</script>

<template>
  <Dialog v-model:open="open">
    <!-- The palette fills the dialog edge to edge: the dialog's body padding goes (`*:p-0`), and
         Escape or a click outside closes it, so it needs no close button. -->
    <DialogContent
      v-bind="$attrs"
      :size="props.size"
      :show-close="false"
      :class="cn('*:p-0', props.class)"
    >
      <DialogTitle class="sr-only">{{ props.titleLabel }}</DialogTitle>
      <Command
        :filter="props.filter"
        class="rounded-none border-0 bg-transparent shadow-none focus-within:ring-0 focus-within:ring-offset-0"
      >
        <slot />
      </Command>
    </DialogContent>
  </Dialog>
</template>
