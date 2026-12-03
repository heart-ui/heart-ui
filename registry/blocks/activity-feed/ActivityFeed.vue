<script setup lang="ts">
import type { ClassValue } from 'clsx'
import {
  type ComponentPublicInstance,
  onBeforeUpdate,
  onMounted,
  onUpdated,
  ref,
  useId,
  useTemplateRef,
} from 'vue'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils/utils'
import type { ActivityFeedEvent } from './activity-feed'

interface ActivityFeedProps {
  /** Newest first. */
  events?: ActivityFeedEvent[]
  loading?: boolean
  /** The events couldn't load: the error message and a retry button show. */
  error?: boolean
  /** The heading level of the title. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** Names the card and its region. */
  headingLabel?: string
  emptyLabel?: string
  /** Read by screen readers while loading. */
  loadingLabel?: string
  errorLabel?: string
  retryLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HActivityFeed' })

const props = withDefaults(defineProps<ActivityFeedProps>(), {
  events: () => [],
  loading: false,
  error: false,
  headingLevel: 2,
  headingLabel: 'Activity',
  emptyLabel: 'No activity yet',
  loadingLabel: 'Loading activity',
  errorLabel: "Activity couldn't load",
  retryLabel: 'Try again',
  class: undefined,
})
const emit = defineEmits<{ retry: [] }>()
const slots = defineSlots<{
  /** The next action in the empty state, such as a button that invites the customer. */
  emptyActions?(): unknown
}>()

const headingId = `${useId()}-title`

// "Try again" may hold focus when its choice removes it. Focus then moves to the title rather than
// to the page; the title is focusable only until focus leaves it.
const card = useTemplateRef<ComponentPublicInstance>('card')
const heading = useTemplateRef<ComponentPublicInstance>('heading')
const elementOf = (instance: ComponentPublicInstance | null) =>
  (instance?.$el as HTMLElement | undefined) ?? null
const headingFocusable = ref(false)
// The focused element as seen from the block's own root, which may be a shadow root.
const activeIn = (node: Node) => (node.getRootNode() as Document | ShadowRoot).activeElement
let focused: Element | null = null
onBeforeUpdate(() => {
  const root = elementOf(card.value)
  const active = root && activeIn(root)
  focused = active && root.contains(active) ? active : null
})
onUpdated(() => {
  if (!focused || focused.isConnected) return
  focused = null
  const target = elementOf(heading.value)
  if (!target) return
  headingFocusable.value = true
  // The tabindex lands with the next render; focus can't wait for it.
  target.setAttribute('tabindex', '-1')
  target.focus()
  // Focus can't land in an inert or hidden container; then nothing will blur to clear it.
  if (activeIn(target) !== target) {
    headingFocusable.value = false
    target.removeAttribute('tabindex')
  }
})
// A window switch blurs the title with focus staying on it, and focus must come back to it.
function onFocusOut(event: FocusEvent) {
  if (event.relatedTarget) {
    headingFocusable.value = false
    return
  }
  const title = event.currentTarget as HTMLElement
  setTimeout(() => {
    if (document.hasFocus() && activeIn(title) !== title) headingFocusable.value = false
  })
}

// A live region that reaches the accessibility tree with its text is often not announced, so the
// text follows the first frame painted with the region empty.
const mounted = ref(false)
onMounted(() => requestAnimationFrame(() => setTimeout(() => (mounted.value = true))))
</script>

<template>
  <!-- Relative: the screen-reader-only status is placed here. -->
  <Card
    ref="card"
    as="section"
    :aria-labelledby="headingId"
    data-slot="activity-feed"
    :class="cn('relative min-w-0', props.class)"
  >
    <CardHeader>
      <CardTitle
        :id="headingId"
        ref="heading"
        :as="`h${props.headingLevel}`"
        data-slot="activity-feed-title"
        :tabindex="headingFocusable ? -1 : undefined"
        class="rounded-sm wrap-break-word outline-hidden focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background"
        @focusout="onFocusOut"
      >
        {{ props.headingLabel }}
      </CardTitle>
    </CardHeader>

    <CardContent class="min-w-0">
      <!-- Always mounted, so screen readers announce a reload. -->
      <p role="status" data-slot="activity-feed-loading" class="sr-only">
        {{ props.loading && mounted ? props.loadingLabel : '' }}
      </p>

      <!-- Shaped like an event: marker, summary, a shorter line for who and when; the status
           above says it in words. -->
      <ol
        v-if="props.loading"
        data-slot="activity-feed-skeleton"
        aria-hidden="true"
        class="flex flex-col gap-gap-md"
      >
        <li v-for="row in 3" :key="row" class="flex gap-gap-sm">
          <Skeleton class="mt-1.5 size-2 shrink-0 rounded-full" />
          <div class="flex min-w-0 flex-1 flex-col gap-1">
            <Skeleton class="h-lh w-3/4 text-sm" />
            <Skeleton class="h-lh w-1/3 text-xs" />
          </div>
        </li>
      </ol>

      <div v-else-if="props.error" class="flex flex-col items-start gap-gap-md">
        <Alert variant="danger" class="w-full">
          <AlertTitle>{{ props.errorLabel }}</AlertTitle>
        </Alert>
        <Button variant="outline" @click="emit('retry')">
          {{ props.retryLabel }}
        </Button>
      </div>

      <EmptyState v-else-if="!props.events.length" :title="props.emptyLabel">
        <template v-if="slots.emptyActions" #actions>
          <slot name="emptyActions" />
        </template>
      </EmptyState>

      <ol
        v-else
        data-slot="activity-feed-list"
        :aria-labelledby="headingId"
        class="flex flex-col text-sm"
      >
        <li
          v-for="event in props.events"
          :key="event.id"
          data-slot="activity-feed-event"
          class="group flex min-w-0 gap-gap-sm"
        >
          <!-- The timeline: a marker per event and a line down toward the next one. -->
          <div
            data-slot="activity-feed-marker"
            aria-hidden="true"
            class="flex shrink-0 flex-col items-center gap-1 pt-1.5"
          >
            <span class="size-2 rounded-full bg-muted-foreground" />
            <!-- The next marker sits 1.5 below its row's top; the line stops 1 short of it, as far
                 as it starts below its own. -->
            <Separator orientation="vertical" class="-mb-0.5 grow self-center group-last:hidden" />
          </div>
          <div class="flex min-w-0 flex-1 flex-col gap-1 pb-gap-md group-last:pb-0">
            <p data-slot="activity-feed-summary" class="font-medium wrap-anywhere text-foreground">
              {{ event.summary }}
            </p>
            <p
              v-if="event.description"
              data-slot="activity-feed-description"
              class="wrap-anywhere text-muted-foreground"
            >
              {{ event.description }}
            </p>
            <p class="flex min-w-0 flex-wrap gap-x-gap-sm text-xs text-muted-foreground">
              <span v-if="event.actor" data-slot="activity-feed-actor" class="wrap-anywhere">
                {{ event.actor }}
              </span>
              <!-- A <time> without datetime must hold a machine-readable date. -->
              <component
                :is="event.datetime ? 'time' : 'span'"
                :datetime="event.datetime || undefined"
                data-slot="activity-feed-time"
              >
                {{ event.time }}
              </component>
            </p>
          </div>
        </li>
      </ol>
    </CardContent>
  </Card>
</template>
