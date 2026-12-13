<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { useId } from 'vue'
import { cn } from '@/lib/utils/utils'

interface FileUploadItemProps {
  /** The file's name. */
  name: string
  /** The size, as shown: "2.4 MB". */
  size?: string
  class?: ClassValue
}

const props = withDefaults(defineProps<FileUploadItemProps>(), {
  size: undefined,
  class: undefined,
})
const slots = defineSlots<{
  /** After the size on the second line, such as a status. */
  details?: () => unknown
  /** Buttons at the row's end; `nameId` names one with the file. */
  actions?: (props: { nameId: string }) => unknown
  /** Under the row, its full width, such as a progress bar or an error. */
  default?: (props: { nameId: string }) => unknown
}>()

const nameId = `${useId()}-name`
</script>

<template>
  <li
    data-slot="file-upload-item"
    :class="cn('flex min-w-0 flex-col gap-gap-sm py-gap-sm first:pt-0 last:pb-0', props.class)"
  >
    <div class="flex min-w-0 items-start gap-gap-sm">
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <p
          :id="nameId"
          data-slot="file-upload-item-name"
          class="text-sm font-medium wrap-anywhere text-foreground"
        >
          {{ props.name }}
        </p>
        <p
          v-if="props.size || slots.details"
          class="flex min-w-0 flex-wrap items-center gap-x-gap-sm text-xs text-muted-foreground"
        >
          <!-- A space between the size and the details, so they aren't read as one word. -->
          <span v-if="props.size" data-slot="file-upload-item-size">{{ props.size }}</span>
          {{ ' ' }}<slot name="details" />
        </p>
      </div>
      <div v-if="slots.actions" class="flex shrink-0 items-center gap-1">
        <slot name="actions" :name-id="nameId" />
      </div>
    </div>
    <slot :name-id="nameId" />
  </li>
</template>
