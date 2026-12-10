# First-run state

What a data region shows the first time it has nothing, before anyone has
created anything: a title that says so, a line on what the region is for,
the action that fills it, and an optional link to learn more.

## Use when

A data region is empty because nothing has been created yet: a new
workspace's orders, customers or reports, in any data region of a layout.

## Avoid when

A search or filter matched nothing: use `no-results-state`. The data
couldn't load: use `error-state`. The data is still loading: use
skeletons shaped like the content. A small part of a card with nothing in
it: `empty-state`.

## Data

```ts
interface FirstRunStateProps {
  /** What is missing, in a few words, such as "No orders yet". */
  title: string
  /** What the region is for and what fills it, in one or two sentences. */
  description: string
}
// Slots: icon, one decorative Icon; actions, the Buttons that fill the region, primary first;
// help, one line with a link to learn more, shown under the actions.
```

## States

- `long`: a long title, description and help line wrap inside the region,
  and a long unbroken word breaks to fit.

The block is the region's empty state itself. While the region loads,
show skeletons shaped like its content; when it fails, an `alert` with a
retry in its place.

## Responsive

- Centred in its region at every width; the text is capped at
  `content-narrow`, and nothing scrolls sideways.
- The actions wrap onto more lines when they don't fit. Keep the buttons
  the default `md` size, so they are `control-md` tall below 768 px.
- The help line always sits on its own line below the actions, capped at
  `content-narrow` like the text above it; a long word breaks to fit.
- Give a help link the focus ring `Button` uses, as in the Do example: it
  is plain text, not a `Button`, so a long line wraps.

## Accessibility

- The title is text, not a heading, so it never breaks the page outline,
  as in `empty-state`.
- The icon is decorative and hidden from screen readers; the title says it
  in words.
- It has no live role: it shows when the page loads, not as news.
- The help link comes after the actions in the Tab order. Name it by where
  it goes ("How orders work"), not "Learn more".

## Built from

`empty-state`. Attributes and `class` go to its root, whose `data-slot`
is `first-run-state` in place of `empty-state`'s.

## Usage

```vue
<FirstRunState
  title="No orders yet"
  description="Orders your customers place show up here, with their status and total."
>
  <template #icon>
    <Icon name="add" />
  </template>
  <template #actions>
    <Button variant="primary">Create order</Button>
  </template>
</FirstRunState>
```

## Do

Keep one primary button per view. When the page header already offers
the create action, the state's action is `outline`, or the state offers
another way in, such as an import.

```vue
<FirstRunState
  title="No customers yet"
  description="Customers you add or import show up here, with their plan and status."
>
  <template #actions>
    <Button variant="outline">Import customers</Button>
  </template>
  <template #help>
    <a
      href="#help-customers"
      class="rounded-sm text-link underline underline-offset-4 outline-hidden focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background"
    >
      How customers work
    </a>
  </template>
</FirstRunState>
```

## Do not

```vue
<!-- A filter that matched nothing is not a first run: use no-results-state, so the
     create-first-item message never shows over the user's own data. -->
<FirstRunState title="No orders yet" description="Create your first order." />
```
