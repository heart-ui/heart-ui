# Detail page

A screen to study one record: a summary of its key fields, then its
related data beside a narrower aside.

## Use when

Users study one record with its related data and act on it, such as a
customer with their orders and activity.

## Avoid when

Users move between records and read each in place: use `list-detail`.
Users create or edit the record: use `form-page`. Users monitor several
measures: use `dashboard`.

## Regions

| Region | Belongs here |
| --- | --- |
| `header` | One `page-header`: the record's name and its actions, one of them primary |
| `summary` | A `profile-summary`, `stats-row` or description list: the record's key fields |
| `main` | Tables or `chart-card`s of related data, such as the record's orders |
| `aside` | An `activity-feed` or a short list: secondary, narrower content |

## Data

The layout takes no data; each region's blocks take their own.

## States

All four, in each region's blocks; the layout keeps the regions in place
around them.

- `empty`: the record has no related data yet; each empty region shows an
  `empty-state` naming the next action. The summary still shows the record.
- `loading`: skeletons shaped like the content they stand for, on a
  container marked `aria-busy`: each region loads on its own, so the
  layout marks none.
- `error`: an `alert` with a Retry button, in the region that failed.
- `long`: long names and every related row; text wraps and the page
  scrolls.

## Responsive

- 375 px and 768 px: the regions stack in the order header, summary, main,
  aside.
- 1024 px and wider: main takes two thirds of the row and the aside the
  last third, on the trailing side.

The header, summary and the main row sit `section-gap` apart; main and
aside are `gap-lg` apart. A region with no slot renders nothing; main or
aside alone fills the row.

## Built from

Layout containers only: the regions take blocks or components. Inside
`app-shell`'s `default` slot it renders no landmark, since the shell's
`main` is the page's. On its own, as a screen without the shell, its root
is the page's `main`. Update `app-shell` to 0.2.0 or later with it, or an older shell and the layout each render a `main`.

## Usage

```vue
<DetailPage>
  <template #header>
    <div class="flex flex-wrap items-center justify-between gap-gap-md">
      <h1 class="text-2xl font-semibold">Ada Lovelace</h1>
      <Button variant="primary">New order</Button>
    </div>
  </template>
  <template #summary>
    <Card>…</Card>
  </template>
  <template #main>
    <Card>…</Card>
  </template>
  <template #aside>
    <Card>…</Card>
  </template>
</DetailPage>
```

## Do

Keep one primary action, in the header; the record's other actions are
`outline` or `ghost`.

```vue
<DetailPage>
  <template #header>
    <div class="flex flex-wrap items-center justify-between gap-gap-md">
      <h1 class="text-2xl font-semibold">Ada Lovelace</h1>
      <div class="flex gap-gap-sm">
        <Button variant="outline">Edit</Button>
        <Button variant="primary">New order</Button>
      </div>
    </div>
  </template>
</DetailPage>
```

## Don't

Don't put the record's editable fields in the summary: editing goes to
`form-page`, or a `drawer` for a quick edit.
