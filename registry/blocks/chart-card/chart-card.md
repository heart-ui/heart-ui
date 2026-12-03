# Chart card

A card that frames one chart: its title, a line on what it shows,
controls such as a period switch, and the chart, with its loading, empty
and error states.

## Use when

A screen shows a measure over time or a breakdown people read at a
glance: in the `dashboard` layout's `main` or `aside` region.

## Avoid when

The few headline figures of a screen: use `stats-row`. Values people
compare, sort or look up exactly: a `table`. A chart that is the whole
page's subject: the chart alone in the page's `default` region.

## Data

```ts
interface ChartCardProps {
  /** Names the card and its region. */
  title: string
  /** One line on what the chart shows, such as its period and unit. */
  description?: string
  /** The heading level of the title. Default 2. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  loading?: boolean
  /** The chart's data couldn't load: the error message and a retry button show. */
  error?: boolean
  /** There is no data to chart: an empty state shows instead. */
  empty?: boolean
  /** Default "No data yet". */
  emptyLabel?: string
  /** Read by screen readers while loading. Default "Loading chart". */
  loadingLabel?: string
  /** Default "Chart couldn't load". */
  errorLabel?: string
  /** Default "Try again". */
  retryLabel?: string
}
// Event: retry() when the person chooses retry.
// Slots: default, the chart; actions, controls beside the title; emptyActions, the next action
// in the empty state.
```

Until the `chart` component exists, the default slot takes whatever
stands in for the chart, such as a table of its values.

## States

- `empty`: an `empty-state` titled `emptyLabel`, holding the
  `emptyActions` slot: the action that brings data, such as creating the
  first record.
- `loading`: a skeleton the shape of the chart's area, hidden from screen
  readers; a status, always mounted, says `loadingLabel` instead.
- `error`: a `danger` alert saying the chart couldn't load and a "Try
  again" button that emits `retry`. When the button goes away while it
  holds focus, focus moves to the title, which shows its focus ring after
  keyboard use, and stops being focusable once focus moves on.
- `long`: a long title and description wrap inside the card, and the
  actions move below them.

`loading` wins over `error`, and `error` over `empty`. The title,
description and actions stay in every state, so the card always says
what is loading or failed.

## Responsive

- 375 px: the actions sit below the title when they don't fit beside it.
- 768 px and 1280 px: the actions sit beside the title, at the end.
- Nothing scrolls sideways; a chart wider than the card scrolls inside
  its own slot, which is then a tab stop named by the title, so keyboard
  users can scroll it. The retry button is `control-md` tall.

The card is a `section` named by its title. Loading is announced by the
status alone: no `aria-busy` around it, which lets screen readers hold
back its words.

## Built from

`card` for the frame, `skeleton` for loading, `empty-state` for empty,
`alert` and `button` for the error. Attributes go to the root.

## Usage

```vue
<ChartCard title="Revenue" description="Last 2 months, in euros">
  <Table>
    <TableCaption>Revenue by month</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead>Month</TableHead>
        <TableHead class="text-end">Revenue</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow>
        <TableHead scope="row">November</TableHead>
        <TableCell class="text-end tabular-nums">€53,849</TableCell>
      </TableRow>
      <TableRow>
        <TableHead scope="row">December</TableHead>
        <TableCell class="text-end tabular-nums">€59,023</TableCell>
      </TableRow>
    </TableBody>
  </Table>
</ChartCard>
```

## Do

Say the period and unit in the description, and give the empty state an
action that brings data. Keep the screen to one primary button: the empty
state's action is `outline` beside a page header's primary one.

```vue
<ChartCard
  title="Revenue"
  description="Last 12 months, in euros"
  :loading="pending"
  :error="failed"
  :empty="revenue.length === 0"
  @retry="refresh"
>
  <template #actions>
    <Button variant="outline" :disabled="pending || failed || revenue.length === 0">Export</Button>
  </template>
  <Table>
    <TableCaption>Revenue by month</TableCaption>
    <TableBody>
      <TableRow v-for="month in revenue" :key="month.name">
        <TableHead scope="row">{{ month.name }}</TableHead>
        <TableCell class="text-end tabular-nums">{{ month.total }}</TableCell>
      </TableRow>
    </TableBody>
  </Table>
  <template #emptyActions>
    <Button variant="outline">New quote</Button>
  </template>
</ChartCard>
```

## Do not

Don't put several charts in one card: give each its own card and title,
so each is a region people can find by name.
