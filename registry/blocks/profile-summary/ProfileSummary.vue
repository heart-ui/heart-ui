<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { computed, onBeforeUpdate, onMounted, onUpdated, ref, useTemplateRef } from 'vue'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils/utils'
import type { ProfileSummaryField, ProfileSummaryPerson } from './profile-summary'

interface ProfileSummaryProps {
  person?: ProfileSummaryPerson
  fields?: ProfileSummaryField[]
  loading?: boolean
  /** The profile couldn't load: the error message and a retry button show. */
  error?: boolean
  /** The heading level of the name: 2 under page-header's h1. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  /** Shown under the name when there are no fields. */
  emptyLabel?: string
  /** Read by screen readers while loading. */
  loadingLabel?: string
  errorLabel?: string
  retryLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HProfileSummary' })

const props = withDefaults(defineProps<ProfileSummaryProps>(), {
  person: undefined,
  fields: () => [],
  loading: false,
  error: false,
  headingLevel: 2,
  emptyLabel: 'No details yet.',
  loadingLabel: 'Loading profile',
  errorLabel: "Profile couldn't load",
  retryLabel: 'Try again',
  class: undefined,
})
const emit = defineEmits<{ retry: [] }>()
const slots = defineSlots<{
  /** Actions on the person, such as Edit, beside the name. */
  actions?(): unknown
  /** A field's value, such as a mailto link, in place of its text. */
  value?(props: { field: ProfileSummaryField }): unknown
}>()

// The first letter or digit of the first and last words that hold one, leaving out a bracketed
// note after the name, such as pronouns. A letter is its whole grapheme, accents and all, composed
// after upper-casing; upper-cased without the runtime's locale, so the server and the browser
// agree; a letter that upper-cases to two ('ß' to 'SS') keeps the first. Matches user-menu's.
const graphemes = (text: string) =>
  [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map(
    ({ segment }) => segment,
  )
const initials = computed(() => {
  if (!props.person) return ''
  if (props.person.initials) return props.person.initials
  const words = props.person.name
    .trim()
    .normalize('NFC')
    .replace(/\s[([{][^)\]}]*[)\]}]/gu, ' ')
    .split(/\s+/)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+/u, ''))
    .filter(Boolean)
  const first = (word?: string) =>
    word ? graphemes(graphemes(word)[0]!.toUpperCase().normalize('NFC'))[0]! : ''
  return first(words[0]) + (words.length > 1 ? first(words.at(-1)) : '')
})
const placeholders = computed(() => props.fields.length || 4)
// The columns follow the card, which may be wide in summary or narrow in aside at one window size.
// The container is the fields' wrapper, not the card: containment ignores a container's content
// when sizing it, and the card may sit in a parent that sizes it by its content.
const columns = 'grid grid-cols-1 gap-gap-md @sm:grid-cols-2 @3xl:grid-cols-4'

// "Try again" may hold focus when its choice removes it. Focus then moves to the card rather than
// to the page; the card is focusable only until focus leaves it.
const root = useTemplateRef<InstanceType<typeof Card>>('root')
const element = () => root.value?.$el as HTMLElement | undefined
const rootFocusable = ref(false)
// The focused element as seen from the block's own root, which may be a shadow root.
const activeIn = (node: Node) => (node.getRootNode() as Document | ShadowRoot).activeElement
let focused: Element | null = null
onBeforeUpdate(() => {
  const target = element()
  const active = target && activeIn(target)
  focused = active && active !== target && target?.contains(active) ? active : null
})
onUpdated(() => {
  if (!focused || focused.isConnected) return
  focused = null
  const target = element()
  if (!target) return
  rootFocusable.value = true
  // The tabindex lands with the next render; focus can't wait for it.
  target.setAttribute('tabindex', '-1')
  target.focus()
  // Focus can't land in an inert or hidden container; then nothing will blur to clear it.
  if (activeIn(target) !== target) {
    rootFocusable.value = false
    target.removeAttribute('tabindex')
  }
})
// A window switch blurs the card with focus staying on it, and focus must come back to it.
function onFocusOut(event: FocusEvent) {
  if (event.target !== element()) return
  if (event.relatedTarget) {
    rootFocusable.value = false
    return
  }
  const card = event.currentTarget as HTMLElement
  setTimeout(() => {
    if (document.hasFocus() && activeIn(card) !== card) rootFocusable.value = false
  })
}

// A live region that reaches the accessibility tree with its text is often not announced, so the
// text follows the first frame painted with the region empty.
const mounted = ref(false)
onMounted(() => requestAnimationFrame(() => setTimeout(() => (mounted.value = true))))
</script>

<template>
  <!-- Relative: the screen-reader-only words are placed here. -->
  <Card
    ref="root"
    data-slot="profile-summary"
    :tabindex="rootFocusable ? -1 : undefined"
    :class="
      cn(
        'relative min-w-0 outline-hidden',
        'focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background',
        props.class,
      )
    "
    @focusout="onFocusOut"
  >
    <!-- Always mounted, so screen readers announce a reload. -->
    <p role="status" class="sr-only">{{ props.loading && mounted ? props.loadingLabel : '' }}</p>

    <!-- Shaped like the card: avatar, name and subtitle, then a label over a value per field. -->
    <div
      v-if="props.loading"
      data-slot="profile-summary-skeleton"
      aria-hidden="true"
      class="flex flex-col gap-gap-lg"
    >
      <!-- The same rows as the loaded header, so the card keeps its height when the data lands. -->
      <CardHeader class="flex-row flex-wrap items-center gap-gap-md">
        <Skeleton class="size-control-lg shrink-0 rounded-full" />
        <div class="flex min-w-0 flex-1 basis-48 flex-col gap-1">
          <div class="flex h-lh items-center text-base leading-snug">
            <Skeleton class="h-1/2 w-1/2" />
          </div>
          <div class="flex h-lh items-center text-sm"><Skeleton class="h-1/2 w-1/3" /></div>
        </div>
        <Skeleton v-if="slots.actions" class="h-control-md w-24 rounded-button" />
      </CardHeader>
      <CardContent class="@container">
        <div :class="columns">
          <div
            v-for="field in placeholders"
            :key="field"
            data-slot="profile-summary-skeleton-field"
            class="flex flex-col text-sm"
          >
            <div class="flex h-lh items-center"><Skeleton class="h-1/2 w-1/3" /></div>
            <div class="flex h-lh items-center"><Skeleton class="h-1/2 w-2/3" /></div>
          </div>
        </div>
      </CardContent>
    </div>

    <CardContent v-else-if="props.error" class="flex flex-col items-start gap-gap-md">
      <Alert variant="danger" class="w-full">
        <AlertTitle>{{ props.errorLabel }}</AlertTitle>
      </Alert>
      <Button variant="outline" @click="emit('retry')">{{ props.retryLabel }}</Button>
    </CardContent>

    <template v-else>
      <!-- Without a person, no empty heading or avatar; the actions still show. -->
      <CardHeader
        v-if="props.person || slots.actions"
        class="flex-row flex-wrap items-center gap-gap-md"
      >
        <template v-if="props.person">
          <Avatar size="lg" aria-hidden="true">
            <AvatarImage v-if="props.person.avatarUrl" :src="props.person.avatarUrl" alt="" />
            <AvatarFallback>{{ initials }}</AvatarFallback>
          </Avatar>
          <div class="flex min-w-0 flex-1 basis-48 flex-col gap-1">
            <CardTitle :as="`h${props.headingLevel}`" class="wrap-anywhere">
              {{ props.person.name }}
            </CardTitle>
            <CardDescription v-if="props.person.subtitle" class="wrap-anywhere">
              {{ props.person.subtitle }}
            </CardDescription>
          </div>
        </template>
        <div v-if="slots.actions" class="flex flex-wrap gap-gap-sm">
          <slot name="actions" />
        </div>
      </CardHeader>
      <CardContent class="@container">
        <dl v-if="props.fields.length" :class="cn(columns, 'text-sm')">
          <div v-for="field in props.fields" :key="field.id" class="min-w-0">
            <dt class="text-muted-foreground wrap-anywhere">{{ field.label }}</dt>
            <dd class="font-medium wrap-anywhere">
              <slot name="value" :field="field">{{ field.value }}</slot>
            </dd>
          </div>
        </dl>
        <p v-else class="text-sm text-muted-foreground">{{ props.emptyLabel }}</p>
      </CardContent>
    </template>
  </Card>
</template>
