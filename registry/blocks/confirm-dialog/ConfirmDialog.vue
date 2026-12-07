<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { ref, useAttrs, watch } from 'vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

interface ConfirmDialogProps {
  /** The question, naming the action and what it acts on: "Delete Website redesign?". */
  title: string
  /** What the action changes and whether it can be undone. */
  description?: string
  /** The confirm button's variant: `danger` for a destructive action. */
  variant?: 'danger' | 'primary'
  /** Bind as `@confirm`. Awaited; a returned message shows in the dialog and keeps it open. */
  onConfirm?: () => void | string | Promise<void | string>
  confirmLabel?: string
  cancelLabel?: string
  /** Shown in the dialog when `@confirm` rejects, such as on a network failure. */
  confirmErrorLabel?: string
  class?: ClassValue
}

// Attributes belong on the dialog box, not on the trigger beside it.
defineOptions({ name: 'HConfirmDialog', inheritAttrs: false })

const props = withDefaults(defineProps<ConfirmDialogProps>(), {
  description: undefined,
  variant: 'danger',
  onConfirm: undefined,
  confirmLabel: 'Confirm',
  cancelLabel: 'Cancel',
  confirmErrorLabel: "Couldn't finish. Try again.",
  class: undefined,
})
const emit = defineEmits<{
  /** After the dialog has closed: move focus here when the action removed its trigger. */
  close: []
}>()
const open = defineModel<boolean>('open', { default: false })
defineSlots<{
  /** The control that opens the dialog, such as a `Button`. */
  trigger?(): unknown
}>()

const attrs = useAttrs()
const confirming = ref(false)
const message = ref('')

// Each open or close starts a new run, so a confirm that settles after it is dropped. The message
// stays while the dialog plays its exit animation, and clears on the next opening.
let run = 0
watch(open, (now) => {
  run += 1
  confirming.value = false
  if (now) message.value = ''
})

// Opened from a menu item, the dialog would return focus to that item, which the closed menu has
// removed; the button of the outermost menu takes it instead (a submenu's trigger is an item too).
let menuButton: HTMLElement | null = null
function outerMenuButton() {
  let button: HTMLElement | null = null
  // Markup a caller builds can label menus in a cycle, so each menu is read once.
  const seen = new Set<Element>()
  let menu = document.activeElement?.closest('[role="menu"]')
  while (menu && !seen.has(menu)) {
    seen.add(menu)
    const id = menu.getAttribute('aria-labelledby')?.trim().split(/\s+/)[0]
    const label = id ? document.getElementById(id) : null
    if (!label) break
    button = label
    menu = label.closest('[role="menu"]')
  }
  return button
}
watch(
  open,
  (now) => {
    if (now) menuButton = outerMenuButton()
  },
  { flush: 'pre' },
)
function returnFocus(event: Event) {
  const button = menuButton
  menuButton = null
  if (!button?.isConnected) return
  event.preventDefault()
  button.focus()
}

async function confirm() {
  if (confirming.value) return
  const mine = ++run
  confirming.value = true
  message.value = ''
  let result: unknown
  try {
    result = await props.onConfirm?.()
  } catch {
    result = props.confirmErrorLabel
  }
  if (mine !== run) return
  confirming.value = false
  // Only a string is a message: an inline handler hands back whatever the action resolved to.
  if (typeof result === 'string' && result) message.value = result
  else open.value = false
}

function cancel() {
  // The action may already be under way on the server, so the dialog waits for it.
  if (!confirming.value) open.value = false
}

// An alert dialog asks for an answer: a stray click beside it is not one.
function keepOpen(event: Event) {
  event.preventDefault()
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogTrigger v-if="$slots.trigger" as-child><slot name="trigger" /></DialogTrigger>
    <DialogContent
      v-bind="attrs"
      role="alertdialog"
      size="sm"
      :show-close="false"
      :dismissible="!confirming"
      :class="props.class"
      @interact-outside="keepOpen"
      @close-auto-focus="returnFocus"
      @close="emit('close')"
    >
      <DialogHeader>
        <DialogTitle class="wrap-anywhere">{{ props.title }}</DialogTitle>
        <DialogDescription v-if="props.description" class="wrap-anywhere">
          {{ props.description }}
        </DialogDescription>
      </DialogHeader>
      <Alert v-if="message" variant="danger">
        <AlertDescription class="wrap-anywhere">{{ message }}</AlertDescription>
      </Alert>
      <!-- Cancel comes first, so it takes focus on open; the confirm is last. -->
      <DialogFooter>
        <Button
          variant="ghost"
          :aria-disabled="confirming || undefined"
          :data-disabled="confirming ? '' : undefined"
          @click="cancel"
        >
          {{ props.cancelLabel }}
        </Button>
        <Button :variant="props.variant" :loading="confirming" @click="confirm">
          {{ props.confirmLabel }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
