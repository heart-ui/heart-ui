<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { computed, nextTick, reactive, ref, useAttrs, useId, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Form, FormField, FormLabel, FormMessage } from '@/components/ui/form'
import type { FormError, FormExposed } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils/utils'

interface InlineEditRowProps {
  /** Names the field: shown above its value and its control, and in the Edit button's name. */
  label: string
  /** Checks a value on blur and on save; returns the message to show, or nothing. */
  validate?: (value: string) => string | undefined | Promise<string | undefined>
  /** Bind as `@save`. Awaited; a returned message shows under the field and keeps the row open. */
  onSave?: (value: string) => void | string | Promise<void | string>
  editLabel?: string
  saveLabel?: string
  cancelLabel?: string
  /** Shown in place of an empty value. */
  emptyLabel?: string
  /** Shown under the field when `@save` rejects, such as on a network failure. */
  saveErrorLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HInlineEditRow', inheritAttrs: false })

const props = withDefaults(defineProps<InlineEditRowProps>(), {
  validate: undefined,
  onSave: undefined,
  editLabel: 'Edit',
  saveLabel: 'Save',
  cancelLabel: 'Cancel',
  emptyLabel: 'Not set',
  saveErrorLabel: "Couldn't save. Try again.",
  class: undefined,
})
/** The saved value. */
const model = defineModel<string>({ default: '' })
/** Whether the row shows its control; works without a binding. */
const editing = defineModel<boolean>('editing', { default: false })
defineSlots<{
  /** Replaces the default input: bind `field` on a control that takes `v-model`. */
  control?(props: {
    field: { modelValue: string; 'onUpdate:modelValue': (value: string) => void }
  }): unknown
}>()

const attrs = useAttrs()
const valueId = `${useId()}-value`
const root = ref<HTMLElement>()
const form = ref<FormExposed<{ value: string }>>()
// A caller's nullable field (`null` from JSON) reads as empty.
const saved = computed(() => model.value ?? '')
const draft = reactive({ value: saved.value })
const update = (value: string) => (draft.value = value)

// Focus follows the row only while it is in the row. Pressing a row button keeps focus in the field
// (below), so a click that focuses nothing (Safari) still counts.
let requested = false
function focusIsHere() {
  const active = document.activeElement
  return !!active && !!root.value?.contains(active)
}
function focusControl() {
  const control = root.value?.querySelector<HTMLElement>(
    '[data-slot="form-field"] :is(input, textarea, select, button, [tabindex]:not([tabindex="-1"]))',
  )
  control?.focus()
  return control
}

// Each open or close starts a new run, so a save that settles after it is dropped.
let run = 0
const saving = ref(false)
let moveFocus = false
watch(
  editing,
  (open) => {
    run += 1
    saving.value = false
    if (open) draft.value = saved.value
    moveFocus = requested || focusIsHere()
    requested = false
  },
  { flush: 'pre' },
)
watch(
  editing,
  (open) => {
    if (!moveFocus || !root.value) return
    moveFocus = false
    if (!open) {
      root.value.querySelector<HTMLElement>('[data-slot="inline-edit-row-edit"]')?.focus()
      return
    }
    const control = focusControl()
    // The field registers its control after mount and renders again, which puts the caret at
    // the end; select once that render is done.
    if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)
      void nextTick(() => control.select())
  },
  { flush: 'post' },
)
// A value that arrives while the row is open and untouched replaces the draft.
watch(saved, (next, previous) => {
  if (editing.value && draft.value === previous) draft.value = next
})

function start() {
  requested = true
  editing.value = true
  // A parent that keeps the row closed never runs the watch that clears the request.
  void nextTick(() => (requested = false))
}

async function check(state: { value: string }): Promise<FormError<'value'>[]> {
  const message = await props.validate?.(state.value)
  return message ? [{ name: 'value', message }] : []
}

async function save() {
  const value = draft.value
  if (value === saved.value) {
    editing.value = false
    return
  }
  const mine = ++run
  saving.value = true
  let message: unknown
  try {
    message = await props.onSave?.(value)
  } catch {
    message = props.saveErrorLabel
  }
  if (mine !== run) return
  saving.value = false
  // Only a string is a message: an inline handler hands back whatever the request resolved to.
  if (typeof message === 'string' && message) {
    const here = focusIsHere()
    form.value?.setErrors([{ name: 'value', message }])
    // Focus on the field reads its message, as a failed check does.
    if (here) await nextTick(focusControl)
    return
  }
  model.value = value
  editing.value = false
}

function cancel() {
  // A save already sent may land on the server, so the row waits for it.
  if (!saving.value) editing.value = false
}
function onEscape(event: KeyboardEvent) {
  const target = event.target as Element | null
  // An Escape the control used (closing its list, ending a composition) isn't the row's.
  if (
    event.defaultPrevented ||
    event.isComposing ||
    target?.getAttribute('aria-expanded') === 'true'
  )
    return
  // The row's Escape never closes a drawer or dialog around it, nor during a save, which waits.
  event.stopPropagation()
  cancel()
}
</script>

<template>
  <div v-bind="attrs" ref="root" data-slot="inline-edit-row" :class="cn('min-w-0', props.class)">
    <!-- Unnamed, so a row adds no form landmark; the field's label names what is edited. -->
    <Form
      v-if="editing"
      ref="form"
      v-slot="{ loading }"
      :state="draft"
      :validate="check"
      class="min-w-0 gap-gap-md"
      novalidate
      @submit="save"
      @keydown.esc="onEscape"
    >
      <FormField name="value">
        <FormLabel class="wrap-anywhere">{{ props.label }}</FormLabel>
        <slot name="control" :field="{ modelValue: draft.value, 'onUpdate:modelValue': update }">
          <Input v-model="draft.value" />
        </slot>
        <FormMessage />
      </FormField>
      <!-- Pressing a button keeps focus in the field, so no blur check adds or clears the message
           and moves the buttons mid-click. -->
      <div class="flex flex-wrap justify-end gap-gap-sm" @mousedown.prevent>
        <Button
          type="button"
          variant="ghost"
          :aria-disabled="saving || undefined"
          :data-disabled="saving ? '' : undefined"
          @click="cancel"
        >
          {{ props.cancelLabel }}
        </Button>
        <Button type="submit" variant="outline" :loading="loading">{{ props.saveLabel }}</Button>
      </div>
    </Form>

    <div v-else class="flex min-w-0 flex-wrap items-center justify-end gap-gap-md">
      <dl class="flex min-w-0 flex-1 basis-1/2 flex-col gap-1">
        <dt class="text-sm text-muted-foreground wrap-anywhere">{{ props.label }}</dt>
        <dd
          :id="valueId"
          :class="cn('font-medium wrap-anywhere', !saved.trim() && 'text-muted-foreground')"
        >
          {{ saved.trim() ? saved : props.emptyLabel }}
        </dd>
      </dl>
      <Button
        type="button"
        variant="ghost"
        data-slot="inline-edit-row-edit"
        :aria-describedby="valueId"
        @click="start"
      >
        {{ props.editLabel }}<span class="sr-only"> {{ props.label }}</span>
      </Button>
    </div>
  </div>
</template>
