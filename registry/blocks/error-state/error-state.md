# Error state

What a data region shows when its data couldn't load: a `danger` alert
that says what failed and what to do, and a button to try again.

## Use when

A data region's data couldn't load (a request failed or timed out), in
any data region of a layout, so the person can try again.

## Avoid when

A form submission or other action failed: an `alert` by the form, or a
`toast`. The data loaded but is empty: `first-run-state` or
`no-results-state`. The data is still loading: skeletons shaped like the
content. A whole page is missing or forbidden: the page's own message.

## Data

```ts
interface ErrorStateProps {
  /** What couldn't load, in a few words, such as "Orders couldn't load". */
  title: string
  /** What the person can do about it, in one sentence. */
  description?: string
  /** Default "Try again". */
  retryLabel?: string
}
// Event: retry() when the person chooses to try again.
```

## States

- `long`: a long title and description wrap inside the alert, and a long
  unbroken word breaks to fit.

The block is the region's error state itself. On `retry`, show the
region's loading in its place; when the data comes back, the data, or the
error state again if it failed again.

## Responsive

- The alert spans the region at every width; the button sits under it at
  the start, and nothing scrolls sideways.
- The button is the default `md` size, so it is `control-md` tall below
  768 px.

## Accessibility

- The alert is `danger`, so it has `role="alert"` and screen readers
  announce the failure when the block appears.
- The title is text, not a heading, so it never breaks the page outline.
- The button is described by the title, so on a page where several
  regions failed, screen readers tell the "Try again" buttons apart.
- When the block is removed while focus is inside it (retry swapped it for
  the loading), focus moves to its parent element, the region, which is
  focusable only until focus leaves it and shows the browser's focus
  outline after keyboard use. A parent that was already focusable keeps
  its `tabindex`. Nothing moves when focus was elsewhere, or when the page
  has already moved it. A leave transition delays the hand-off until the
  block is gone. Render the block as a direct child of the region, so the
  parent stays while its content changes; to show the system ring there
  instead of the browser outline, give the region the `focus-visible:ring`
  utilities `Button` uses.

## Built from

`alert` (`danger`) and `button` (`outline`). Attributes and `class` go to
the root, whose `data-slot` is `error-state`.

## Usage

```vue
<ErrorState
  v-if="failed"
  title="Orders couldn't load"
  description="Check your connection, then try again."
  @retry="load"
/>
```

## Do

Say what couldn't load and what to do, and keep the button `outline`: the
page header keeps the view's one primary action.

```vue
<ErrorState
  title="Invoices couldn't load"
  description="The billing service didn't answer. Try again in a minute."
  retry-label="Load invoices again"
  @retry="load"
/>
```

## Do not

```vue
<!-- A raw error tells the person nothing they can act on, and may leak internals. -->
<ErrorState title="Error: ECONNRESET at fetchOrders (api.ts:42)" @retry="load" />
```
