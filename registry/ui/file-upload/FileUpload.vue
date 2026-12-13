<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { injectFieldRootContext } from 'reka-ui'
import { computed, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils/utils'
import type { FileUploadRejection } from './file-upload'

interface FileUploadProps {
  /** Types the picker offers and the zone takes, as the input's accept: ".pdf,image/*". Checked in the browser only. */
  accept?: string
  /** More than one file per choice or drop. */
  multiple?: boolean
  /** The largest file taken, in bytes. Checked in the browser only. */
  maxSize?: number
  /** The button can't be pressed and a drop is ignored. */
  disabled?: boolean
  /** The files chosen don't meet the form's rule: a danger edge, and `aria-invalid` on the button. */
  invalid?: boolean
  chooseLabel?: string
  /** The line before the button. */
  dropLabel?: string
  class?: ClassValue
}

const props = withDefaults(defineProps<FileUploadProps>(), {
  accept: undefined,
  maxSize: undefined,
  chooseLabel: 'Choose files',
  dropLabel: 'Drop files here, or',
  class: undefined,
})
const emit = defineEmits<{
  /** The chosen or dropped files that fit, in their order. */
  select: [files: File[]]
  /** The ones that don't, each with its reason. */
  reject: [rejections: FileUploadRejection[]]
}>()
defineSlots<{
  /** Replaces the line and the button; `open()` shows the picker. Bind `disabled` and `invalid` on a button of your own. */
  default?: (props: { open: () => void; disabled: boolean; invalid: boolean }) => unknown
}>()

const input = useTemplateRef<HTMLInputElement>('input')
const open = () => input.value?.click()

// Inside a Reka field (form's FormField) the field's label names the button, before its own text,
// and the field describes it, as on `input`.
const fieldContext = injectFieldRootContext(null)
const isInvalid = computed(() => props.invalid || !!fieldContext?.invalid.value)
const textId = `${useId()}-choose`
const join = (...ids: (string | undefined)[]) => ids.filter(Boolean).join(' ') || undefined
const trigger = useTemplateRef<{ $el: HTMLButtonElement }>('trigger')
let unregister: (() => void) | undefined
onMounted(() => {
  unregister = fieldContext?.registerControl({
    id: () => fieldContext.fieldId.value,
    element: () => trigger.value?.$el,
    getValue: () => undefined,
  })
})
onBeforeUnmount(() => unregister?.())

const wildcards = new Set(['audio/*', 'video/*', 'image/*', '*/*'])

function fits(file: File) {
  const tokens = (props.accept ?? '')
    .split(',')
    .map((token) => token.trim().toLowerCase())
    // As browsers do: only extensions, the three wildcards and bare types count.
    .filter(
      (token) =>
        token.startsWith('.') ||
        wildcards.has(token) ||
        (token.includes('/') && !token.endsWith('/*') && !token.includes(';')),
    )
  if (!tokens.length || tokens.includes('*/*')) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return tokens.some((token) =>
    token.startsWith('.')
      ? name.endsWith(token)
      : token.endsWith('/*')
        ? type.startsWith(token.slice(0, -1))
        : type === token,
  )
}

function take(chosen: File[], folders = new Set<File>()) {
  const taken: File[] = []
  const rejected: FileUploadRejection[] = []
  for (const file of chosen) {
    if (folders.has(file) || !fits(file)) rejected.push({ file, reason: 'type' })
    // Written so a maxSize that isn't a number rejects rather than takes every file.
    else if (props.maxSize !== undefined && !(file.size <= props.maxSize))
      rejected.push({ file, reason: 'size' })
    // The picker gives one file when multiple is off, but a drop can carry several.
    else if (!props.multiple && taken.length) rejected.push({ file, reason: 'count' })
    else taken.push(file)
  }
  if (taken.length) emit('select', taken)
  if (rejected.length) emit('reject', rejected)
}

function onChange() {
  const target = input.value!
  const chosen = [...(target.files ?? [])]
  // Cleared, so choosing the same file again fires another change.
  target.value = ''
  take(chosen)
}

// Children fire their own enter and leave as the drag crosses them, so the mark counts them.
const depth = ref(0)
watch(
  () => props.disabled,
  () => (depth.value = 0),
)
const carriesFiles = (event: DragEvent) => !!event.dataTransfer?.types.includes('Files')

// A disabled zone still takes the drop and does nothing with it, or the browser would leave the
// page to open the file.
function onDragEnter(event: DragEvent) {
  if (!carriesFiles(event)) return
  event.preventDefault()
  if (!props.disabled) depth.value += 1
}
function onDragOver(event: DragEvent) {
  if (!carriesFiles(event)) return
  event.preventDefault()
  event.dataTransfer!.dropEffect = props.disabled ? 'none' : 'copy'
}
function onDragLeave(event: DragEvent) {
  if (!carriesFiles(event) || props.disabled) return
  depth.value = Math.max(0, depth.value - 1)
}
function onDrop(event: DragEvent) {
  if (!carriesFiles(event)) return
  event.preventDefault()
  depth.value = 0
  if (props.disabled) return
  const data = event.dataTransfer!
  const items = [...(data.items ?? [])].filter((item) => item.kind === 'file')
  // A choice's change bubbles from the input to a form field, which validates on it; a drop
  // tells the field the same way.
  const zone = event.currentTarget as HTMLElement
  const changed = () => zone.dispatchEvent(new Event('change', { bubbles: true }))
  if (!items.length) {
    take([...data.files])
    return changed()
  }
  // A dropped folder arrives as a File that can't be read: it's rejected as not a file type.
  const folders = new Set<File>()
  const dropped = items.flatMap((item) => {
    const file = item.getAsFile()
    if (file && item.webkitGetAsEntry?.()?.isDirectory) folders.add(file)
    return file ? [file] : []
  })
  take(dropped, folders)
  changed()
}
</script>

<template>
  <div
    data-slot="file-upload"
    :data-dragging="depth > 0 ? '' : undefined"
    :data-disabled="props.disabled ? '' : undefined"
    :data-invalid="isInvalid ? '' : undefined"
    :class="
      cn(
        'flex min-w-0 flex-wrap items-center justify-center gap-gap-sm rounded-md border border-dashed border-border-control p-gap-lg text-center text-sm text-muted-foreground',
        'transition-colors duration-fast',
        'data-invalid:border-danger',
        // The disabled button carries the disabled state; the line stays readable beside it.
        'not-data-disabled:data-dragging:border-primary not-data-disabled:data-dragging:bg-primary-subtle not-data-disabled:data-dragging:text-primary-subtle-foreground',
        props.class,
      )
    "
    @dragenter="onDragEnter"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <slot :open="open" :disabled="props.disabled" :invalid="isInvalid">
      <span data-slot="file-upload-label" class="wrap-break-word">{{ props.dropLabel }}</span>
      {{ ' ' }}
      <Button
        :id="fieldContext?.fieldId.value"
        ref="trigger"
        variant="outline"
        type="button"
        data-slot="file-upload-trigger"
        :disabled="props.disabled"
        :aria-labelledby="fieldContext ? join(fieldContext.labelId.value, textId) : undefined"
        :aria-describedby="fieldContext?.describedBy.value"
        :aria-invalid="isInvalid ? 'true' : undefined"
        @click="open"
      >
        <span :id="textId">{{ props.chooseLabel }}</span>
      </Button>
    </slot>
    <input
      ref="input"
      type="file"
      hidden
      tabindex="-1"
      :accept="props.accept"
      :multiple="props.multiple"
      :disabled="props.disabled"
      @change="onChange"
    />
  </div>
</template>
