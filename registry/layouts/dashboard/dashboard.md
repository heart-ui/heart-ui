# Dashboard

A screen to watch several measures at a glance: a row of stats, then the
main content beside a narrower aside.

## Use when

Users monitor several measures at a glance, such as revenue, orders and
recent activity.

## Avoid when

Users scan, search and filter many records of one type: use
`list-filters`. Users study one record: use `detail-page`. Users change
an account's options, such as billing's plan and card, even shown as a
row of cards: use `settings`.

## Regions

| Region | Belongs here |
| --- | --- |
| `header` | One `page-header`: the title and the page's one primary action |
| `stats` | One `stats-row`: the few measures that matter most |
| `main` | `chart-card`s or a table: the content users read first |
| `aside` | An `activity-feed` or a short list: secondary, narrower content |

## Data

The layout takes no data; each region's blocks take their own.

## States

All four, in each region's blocks; the layout keeps the regions in place
around them.

- `empty`: an `empty-state` naming the next action.
- `loading`: skeletons shaped like the content they stand for, on a
  container marked `aria-busy`: each region loads on its own, so the
  layout marks none.
- `error`: an `alert` with a Retry button, in the region that failed.
- `long`: every row; the page scrolls.

## Responsive

- 375 px and 768 px: the regions stack in the order header, stats, main,
  aside.
- 1024 px and wider: main takes two thirds of the row and the aside the
  last third, on the trailing side.

The header, stats and the main row sit `section-gap` apart; main and aside
are `gap-lg` apart. A region with no slot renders nothing; main or aside
alone fills the row.

## Built from

Layout containers only: the regions take blocks or components. Inside
`app-shell`'s `default` slot it renders no landmark, since the shell's
`main` is the page's. On its own, as a screen without the shell, its root
is the page's `main`. Update `app-shell` to 0.2.0 or later with it, or an older shell and the layout each render a `main`.

## Usage

```vue
<Dashboard>
  <template #header>
    <h1 class="text-2xl font-semibold">Overview</h1>
  </template>
  <template #stats>
    <div class="grid grid-cols-2 gap-gap-md lg:grid-cols-4">
      <Card v-for="stat in stats" :key="stat.id">…</Card>
    </div>
  </template>
  <template #main>
    <Card>…</Card>
  </template>
  <template #aside>
    <Card>…</Card>
  </template>
</Dashboard>
```
