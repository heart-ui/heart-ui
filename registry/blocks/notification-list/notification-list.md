# Notification list

The signed-in person's recent notifications, newest first, with the
unread ones marked and a way to mark them all as read.

## Use when

A signed-in app tells people about events that concern them: put it in a
`popover` opened from the app shell's `topbar`, or in a page's `aside`.

## Avoid when

A history of what happened to one record or account: use
`activity-feed`. A message about the page the person is on: an `alert`.
News that needs no list, such as "Saved": a `toast`.

## Data

```ts
interface NotificationListItem {
  /** Unique within the list. */
  id: string
  title: string
  description?: string
  /** When it happened, as shown: "5 min ago", "Yesterday". */
  time: string
  /** The same moment for machines, such as an ISO 8601 date; with it the time is a `<time>`. */
  datetime?: string
  /** The page the notification is about; without it the row is plain text. */
  href?: string
  read?: boolean
}

interface NotificationListProps {
  /** Newest first. */
  notifications?: NotificationListItem[]
  loading?: boolean
  /** The notifications couldn't load: the error message and a retry button show. */
  error?: boolean
  /** The heading level of the title. Default 2. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** Default "Notifications". */
  headingLabel?: string
  /** Default "Mark all as read". */
  markAllReadLabel?: string
  /** Read by screen readers before an unread notification. Default "Unread". */
  unreadLabel?: string
  /** Default "No notifications". */
  emptyLabel?: string
  /** Read by screen readers while loading. Default "Loading notifications". */
  loadingLabel?: string
  /** Default "Notifications couldn't load". */
  errorLabel?: string
  /** Default "Try again". */
  retryLabel?: string
}
// Events: select(notification, elsewhere) when a notification's link is followed; elsewhere is
// true when it opened in another tab or window (a modified or middle-button click, or a link with
// its own target); markAllRead(); retry().
// Slot: link({ notification, describedby }) renders a notification's link holding its title, such
// as a RouterLink or NuxtLink. The unread words are read just before it; bind describedby to its
// aria-describedby so they are heard when the link takes focus too (reading the list line by line
// then hears them twice: before the link and as its description). Without the slot, a
// notification with an href is a plain link whose name starts with the unread words.
```

## States

- `empty`: "No notifications" in an `empty-state`; no "Mark all as read".
  It names no next action: there is none to take from an empty inbox.
- `loading`: three rows shaped like a notification (dot, title, time),
  hidden from screen readers; a status, always mounted, announces
  `loadingLabel` instead.
- `error`: a `danger` alert saying the notifications couldn't load and a
  "Try again" button that emits `retry`.
- `long`: long titles and descriptions wrap inside the row; many rows
  make the list as tall as they need, and a popover scrolls them.

"Mark all as read" shows only while a notification is unread. When a
choice removes the focused control ("Mark all as read", "Try again", or a
row its `select` drops), focus moves to the heading.

## Responsive

- In a `popover` at every width: the list fills the panel, which is
  never wider than the window. Rows and "Mark all as read" are at least
  `control-md` tall below 768 px.
- In an `aside` at 768 and 1280 px: the list fills the aside's width.
- Nothing scrolls sideways.

## Built from

`button` for "Mark all as read" and retry, `empty-state`, `alert`,
`skeleton` for the loading rows. Bare HTML for the list. Attributes go to
the root.

## Usage

```vue
<NotificationList
  :notifications="[
    {
      id: 'n1',
      title: 'Grace Hopper paid invoice INV-0042',
      time: '5 min ago',
      href: '/invoices/42',
    },
    { id: 'n2', title: 'Export ready', time: 'Yesterday', read: true },
  ]"
  @mark-all-read="markAllRead"
/>
```

## Do

Put it in a popover opened by a topbar button that says how many are
unread, close the popover when a notification is followed in this tab,
and pass router links through the `link` slot. Here
`follow(notification, elsewhere)` marks the notification read and sets
`open` to false unless `elsewhere`.

```vue
<Popover v-model:open="open">
  <PopoverTrigger as-child>
    <Button variant="ghost">Notifications ({{ unread }})</Button>
  </PopoverTrigger>
  <PopoverContent align="end">
    <NotificationList :notifications="notifications" @select="follow">
      <template #link="{ notification, describedby }">
        <RouterLink :to="notification.href!" :aria-describedby="describedby">
          {{ notification.title }}
        </RouterLink>
      </template>
    </NotificationList>
  </PopoverContent>
</Popover>
```

## Do not

Don't mark unread notifications by colour alone: the block reads
`unreadLabel` to screen readers, so leave it set.
