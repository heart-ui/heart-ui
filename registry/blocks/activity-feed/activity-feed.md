# Activity feed

What happened to one record or account, newest first: each event's
summary, who did it and when, in a card with its loading, empty and error
states.

## Use when

A screen shows the history of one record or account, such as a
customer's sign-ins, upgrades and comments: in the `detail-page` or
`dashboard` layout's `aside` or `main` region.

## Avoid when

News that concerns the signed-in person, with unread ones marked: use
`notification-list`. Records people filter, sort or page through: a
`table` in `list-filters`. An audit log people search: a `table`.

## Data

```ts
interface ActivityFeedEvent {
  /** Unique within the feed. */
  id: string
  /** What happened, as a whole sentence: "Upgraded to the team plan". */
  summary: string
  /** Who did it, as shown: "Ada Lovelace". */
  actor?: string
  /** More on what happened, such as a comment's first line. */
  description?: string
  /** When it happened, as shown: "5 min ago", "Mar 3". */
  time: string
  /** The same moment for machines, such as an ISO 8601 date; with it the time is a `<time>`. */
  datetime?: string
}

interface ActivityFeedProps {
  /** Newest first. */
  events?: ActivityFeedEvent[]
  loading?: boolean
  /** The events couldn't load: the error message and a retry button show. */
  error?: boolean
  /** The heading level of the title. Default 2. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** Names the card and its region. Default "Activity". */
  headingLabel?: string
  /** Default "No activity yet". */
  emptyLabel?: string
  /** Read by screen readers while loading. Default "Loading activity". */
  loadingLabel?: string
  /** Default "Activity couldn't load". */
  errorLabel?: string
  /** Default "Try again". */
  retryLabel?: string
}
// Event: retry() when the person chooses retry.
// Slot: emptyActions, the next action in the empty state.
```

## States

- `empty`: an `empty-state` titled `emptyLabel`, holding the
  `emptyActions` slot: the action that starts the history, such as
  inviting the customer.
- `loading`: three rows shaped like an event (marker, summary, a shorter
  line for who and when), hidden from screen readers; a status, always
  mounted, says `loadingLabel` instead.
- `error`: a `danger` alert saying the activity couldn't load and a "Try
  again" button that emits `retry`. When the button goes away while it
  holds focus, focus moves to the title, which shows its focus ring after
  keyboard use, and stops being focusable once focus moves on.
- `long`: long summaries, names and descriptions wrap inside the card;
  many events make the feed as tall as they need.

`loading` wins over `error`, and `error` over `empty`. The title stays in
every state.

## Responsive

- 375 px: the feed fills the card; who and when wrap onto a second line
  when they don't fit on one.
- 768 px and 1280 px: the feed fills its region, the trailing third of
  the row in an `aside` from 1024 px.
- Nothing scrolls sideways. The retry button is `control-md` tall.

The card is a `section` named by its title; the events are an ordered
list named by it too. A marker and a line join the events into a
timeline; both are hidden from screen readers. Loading is announced by
the status alone: no `aria-busy` around it.

## Built from

`card` for the frame, `separator` for the timeline's line, `skeleton`
for loading, `empty-state` for empty, `alert` and `button` for the error.
Bare HTML for the list. Attributes go to the root.

## Usage

```vue
<ActivityFeed
  :events="[
    {
      id: 'evt_2',
      summary: 'Upgraded to the team plan',
      actor: 'Grace Hopper',
      time: 'Mar 3',
      datetime: '2026-03-03T09:12:00Z',
    },
    { id: 'evt_1', summary: 'Signed up for a free plan', actor: 'Grace Hopper', time: 'Feb 27' },
  ]"
/>
```

## Do

Format each time for people and pass the machine date too, and give the
empty state an action that starts the history. Keep the screen to one
primary button: the empty state's action is `outline` beside a page
header's primary one.

```vue
<ActivityFeed
  :events="events"
  :loading="pending"
  :error="failed"
  heading-label="Customer activity"
  @retry="refresh"
>
  <template #emptyActions>
    <Button variant="outline">Invite to the workspace</Button>
  </template>
</ActivityFeed>
```

## Do not

Don't build the summary from fragments ("{actor} upgraded…"): pass the
whole sentence in `summary` and the person in `actor`, so each language
can order its own words.
