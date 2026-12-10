# Skeleton page

What a page's default region shows while its first data loads: a
page-header shape above placeholders shaped like the layout the page
loads into, so nothing jumps when the content arrives.

## Use when

A whole page is waiting for its first data, in app-shell's default
region, before its layout has anything to show.

## Avoid when

Only one region is loading while the rest of the page shows: use
skeletons shaped like that region, inside it. An action is running: use
the button's `loading`. A wait with a measurable amount: `progress`. The
data loaded but is empty: `first-run-state` or `no-results-state`.

## Data

```ts
interface SkeletonPageProps {
  /** The layout the page loads into: `list-filters`, `detail-page`, `dashboard` or `form-page`. */
  variant?: 'list' | 'detail' | 'dashboard' | 'form' // default 'list'
  /** What screen readers hear while the page loads. */
  loadingLabel?: string // default 'Loading'
}
```

## States

- `loading`: the block is the page's loading state. Each variant draws a
  page-header shape (a title bar at the title's line height and a shorter
  description bar), a `section-gap` above:
  - `list`: a search bar, then a table: its caption line and seven
    stacked rows of four columns (the header first), each as tall as a
    `table` row, as in `list-filters`.
  - `detail`: one summary card of four label-over-value fields, then a
    main card holding the same table shape beside an aside card, as in
    `detail-page`.
  - `dashboard`: four stat cards shaped like `stats-row`'s, then a main
    card holding the table shape beside an aside card, as in `dashboard`.
  - `form`: the whole block, header included, is capped at
    `content-narrow`, as in `form-page`: four label-over-field pairs,
    then the action at the trailing end, a `section-gap` below.

When the data fails to load, show the page's error, an `alert` with a
retry, in its place.

## Responsive

- 375 px: stat cards two per row, the detail summary's fields one per
  row; main and aside stack, main first; the search bar spans the width.
  Nothing scrolls sideways.
- 768 px: the search bar is capped as `filter-bar`'s search is.
- 1280 px: four stat cards, or the detail summary's four fields, in a
  row; main takes two thirds beside the aside, as in the layouts.

## Accessibility

- Every shape is hidden from screen readers, and nothing in it takes
  focus.
- Screen readers hear `loadingLabel` once, from a status that mounts
  empty and fills after a painted frame. Name what loads ("Loading
  orders").
- Keep `aria-busy` off the block and its ancestors: it holds back the
  status's words.
- The pulse runs only when the user hasn't asked for reduced motion
  (`skeleton`).

## Built from

`skeleton` and `card`. Attributes and `class` go to the root, merged last.

## Usage

```vue
<SkeletonPage v-if="loading" loading-label="Loading orders" />
<ListFilters v-else>
  <!-- the loaded page -->
</ListFilters>
```

## Do

Pick the variant of the layout the page loads into, so the shapes sit
where the content will.

```vue
<SkeletonPage v-if="loading" variant="dashboard" loading-label="Loading overview" />
```

## Do not

```vue
<!-- One card is loading while the page shows: shape skeletons inside that card instead; a
     whole page's shapes in it draw a second header and misplace everything. -->
<Card>
  <SkeletonPage />
</Card>
```
