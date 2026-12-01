<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { computed, onBeforeUpdate, onMounted, onUpdated, ref, useId, useTemplateRef } from 'vue'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils/utils'
import type { NotificationListItem } from './notification-list'

interface NotificationListProps {
  /** Newest first. */
  notifications?: NotificationListItem[]
  loading?: boolean
  /** The notifications couldn't load: the error message and a retry button show. */
  error?: boolean
  /** The heading level of the title. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  headingLabel?: string
  markAllReadLabel?: string
  /** Read by screen readers before an unread notification. */
  unreadLabel?: string
  emptyLabel?: string
  /** Read by screen readers while loading. */
  loadingLabel?: string
  errorLabel?: string
  retryLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HNotificationList' })

const props = withDefaults(defineProps<NotificationListProps>(), {
  notifications: () => [],
  loading: false,
  error: false,
  headingLevel: 2,
  headingLabel: 'Notifications',
  markAllReadLabel: 'Mark all as read',
  unreadLabel: 'Unread',
  emptyLabel: 'No notifications',
  loadingLabel: 'Loading notifications',
  errorLabel: "Notifications couldn't load",
  retryLabel: 'Try again',
  class: undefined,
})
const emit = defineEmits<{
  /** `elsewhere`: opened in another tab or window, so the person is still on this page. */
  select: [notification: NotificationListItem, elsewhere: boolean]
  markAllRead: []
  retry: []
}>()
const slots = defineSlots<{
  /**
   * A notification's link, such as a RouterLink, holding its title. The unread words are read
   * before it; bind `describedby` to its `aria-describedby` to read them when it takes focus too.
   */
  link?(props: { notification: NotificationListItem; describedby?: string }): unknown
}>()

const id = useId()
const headingId = `${id}-heading`
const unreadId = (at: number, notification: NotificationListItem) =>
  notification.read ? undefined : `${id}-unread-${at}`
const ownLink = (notification: NotificationListItem) => Boolean(notification.href && !slots.link)
const settled = computed(() => !props.loading && !props.error)
const unread = computed(() => settled.value && props.notifications.some((item) => !item.read))

// What a choice removes ("Mark all as read", "Try again", a row its select drops) may hold focus.
// When an update removes the focused element, focus moves to the heading rather than to the page
// (out of a popover). The heading is focusable only until focus leaves it.
const heading = useTemplateRef<HTMLElement>('heading')
const root = useTemplateRef<HTMLElement>('root')
const headingFocusable = ref(false)
// The focused element as seen from the block's own root, which may be a shadow root.
const activeIn = (node: Node) => (node.getRootNode() as Document | ShadowRoot).activeElement
let focused: Element | null = null
onBeforeUpdate(() => {
  const active = root.value && activeIn(root.value)
  focused = active && root.value?.contains(active) ? active : null
})
onUpdated(() => {
  if (!focused || focused.isConnected) return
  focused = null
  const target = heading.value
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

// A live region that reaches the accessibility tree with its text is often not announced, so the
// text follows the first frame painted with the region empty.
const mounted = ref(false)
onMounted(() => requestAnimationFrame(() => setTimeout(() => (mounted.value = true))))

// A middle-button click opens the link elsewhere without a click event; a modified click, a
// download, or a link to a new tab or another named window opens it elsewhere too. _top, _parent
// and this window's own name stay in this tab; keywords ignore case, names don't.
function opened(event: MouseEvent, notification: NotificationListItem) {
  if (event.type === 'auxclick' && event.button !== 1) return
  const link = (event.target as Element | null)?.closest('a')
  const target = link?.target ?? ''
  const keyword = target.startsWith('_') ? target.toLowerCase() : null
  const thisTab = keyword
    ? ['_self', '_top', '_parent'].includes(keyword)
    : target === '' || target === window.name
  const elsewhere =
    event.type === 'auxclick' ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey ||
    Boolean(link?.hasAttribute('download')) ||
    !thisTab
  emit('select', notification, elsewhere)
}
</script>

<template>
  <!-- Relative: the screen-reader-only words are placed here, so a scrolling popover clips them. -->
  <div
    ref="root"
    data-slot="notification-list"
    :class="cn('relative flex min-w-0 flex-col gap-gap-sm', props.class)"
  >
    <div class="flex min-w-0 flex-wrap items-center justify-between gap-gap-sm">
      <component
        :is="`h${props.headingLevel}`"
        :id="headingId"
        ref="heading"
        :tabindex="headingFocusable ? -1 : undefined"
        class="rounded-sm text-base font-semibold outline-hidden focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background"
        @blur="headingFocusable = false"
      >
        {{ props.headingLabel }}
      </component>
      <!-- control-md below 768 px, where it is a touch target. -->
      <Button
        v-if="unread"
        variant="ghost"
        size="sm"
        class="max-md:h-control-md"
        @click="emit('markAllRead')"
      >
        {{ props.markAllReadLabel }}
      </Button>
    </div>

    <!-- Always mounted, so screen readers announce a reload. -->
    <p role="status" data-slot="notification-loading" class="sr-only">
      {{ props.loading && mounted ? props.loadingLabel : '' }}
    </p>
    <!-- Shaped like a notification: dot, title, time; the status above says it in words. -->
    <ul v-if="props.loading" aria-hidden="true" aria-busy="true" class="flex flex-col gap-gap-sm">
      <li v-for="row in 3" :key="row" class="flex gap-gap-sm px-control-px-sm py-2">
        <Skeleton class="mt-1.5 size-2 shrink-0 rounded-full" />
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <Skeleton class="h-lh w-3/4 text-sm" />
          <Skeleton class="h-lh w-1/4 text-xs" />
        </div>
      </li>
    </ul>

    <div v-else-if="props.error" class="flex flex-col items-start gap-gap-md">
      <Alert variant="danger" class="w-full">
        <AlertTitle>{{ props.errorLabel }}</AlertTitle>
      </Alert>
      <Button variant="outline" @click="emit('retry')">
        {{ props.retryLabel }}
      </Button>
    </div>

    <EmptyState v-else-if="!props.notifications.length" :title="props.emptyLabel" />

    <ul v-else :aria-labelledby="headingId" class="flex flex-col">
      <!-- Relative: the title's link stretches over the whole row, and the unread words are
           placed here so a scrolling popover clips them instead of growing. -->
      <li
        v-for="(notification, at) in props.notifications"
        :key="notification.id"
        :class="
          cn(
            'relative flex min-h-control-md min-w-0 gap-gap-sm rounded-md px-control-px-sm py-2 text-sm',
            notification.href && [
              'transition-colors duration-fast hover:bg-muted',
              'has-focus-visible:ring has-focus-visible:ring-ring',
              'has-focus-visible:ring-offset-focus has-focus-visible:ring-offset-background',
            ],
          )
        "
      >
        <span
          v-if="!notification.read"
          data-slot="notification-dot"
          aria-hidden="true"
          class="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
        />
        <span v-else aria-hidden="true" class="size-2 shrink-0" />
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <!-- The block's own link starts its name with these words; a plain row or a slot link
               reads them here, before the title (a slot link may also bind describedby). -->
          <span
            v-if="!notification.read && !ownLink(notification)"
            :id="unreadId(at, notification)"
            data-slot="notification-unread"
            class="sr-only"
          >
            {{ props.unreadLabel }}
          </span>
          <!-- The link's ::after covers the row, so the whole row follows it. -->
          <span
            class="font-medium wrap-anywhere text-foreground"
            @click="notification.href && opened($event, notification)"
            @auxclick="notification.href && opened($event, notification)"
          >
            <a
              v-if="ownLink(notification)"
              :href="notification.href"
              class="outline-hidden after:absolute after:inset-0"
            >
              <span v-if="!notification.read" data-slot="notification-unread" class="sr-only">
                {{ `${props.unreadLabel} ` }}
              </span>
              <span data-slot="notification-title">{{ notification.title }}</span>
            </a>
            <span
              v-else
              data-slot="notification-title"
              :class="notification.href && '*:outline-hidden *:after:absolute *:after:inset-0'"
            >
              <slot
                v-if="notification.href"
                name="link"
                :notification="notification"
                :describedby="unreadId(at, notification)"
              />
              <template v-else>{{ notification.title }}</template>
            </span>
          </span>
          <span v-if="notification.description" class="wrap-anywhere text-muted-foreground">
            {{ notification.description }}
          </span>
          <!-- A <time> without datetime must hold a machine-readable date. -->
          <component
            :is="notification.datetime ? 'time' : 'span'"
            :datetime="notification.datetime"
            data-slot="notification-time"
            class="text-xs text-muted-foreground"
          >
            {{ notification.time }}
          </component>
        </div>
      </li>
    </ul>
  </div>
</template>
