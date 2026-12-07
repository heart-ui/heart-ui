<script setup lang="ts">
import type { ClassValue } from 'clsx'
import {
  type ComponentPublicInstance,
  onBeforeUnmount,
  ref,
  useAttrs,
  useId,
  useTemplateRef,
  watch,
} from 'vue'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import type { FileUploadPanelFile, FileUploadPanelRejection } from './file-upload-panel'

interface FileUploadPanelProps {
  /** Names the panel, as a form field's label does. */
  title: string
  /** What files fit, such as "PDF or image, up to 10 MB"; read with the title. */
  description?: string
  /** The files chosen so far, in the order shown. */
  files?: FileUploadPanelFile[]
  /** Types the picker offers and the panel takes, as the input's accept: ".pdf,image/*". Checked in the browser only. */
  accept?: string
  /** More than one file per choice. */
  multiple?: boolean
  /** The largest file the panel takes, in bytes. Checked in the browser only. */
  maxSize?: number
  /** The heading level of the title. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  chooseLabel?: string
  emptyLabel?: string
  /** Read before a file's name on its remove button. */
  removeLabel?: string
  /** Read before a file's name on its retry button. */
  retryLabel?: string
  uploadingLabel?: string
  uploadedLabel?: string
  failedLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HFileUploadPanel', inheritAttrs: false })

const props = withDefaults(defineProps<FileUploadPanelProps>(), {
  description: undefined,
  files: () => [],
  accept: undefined,
  multiple: true,
  maxSize: undefined,
  headingLevel: 2,
  chooseLabel: 'Choose files',
  emptyLabel: 'No files yet',
  removeLabel: 'Remove',
  retryLabel: 'Try again',
  uploadingLabel: 'Uploading',
  uploadedLabel: 'Uploaded',
  failedLabel: 'Upload failed',
  class: undefined,
})
const emit = defineEmits<{
  /** The chosen files that fit `accept` and `maxSize`. */
  select: [files: File[]]
  /** The chosen files that don't, each with its reason. */
  reject: [rejections: FileUploadPanelRejection[]]
  /** Cancel an upload or drop a file. */
  remove: [id: string]
  /** Upload a failed file again. */
  retry: [id: string]
}>()

const id = useId()
const headingId = `${id}-title`
const descriptionId = `${id}-description`
const partId = (index: number, part: string) => `${id}-file-${index}-${part}`
// A caller's own label or description ids join the panel's rather than replace them.
const attrs = useAttrs()
const join = (own: unknown, ids: string | undefined) =>
  [own, ids].filter(Boolean).join(' ') || undefined
const statusOf = (file: FileUploadPanelFile) => file.status ?? 'done'

const input = useTemplateRef<HTMLInputElement>('input')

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

function onChange() {
  const target = input.value!
  const chosen = [...(target.files ?? [])]
  // Cleared, so choosing the same file again fires another change.
  target.value = ''
  const taken: File[] = []
  const rejected: FileUploadPanelRejection[] = []
  for (const file of chosen) {
    if (!fits(file)) rejected.push({ file, reason: 'type' })
    // Written so a maxSize that isn't a number rejects rather than takes every file.
    else if (props.maxSize !== undefined && !(file.size <= props.maxSize))
      rejected.push({ file, reason: 'size' })
    else taken.push(file)
  }
  if (taken.length) emit('select', taken)
  if (rejected.length) emit('reject', rejected)
}

// A remove or retry button may hold focus when its choice removes it. Focus then moves to the
// nearest remove button, or to Choose files, rather than to the page.
const card = useTemplateRef<ComponentPublicInstance>('card')
const chooseButton = useTemplateRef<ComponentPublicInstance>('choose')
const elementOf = (instance: ComponentPublicInstance | null) =>
  (instance?.$el as HTMLElement | undefined) ?? null
// The focused element as seen from the block's own root, which may be a shadow root.
const activeIn = (node: Node) => (node.getRootNode() as Document | ShadowRoot).activeElement
let focused: { element: Element; fileId: string | undefined; index: number } | null = null
// Keyed to the files, not to the panel's own updates: the rows render in the card's slot, so a
// list the page changes in place updates the card alone.
const rowsKey = () => JSON.stringify(props.files.map((file) => [file.id, statusOf(file)]))
watch(rowsKey, () => {
  focused = null
  const root = elementOf(card.value)
  const active = root && activeIn(root)
  if (!active || !root.contains(active)) return
  const row = active.closest<HTMLElement>('[data-slot="file-upload-panel-file"]')
  const rows = [...root.querySelectorAll('[data-slot="file-upload-panel-file"]')]
  focused = { element: active, fileId: row?.dataset.fileId, index: row ? rows.indexOf(row) : -1 }
})
watch(
  rowsKey,
  () => {
    const was = focused
    focused = null
    if (!was || was.element.isConnected || was.fileId === undefined) return
    const root = elementOf(card.value)
    if (!root) return
    const rows = [...root.querySelectorAll<HTMLElement>('[data-slot="file-upload-panel-file"]')]
    const row =
      rows.find((one) => one.dataset.fileId === was.fileId) ??
      rows[Math.min(was.index, rows.length - 1)]
    const target =
      row?.querySelector<HTMLElement>('[data-slot="file-upload-panel-remove"]') ??
      elementOf(chooseButton.value)
    target?.focus()
  },
  { flush: 'post' },
)

// An upload that ends is said in the status region, which is mounted empty. The region is cleared
// and filled a frame later, so the same words twice are read twice; uploads that end before then
// are said together.
type Said = { name: string; label: string }
const said = ref<Said[]>([])
let pending: Said[] = []
let timer: ReturnType<typeof setTimeout> | undefined
let frame: number | undefined
watch(
  () => props.files.map((file) => [file.id, statusOf(file)] as const),
  (now, before) => {
    const was = new Map(before)
    const count = pending.length
    now.forEach(([fileId, status], index) => {
      if (was.get(fileId) !== 'uploading' || status === 'uploading') return
      const label = status === 'error' ? props.failedLabel : props.uploadedLabel
      pending.push({ name: props.files[index]!.name, label })
    })
    if (pending.length === count) return
    said.value = []
    if (frame !== undefined) cancelAnimationFrame(frame)
    clearTimeout(timer)
    frame = requestAnimationFrame(() => {
      timer = setTimeout(() => {
        said.value = pending
        pending = []
      })
    })
  },
)
onBeforeUnmount(() => {
  if (frame !== undefined) cancelAnimationFrame(frame)
  clearTimeout(timer)
})
</script>

<template>
  <!-- A group rather than a region, as form-section: it sits among the form's fields. Relative:
       the screen-reader-only status is placed here. -->
  <Card
    ref="card"
    v-bind="attrs"
    role="group"
    :aria-labelledby="join(attrs['aria-labelledby'], headingId)"
    :aria-describedby="
      join(attrs['aria-describedby'], props.description ? descriptionId : undefined)
    "
    data-slot="file-upload-panel"
    :class="cn('relative min-w-0', props.class)"
  >
    <CardHeader class="min-w-0">
      <CardTitle
        :id="headingId"
        :as="`h${props.headingLevel}`"
        data-slot="file-upload-panel-title"
        class="wrap-break-word"
      >
        {{ props.title }}
      </CardTitle>
      <CardDescription
        v-if="props.description"
        :id="descriptionId"
        data-slot="file-upload-panel-description"
        class="wrap-break-word"
      >
        {{ props.description }}
      </CardDescription>
    </CardHeader>

    <CardContent class="min-w-0">
      <p role="status" data-slot="file-upload-panel-status" class="sr-only">
        <span v-for="(item, index) in said" :key="index" class="block">
          <span>{{ item.name }}</span> <span>{{ item.label }}</span>
        </span>
      </p>

      <p
        v-if="!props.files.length"
        data-slot="file-upload-panel-empty"
        class="text-sm text-muted-foreground"
      >
        {{ props.emptyLabel }}
      </p>

      <ul v-else data-slot="file-upload-panel-list" class="flex flex-col divide-y divide-border">
        <li
          v-for="(file, index) in props.files"
          :key="file.id"
          :data-file-id="file.id"
          data-slot="file-upload-panel-file"
          class="flex min-w-0 flex-col gap-gap-sm py-gap-sm first:pt-0 last:pb-0"
        >
          <!-- Name and status beside the buttons; the bar and the error run the row's width. -->
          <div class="flex min-w-0 items-start gap-gap-sm">
            <div class="flex min-w-0 flex-1 flex-col gap-1">
              <p
                :id="partId(index, 'name')"
                data-slot="file-upload-panel-name"
                class="text-sm font-medium wrap-anywhere text-foreground"
              >
                {{ file.name }}
              </p>
              <p
                class="flex min-w-0 flex-wrap items-center gap-x-gap-sm text-xs text-muted-foreground"
              >
                <span v-if="file.size" data-slot="file-upload-panel-size">{{ file.size }}</span>
                <span
                  data-slot="file-upload-panel-file-status"
                  :class="
                    cn(
                      'inline-flex items-center gap-1',
                      statusOf(file) === 'error' && 'text-danger-subtle-foreground',
                    )
                  "
                >
                  <Icon v-if="statusOf(file) === 'done'" name="check" class="size-3.5 shrink-0" />
                  <Icon
                    v-else-if="statusOf(file) === 'error'"
                    name="error"
                    class="size-3.5 shrink-0"
                  />
                  <span :id="partId(index, 'status')">
                    {{
                      statusOf(file) === 'uploading'
                        ? props.uploadingLabel
                        : statusOf(file) === 'error'
                          ? props.failedLabel
                          : props.uploadedLabel
                    }}
                  </span>
                </span>
              </p>
            </div>
            <div class="flex shrink-0 items-center gap-1">
              <Button
                v-if="statusOf(file) === 'error'"
                variant="outline"
                data-slot="file-upload-panel-retry"
                :aria-labelledby="`${partId(index, 'retry')} ${partId(index, 'name')}`"
                @click="emit('retry', file.id)"
              >
                <span :id="partId(index, 'retry')">{{ props.retryLabel }}</span>
              </Button>
              <Button
                variant="ghost"
                data-slot="file-upload-panel-remove"
                class="w-control-md px-0"
                :aria-labelledby="`${partId(index, 'remove')} ${partId(index, 'name')}`"
                @click="emit('remove', file.id)"
              >
                <Icon name="close" class="size-4" />
                <span :id="partId(index, 'remove')" class="sr-only">{{ props.removeLabel }}</span>
              </Button>
            </div>
          </div>
          <!-- Muted hover: the track's muted doesn't show on a dark card, and a darker one hides
               the fill in light mode. -->
          <Progress
            v-if="statusOf(file) === 'uploading'"
            :model-value="file.progress ?? null"
            :aria-labelledby="`${partId(index, 'status')} ${partId(index, 'name')}`"
            class="bg-muted-hover"
          />
          <p
            v-if="statusOf(file) === 'error' && file.error"
            data-slot="file-upload-panel-error"
            class="text-sm wrap-anywhere text-danger-subtle-foreground"
          >
            {{ file.error }}
          </p>
        </li>
      </ul>
    </CardContent>

    <CardFooter class="min-w-0">
      <Button ref="choose" variant="outline" type="button" @click="input?.click()">
        <template #leading><Icon name="add" class="size-4" /></template>
        {{ props.chooseLabel }}
      </Button>
      <input
        ref="input"
        type="file"
        hidden
        tabindex="-1"
        :accept="props.accept"
        :multiple="props.multiple"
        @change="onChange"
      />
    </CardFooter>
  </Card>
</template>
