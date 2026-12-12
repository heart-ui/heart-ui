<script setup lang="ts">
import type { ClassValue } from 'clsx'
import {
  injectFieldRootContext,
  TagsInputInput,
  TagsInputItem,
  TagsInputItemDelete,
  TagsInputRoot,
} from 'reka-ui'
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  useId,
  useTemplateRef,
} from 'vue'
import { fireFormEvents } from '@/lib/form-control'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import {
  tagsInputTagVariants,
  tagsInputVariants,
  type TagsInputVariants,
} from './tags-input.variants'

interface TagsInputProps {
  size?: NonNullable<TagsInputVariants['size']>
  invalid?: boolean
  disabled?: boolean
  /** No more tags than this; a further one is refused. */
  max?: number
  /** Accessible name of each tag's remove button, followed by the tag's text. */
  removeLabel?: string
  /** Applied to the wrapper; every other attribute goes to the text `input`. */
  class?: ClassValue
}

defineOptions({ name: 'HTagsInput', inheritAttrs: false })

const props = withDefaults(defineProps<TagsInputProps>(), {
  size: 'md',
  max: undefined,
  removeLabel: 'Remove',
  class: undefined,
})
const model = defineModel<string[]>({ default: () => [] })
const emit = defineEmits<{ invalid: [text: string] }>()
const attrs = useAttrs()
const id = useId()

const attr = (key: string) => attrs[key] as string | undefined
// Mirrors how Vue applies a boolean attribute: null and false leave it off.
const has = (...keys: string[]) => keys.some((key) => attrs[key] != null && attrs[key] !== false)
const readonly = () => has('readonly', 'readOnly')
const required = () => has('required')
// `name` goes to hidden inputs, one per tag; Reka's own hidden input fires form events for every
// change, the page's included. `form` goes to them and to the text input. `dir` stays on the box.
// `required` asks for a tag, not for text: the text input is empty between tags.
const boxOnly = ['name', 'dir', 'required']
// Read in the render: a computed doesn't track the attrs proxy reliably.
function fieldAttrs() {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => !boxOnly.includes(key)))
}

// Inside a Reka field (form's FormField) the field names and describes the text input, as on
// `input`.
const fieldContext = injectFieldRootContext(null)
const isInvalid = computed(() => props.invalid || !!fieldContext?.invalid.value)
const fieldId = () => attr('id') ?? fieldContext?.fieldId.value
const join = (own: unknown, ids: string | undefined) =>
  [own, ids].filter(Boolean).join(' ') || undefined
const textComponent = useTemplateRef<{ $el: HTMLInputElement }>('text')
const textElement = () => textComponent.value?.$el
let unregister: (() => void) | undefined
onMounted(() => {
  unregister = fieldContext?.registerControl({
    id: fieldId,
    element: textElement,
    getValue: () => model.value,
  })
})
onBeforeUnmount(() => unregister?.())
const ariaInvalid = computed(() =>
  isInvalid.value ? 'true' : (attrs['aria-invalid'] as 'true' | 'false' | undefined),
)

// Reka writes dir="ltr" on its root unless told otherwise, and reads it for the arrow keys. Our
// element writes only a dir the caller set; Reka gets the computed direction, read again whenever
// a dir changes on the page.
const box = useTemplateRef<HTMLElement>('box')
const direction = ref<'ltr' | 'rtl'>()
function readDirection() {
  if (!box.value) return
  direction.value = getComputedStyle(box.value).direction === 'rtl' ? 'rtl' : 'ltr'
}
let directionObserver: MutationObserver | undefined
onMounted(() => {
  readDirection()
  directionObserver = new MutationObserver(readDirection)
  directionObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['dir'],
    subtree: true,
  })
})
onBeforeUnmount(() => directionObserver?.disconnect())

// Every refusal (typed or pasted, a duplicate or past `max`) shows the danger border until the text
// changes or a tag is added or removed; Reka marks only a typed duplicate. A person's typing clears
// it on `beforeinput`, which runs before Reka's `input` handler can refuse a comma-ended tag, and
// which the form events fired after an update don't trigger.
const refused = ref(false)

// Reka keeps its own copy of the tags and follows ours only when ours changes, so a parent that
// keeps its value gets Reka a fresh copy, or Reka would show and count a tag the parent refused.
const resyncs = ref(0)
const rekaValue = computed(() => (resyncs.value, [...model.value]))
function update(next: string[]) {
  const before = model.value
  refused.value = false
  model.value = next
  // Reka emits only for a person's add or remove; the form hears it as an edit of the field.
  nextTick(() => {
    if (model.value === before) resyncs.value++
    else fireFormEvents(textElement())
  })
}

// The text input is as tall as a tag, so a row of tags and text stays the size's height.
const fieldHeights = { sm: 'h-5', md: 'h-6', lg: 'h-7' } as const

// A press anywhere in the box, a remove button included, keeps focus in the text input: leaving
// it would add the half-typed text as a tag.
function keepFocus(event: MouseEvent) {
  if (event.target === textElement()) return
  event.preventDefault()
  if (!props.disabled) textElement()?.focus()
}

// Blank text adds nothing. Reka would run its max and duplicate checks on it and refuse it, so
// it is cleared in the capture phase, before Reka's Enter and blur handlers read it.
function clearBlank(event: Event) {
  if (event instanceof KeyboardEvent && event.key !== 'Enter') return
  const field = textElement()
  if (event.target === field && field && field.value.trim() === '') field.value = ''
}

function refuse(text: string) {
  refused.value = true
  emit('invalid', text)
}

// A paste adds its comma- or line-separated pieces here rather than in Reka, which counts blank pieces
// toward `max` and as duplicates of each other.
function pasteTags(event: ClipboardEvent) {
  event.preventDefault()
  if (props.disabled || readonly()) return
  const pieces = (event.clipboardData?.getData('text') ?? '').split(/,|\r?\n/)
  const next = [...model.value]
  const refusals: string[] = []
  for (const piece of pieces.map((text) => text.trim()).filter(Boolean)) {
    if (next.includes(piece) || (props.max && next.length >= props.max)) refusals.push(piece)
    else next.push(piece)
  }
  if (next.length > model.value.length) update(next)
  refusals.forEach(refuse)
}
</script>

<template>
  <TagsInputRoot
    :model-value="rekaValue"
    :max="max ?? 0"
    :disabled="disabled"
    :dir="direction"
    :convert-value="(text: string) => text.trim()"
    add-on-blur
    as-child
    @update:model-value="update"
    @invalid="refuse"
  >
    <div
      ref="box"
      :dir="attr('dir')"
      data-slot="tags-input"
      :data-refused="refused ? '' : undefined"
      :data-readonly="readonly() ? '' : undefined"
      :class="cn(tagsInputVariants({ size, invalid: isInvalid }), props.class)"
      @focusin="readDirection"
      @mousedown="keepFocus"
      @keydown.capture="clearBlank"
      @blur.capture="clearBlank"
    >
      <span :id="`${id}-remove`" hidden>{{ removeLabel }}</span>
      <TagsInputItem
        v-for="(tag, index) in model"
        :key="tag"
        :value="tag"
        :disabled="readonly()"
        :aria-labelledby="`${id}-tag-${index}`"
        data-slot="tags-input-tag"
        :class="tagsInputTagVariants({ size })"
      >
        <span :id="`${id}-tag-${index}`" class="truncate">{{ tag }}</span>
        <TagsInputItemDelete
          v-if="!readonly()"
          :aria-labelledby="`${id}-remove ${id}-tag-${index}`"
          :disabled="disabled"
          data-slot="tags-input-remove"
          class="inline-flex h-full items-center rounded-e-sm px-1 text-muted-foreground transition-colors duration-fast not-disabled:hover:bg-muted-hover not-disabled:hover:text-foreground disabled:cursor-not-allowed"
        >
          <Icon name="close" class="size-3" />
        </TagsInputItemDelete>
      </TagsInputItem>
      <TagsInputInput
        :id="fieldId()"
        ref="text"
        v-bind="fieldAttrs()"
        :aria-labelledby="join(attrs['aria-labelledby'], fieldContext?.labelId.value)"
        :aria-describedby="join(attrs['aria-describedby'], fieldContext?.describedBy.value)"
        :aria-invalid="ariaInvalid"
        :required="required() && model.length === 0"
        :aria-required="required() ? 'true' : undefined"
        data-slot="tags-input-field"
        :class="[
          fieldHeights[size],
          'min-w-20 flex-1 bg-transparent outline-hidden placeholder:text-subtle-foreground disabled:cursor-not-allowed',
        ]"
        @paste="pasteTags"
        @beforeinput="refused = false"
      />
      <template v-if="attr('name')">
        <input
          v-for="tag in model"
          :key="tag"
          type="hidden"
          :name="attr('name')"
          :form="attr('form')"
          :value="tag"
          :disabled="disabled"
        />
      </template>
    </div>
  </TagsInputRoot>
</template>
