# Command

A search field over a list of actions: type to narrow the list, then run
one with Enter or a click. Use `combobox` to pick a value for a form field,
and `dropdown-menu` for a few actions behind a button.

## Usage

```vue
<Button variant="outline" @click="open = true">Search commands</Button>
<CommandDialog v-model:open="open">
  <CommandInput placeholder="Type a command or search" />
  <CommandList>
    <CommandGroup heading="Pages">
      <CommandItem value="dashboard" @select="go('/dashboard')">Dashboard</CommandItem>
      <CommandItem value="customers" @select="go('/customers')">Customers</CommandItem>
    </CommandGroup>
    <CommandGroup heading="Actions">
      <CommandItem value="new-invoice" @select="newInvoice">New invoice</CommandItem>
    </CommandGroup>
    <CommandEmpty>No results.</CommandEmpty>
  </CommandList>
</CommandDialog>
```

The same parts inside `Command` instead of `CommandDialog` show the palette
in the page, for a launcher panel or a side pane.

## Props

| Part | Prop | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| `Command` | `filter` | `boolean` | `true` | Hides items whose text doesn't contain the typed text, ignoring case and accents. `false` shows every item, for a list the caller loads as the text changes |
| `Command` | `class` | `ClassValue` | none | On the palette's box |
| `CommandDialog` | `open` | `boolean` | `false` | `v-model:open` |
| `CommandDialog` | `filter` | `boolean` | `true` | As on `Command` |
| `CommandDialog` | `size` | `sm \| md \| lg` | `md` | The dialog's width, as `DialogContent` |
| `CommandDialog` | `titleLabel` | `string` | `Command palette` | The dialog's accessible name; screen readers only |
| `CommandDialog` | `class` | `ClassValue` | none | On the dialog |
| `CommandInput` | `modelValue` | `string` | `''` | `v-model`; the typed text. Read it to load results when `filter` is `false` |
| `CommandInput` | `placeholder` | `string` | none | Shown while the field is empty |
| `CommandInput` | `searchLabel` | `string` | `Search` | The field's accessible name |
| `CommandInput` | `class` | `ClassValue` | none | On the row around the field |
| `CommandList` | `listLabel` | `string` | `Commands` | The list's accessible name |
| `CommandList` | `class` | `ClassValue` | none | |
| `CommandItem` | `value` | `string` | none | Required and unique in the palette; passed back in `select` |
| `CommandItem` | `disabled` | `boolean` | `false` | Shown, skipped by the arrow keys, never runs |
| `CommandItem` | `class` | `ClassValue` | none | |
| `CommandGroup` | `heading` | `string` | none | Shown above the group's items, and names the group |
| `CommandGroup` | `class` | `ClassValue` | none | |
| `CommandEmpty` | `class` | `ClassValue` | none | |

Every part takes `class`, merged last. Other attributes on `CommandInput`
(`id`, `aria-*`) go to the `input`; on `CommandDialog` they go to the
dialog element.

## Slots

| Part | Slot | Content |
| --- | --- | --- |
| `Command` | `default` | The input and the list |
| `CommandDialog` | `default` | The input and the list |
| `CommandList` | `default` | Items, groups and the empty message |
| `CommandItem` | `default` | The action's text, and an icon if any; filtering matches the text |
| `CommandGroup` | `default` | Items |
| `CommandEmpty` | `default` | Shown when no item matches, or when there are no items |

## Events

| Part | Event | Payload | When |
| --- | --- | --- | --- |
| `CommandDialog` | `update:open` | `boolean` | The dialog opens or closes, an item's choice included |
| `CommandInput` | `update:modelValue` | `string` | The typed text changes |
| `CommandItem` | `select` | `CommandSelectEvent` | The item is chosen by Enter or a click. `event.detail.value` is its `value`. In a `CommandDialog`, `event.preventDefault()` keeps the dialog open |

## Tokens

None of its own. The box is `surface-raised` with a `border`, `rounded-lg`
and `shadow-md`, with the focus ring around it while the field has focus
(in a dialog, the dialog's surface and no ring); the field row has a bottom
`border`; the highlighted item is `muted-hover` (`muted` matches
`surface-raised` in dark mode); group headings and
the empty message are `muted-foreground`; a disabled item is
`disabled-foreground`.

## States

empty field with every item; typing with matches, with no match (the empty
message, and groups with no match hidden); highlighted item by keyboard and
by hover; disabled item; groups with headings; a list longer than its
height (scrolls); `filter` off with results the caller loads; in the page
and in a dialog; right to left.

## Keyboard

| Key | Action |
| --- | --- |
| Letters | Type in the field; the list shows the matches, the first highlighted |
| `ArrowDown`, `ArrowUp` | Move between items, skipping disabled ones; stop at the ends |
| `Home`, `End` | Highlight the first or last item |
| `Enter` | Choose the highlighted item; in a `CommandDialog` the dialog then closes and focus returns to where it was before it opened |
| `Escape` | In a `CommandDialog`, close without choosing |

## Accessibility

- The field is an `input` with `role="combobox"`, `aria-expanded="true"`,
  `aria-controls` naming the list, `aria-autocomplete="list"` and
  `aria-activedescendant` following the highlighted item. Focus stays in
  the field: a click on an item doesn't move it.
- The list is `role="listbox"` named by `listLabel`, with `role="option"`
  items. The highlighted item has `aria-selected="true"`, the others
  `false`; nothing stays selected after a choice. A disabled item has
  `aria-disabled="true"`.
- When the highlighted item leaves the list (filtered out, or the caller's
  results change), the first item is highlighted, or with none,
  `aria-activedescendant` is removed and Enter does nothing.
- A group with a `heading` is a `group` named by it.
- `CommandDialog` is a modal `dialog` named by `titleLabel`; it opens with
  focus in the field.
- The palette writes no `dir` of its own, so it follows the page's
  direction.

## Do

```vue
<Command :filter="false">
  <CommandInput v-model="query" placeholder="Search customers" />
  <CommandList list-label="Customers">
    <CommandItem
      v-for="customer in results"
      :key="customer.id"
      :value="String(customer.id)"
      @select="openCustomer(customer.id)"
    >
      {{ customer.name }}
    </CommandItem>
    <CommandEmpty v-if="searched">No customer matches.</CommandEmpty>
  </CommandList>
</Command>
```

## Do not

```vue
<!-- A palette is for actions; to fill in a form field, use a combobox with a name. -->
<Command>
  <CommandInput placeholder="Country" />
  <CommandList>
    <CommandItem value="de" @select="country = 'de'">Germany</CommandItem>
    <CommandItem value="fr" @select="country = 'fr'">France</CommandItem>
  </CommandList>
</Command>
```
