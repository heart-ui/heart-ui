# No-results state

What a data region shows when a search or filter matched nothing: a title
that says so, what to try instead, and a button that clears the search
and filters.

## Use when

A search or filter matched nothing in a data region that holds data, such
as a list under `filter-bar` in `list-filters`.

## Avoid when

Nothing has been created yet: use `first-run-state`. The data couldn't
load: `error-state`. The data is still loading: skeletons shaped like the
content. A `combobox` or `command` list with no match: its own empty item.

## Data

```ts
interface NoResultsStateProps {
  /** What matched nothing, in a few words, with the search term in quotes: No customers match “Acme”. */
  title: string
  /** What the person can try instead, in one sentence. */
  description?: string
  /** Default "Clear search and filters". */
  clearLabel?: string
}
// Event: clear() when the person chooses to clear the search and filters.
```

## States

- `long`: a long title (a long search term) and description wrap inside
  the region, and a long unbroken word breaks to fit.

The block is the region's no-results state itself. On `clear`, empty the
search and filters, so the region's data shows in its place.

## Responsive

- Centred in its region at every width; the text is capped at
  `content-narrow`, and nothing scrolls sideways.
- The button is the default `md` size, so it is `control-md` tall below
  768 px.

## Accessibility

- The title is text, not a heading, so it never breaks the page outline,
  as in `empty-state`.
- The state appears in answer to a search, so a status inside it says the
  title to screen readers. The status mounts empty and fills after the
  first painted frame, so it is announced; a new title is announced too.
- The button is named apart from `filter-bar`'s "Clear filters", so the
  two read differently when both show, and is described by the title, so
  a page with several filtered regions tells their buttons apart.
- When the block is removed while focus is inside it (clear brought the
  results back), focus moves to its parent element, the region, which is
  focusable only until focus leaves it and shows the browser's focus
  outline after keyboard use. A parent that was already focusable keeps
  its `tabindex`. Nothing moves when focus was elsewhere, or when the page
  has already moved it; a leave transition delays the hand-off until the
  block is gone. Render the block as a direct child of the region.

## Built from

`empty-state` and `button` (`outline`). Attributes and `class` go to the
`empty-state` root, whose `data-slot` is `no-results-state`.

## Usage

```vue
<NoResultsState
  v-if="matching.length === 0"
  title="No customers match “Northwind”"
  description="Try another name or filter, or clear them."
  @clear="clearFilters"
/>
```

## Do

Say what matched nothing, with the search term when there is one, and
keep the button `outline`: the page header keeps the view's one primary
action.

```vue
<NoResultsState
  title="No invoices match these filters"
  description="Try a wider date range, or clear the filters."
  clear-label="Clear filters and search"
  @clear="clearFilters"
/>
```

## Do not

```vue
<!-- A first-run message over the user's own data: they have customers, the search just
     matched none of them. -->
<NoResultsState title="No customers yet" @clear="clearFilters" />
```
