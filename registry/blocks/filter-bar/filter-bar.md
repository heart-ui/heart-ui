# Filter bar

A search field and the filters for the records below it, with a button
that clears them.

## Use when

A list of many records of one type needs search and a few filters: put it
in the `filters` region of `list-filters`, directly above the data it
filters.

## Avoid when

Rows are selected for bulk actions: use `table-toolbar`. One search field
with no filters: a bare `input` of type `search`. A form that edits
records: `form-section`.

## Data

```ts
interface FilterBarOption {
  /** Unique within its filter, and never '' (the select refuses it; "Any" is built in). */
  value: string
  label: string
}

interface FilterBarFilter {
  /** Unique within the bar: the key in `values`. */
  id: string
  /** The filter's visible label, which names its select. */
  label: string
  options: FilterBarOption[]
}

interface FilterBarProps {
  /** In order; past four they collapse into the "Filters" popover. */
  filters?: FilterBarFilter[]
  /** Names the search field, and is its placeholder. Default "Search". */
  searchLabel?: string
  /** The popover button's text past four filters. Default "Filters". */
  filtersLabel?: string
  /** The option that unsets a filter. Default "Any". */
  anyLabel?: string
  /** Default "Clear filters". */
  clearLabel?: string
  /** Read after the "Filters" button's count: "Filters 2 set". Default "set". */
  setLabel?: string
}
// v-model:search (string, default ''): the search text, on every keystroke.
// v-model:values (Record<string, string>, default {}): each set filter's id and option value;
// a filter set to "Any" has no key.
```

## States

- `long`: long labels wrap and long options truncate inside their
  controls; six filters collapse into the "Filters" popover, whose button
  counts the filters that are set ("Filters 2 set" to screen readers).

The bar holds no data of its own: the data region below it renders
`empty`, `loading` and `error` (the demo shows them through
`meta.demoStates`). A search or filter that matches nothing
is a no-results state there, offering "Clear filters".

"Clear filters" shows only while the search or a filter is set (any key
in `values` with a value, even one the bar doesn't list). It empties both; when it had
focus, focus moves to the search field. Give a no-results state's own
button another name, such as "Clear search and filters".

## Responsive

- 375 px: the search spans the row; each filter (its label above its
  select, both full width) or the "Filters" button wraps below it. Every control is at
  least `control-md` tall. Nothing scrolls sideways.
- 768 and 1280 px: one row: the search first, then the filters (each
  label beside its select) and "Clear filters".

## Built from

`input` for the search, `select` for each filter with a visible `label`
(a chosen value replaces the select's placeholder, so the label keeps the
filter's name in view), `popover` and `button` for the "Filters" panel,
`badge` for its count, `button` for "Clear filters". The root is a
`search` landmark; attributes go to it.

## Usage

```vue
<FilterBar
  v-model:search="search"
  v-model:values="filterValues"
  :filters="[
    {
      id: 'status',
      label: 'Status',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'trial', label: 'Trial' },
      ],
    },
  ]"
  search-label="Search customers"
/>
```

## Do

Put it in `list-filters`' `filters` region, filter the data with both
models, and send the page back to 1 whenever they change.

```vue
<ListFilters>
  <template #filters>
    <FilterBar
      v-model:search="search"
      v-model:values="filterValues"
      :filters="filters"
      search-label="Search customers"
    />
  </template>
</ListFilters>
```

## Do not

Don't put row selection or bulk actions in the bar: they belong in
`table-toolbar`, which shows them only while rows are selected.
