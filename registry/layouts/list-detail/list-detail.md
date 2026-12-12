# List and detail

A screen to move between records and read each in place: a list of
records beside the open record's detail.

## Use when

Users move between records and read each in place, such as an inbox, a
ticket queue or a contact list.

## Avoid when

Users scan, search and filter many records and compare their columns: use
`list-filters`. Users study one record with related data and actions: use
`detail-page`.

## Regions

| Region | Belongs here |
| --- | --- |
| `header` | One `page-header`: the title and the page's one primary action |
| `list` | The records, one button or link each; the open one marked `aria-current`. Renders `empty`, `loading`, `error` and `long` |
| `detail` | The open record; with none open, a short line saying to pick one |

## Data

```ts
interface ListDetailProps {
  /** A record is open: below 768 px the detail pane shows instead of the list. */
  open?: boolean // v-model:open
  /** Text of the button that goes back to the list below 768 px. */
  backLabel?: string
}
```

## States

All four, in the `list` region; the detail pane keeps its place beside it.

- `empty`: an `empty-state` naming the next action.
- `loading`: skeleton rows shaped like the list.
- `error`: an `alert` with a Retry button.
- `long`: every record; the page scrolls, the panes stay side by side.

## Responsive

- 375 px: one pane at a time. With `open` false the list shows; with
  `open` true the detail shows, with a Back button above it that sets
  `open` to false. When the pane holding focus hides, focus moves to the
  pane that appears, on an `open` change or when the window narrows, so
  keyboard and screen reader users land where the content is; focus
  anywhere else stays put. Focus on the page itself counts as the hiding
  pane's, since Safari leaves it there after a click.
- 768 px and 1280 px: the list takes a third of the width, on the leading
  side, and the detail the rest; `open` changes nothing and there is no
  Back button.

The header sits `section-gap` above the panes; the panes are `gap-lg`
apart. A region with no slot renders nothing; a single pane fills the
row and always shows. Set `open` when a record is
picked, so a narrow window shows it.

## Built from

`button` for the Back button; the regions take blocks or
components. Inside `app-shell`'s `default` slot it renders no
landmark, since the shell's `main` is the page's. On its own, as a screen
without the shell, its root is the page's `main`. Update `app-shell` to 0.2.0 or later with it, or an older shell and the layout each render a `main`.

## Usage

```vue
<ListDetail v-model:open="open">
  <template #header>
    <h1 class="text-2xl font-semibold">Customers</h1>
  </template>
  <template #list>
    <ul>
      <li v-for="customer in customers" :key="customer.id">
        <Button
          variant="ghost"
          :aria-current="customer.id === selected?.id ? 'true' : undefined"
          @click="(selected = customer), (open = true)"
        >
          {{ customer.name }}
        </Button>
      </li>
    </ul>
  </template>
  <template #detail>
    <h2 class="text-lg font-semibold">{{ selected?.name }}</h2>
  </template>
</ListDetail>
```
