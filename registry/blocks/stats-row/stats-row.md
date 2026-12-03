# Stats row

A row of key measures, each in a card: its label, its value, and how it
changed.

## Use when

A screen leads with the few measures that matter most: in the
`dashboard` layout's `stats` region, or a record's headline figures in
the `detail-page` layout's `summary` region.

## Avoid when

A measure over time: use `chart-card`. Many measures people compare or
sort: a `table`. One record's fields and values: the `detail-page`'s
`main` region.

## Data

```ts
interface StatsRowStat {
  /** Unique within the row. */
  id: string
  label: string
  /** As shown, already formatted: "€48,210", "1,284", "2.3%". */
  value: string
  /** The change as shown, such as "+12.4%". */
  change?: string
  /** Whether the change is good news: it sets the badge's colour, its icon and the words read before it. */
  trend?: 'positive' | 'negative' | 'neutral'
  /** What the change compares with, such as "vs last month". */
  description?: string
}

interface StatsRowProps {
  stats?: StatsRowStat[]
  loading?: boolean
  /** The stats couldn't load: the error message and a retry button show. */
  error?: boolean
  /** Names the row's group. Default "Key figures". */
  groupLabel?: string
  /** Read by screen readers before a positive change. Default "Improved". */
  positiveLabel?: string
  /** Read by screen readers before a negative change. Default "Worsened". */
  negativeLabel?: string
  /** Read by screen readers while loading. Default "Loading stats". */
  loadingLabel?: string
  /** Default "Stats couldn't load". */
  errorLabel?: string
  /** Default "Try again". */
  retryLabel?: string
}
// Event: retry() when the person chooses retry.
```

## States

- `empty`: a measure always has a value, so the row has no empty state of
  its own. A new workspace passes its measures at zero with no change.
- `loading`: skeleton cards shaped like a stat (label, value, change), one
  per stat given or four with none, hidden from screen readers; a status,
  always mounted, says `loadingLabel` instead.
- `error`: a `danger` alert saying the stats couldn't load and a "Try
  again" button that emits `retry`. When the button goes away while it
  holds focus, focus moves to the row, which shows its focus ring after
  keyboard use, and stops being focusable once focus moves on.
- `long`: long labels, values and descriptions wrap inside their card;
  past four stats the row wraps onto more rows.

## Responsive

- 375 px and 768 px: two columns; a single stat fills the row, and so
  does the last of an odd number of stats.
- 1280 px (from 1024 px): one column per stat, up to four; a fifth stat
  starts a new row.
- Nothing scrolls sideways. The retry button is `control-md` tall.

Cards sit `gap-md` apart. A value wraps only between words, so a figure
never splits mid-number.

A change's `trend` shows three ways: the badge's colour (`success`,
`danger`, `neutral`), an icon (a check for `positive`, a warning for
`negative`, none for `neutral`), and `positiveLabel` or `negativeLabel`
read by screen readers before the change. A `trend` the block doesn't know
is `neutral`. Loading is announced by the status alone: no `aria-busy`
around it, which lets screen readers hold back its words.

## Built from

`card` for each stat, `badge` and `icon` for the change, `skeleton` for
the loading cards, `alert` and `button` for the error. Bare HTML for the list.
Attributes go to the root.

## Usage

```vue
<StatsRow
  :stats="[
    { id: 'revenue', label: 'Revenue', value: '€48,210', change: '+12.4%', trend: 'positive' },
    { id: 'churn', label: 'Churn', value: '2.3%', change: '-0.4%', trend: 'positive' },
  ]"
/>
```

## Do

Format values for the reader's locale and say what each change compares
with. Set `trend` by what is good news for that measure: churn going
down is `positive`.

```vue
<StatsRow
  :stats="[
    {
      id: 'orders',
      label: 'Orders',
      value: '342',
      change: '-4.6%',
      trend: 'negative',
      description: 'vs last month',
    },
  ]"
  :loading="pending"
  :error="failed"
  @retry="refresh"
/>
```

## Do not

Don't pass values at full precision, such as currency with cents: a
half-width card at 375 px has room for a short figure.
