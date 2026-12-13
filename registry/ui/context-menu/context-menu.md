# Context Menu

A menu of actions opened by right-clicking, long-pressing or pressing
`Shift+F10` in an area: a file, a row, a canvas object. It is a shortcut,
never the only way to reach an action: put the same actions in a visible
`dropdown-menu` or button too.

## Usage

```vue
<!-- A shortcut to the row's own menu, which keyboard and touch users reach. -->
<ContextMenu>
  <ContextMenuTrigger class="flex items-center gap-gap-md rounded-md border border-border p-3">
    <p class="flex-1">{{ file.name }}</p>
    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <Button variant="ghost" :aria-label="`More actions for ${file.name}`">
          <Icon name="more" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem @select="rename">Rename</DropdownMenuItem>
        <DropdownMenuItem variant="danger" @select="remove">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem @select="rename">Rename</ContextMenuItem>
    <ContextMenuSeparator />
    <ContextMenuItem variant="danger" @select="remove">Delete</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```

## Props

| Part | Prop | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| `ContextMenu` | `open` | `boolean` | none | `v-model:open` |
| `ContextMenu` | `modal` | `boolean` | `true` | `false` keeps the page usable while open |
| `ContextMenuTrigger` | `asChild` | `boolean` | `false` | Merge onto the child |
| `ContextMenuTrigger` | `as` | `string \| Component` | `div` | Element to render |
| `ContextMenuTrigger` | `disabled` | `boolean` | `false` | The browser's own menu opens instead |
| `ContextMenuItem` | `variant` | `default \| danger` | `default` | `danger` for destructive actions |
| `ContextMenuItem` | `disabled` | `boolean` | `false` | |
| `ContextMenuCheckboxItem` | `modelValue` | `boolean` | `false` | `v-model` |
| `ContextMenuCheckboxItem` | `disabled` | `boolean` | `false` | |
| `ContextMenuRadioGroup` | `modelValue` | `string` | none | `v-model`; the chosen item's `value` |
| `ContextMenuRadioItem` | `value` | `string` | none | Required |
| `ContextMenuRadioItem` | `disabled` | `boolean` | `false` | |
| `ContextMenuSub` | `open` | `boolean` | none | `v-model:open` |
| `ContextMenuSubTrigger` | `disabled` | `boolean` | `false` | |

Every part that renders an element takes `class`, merged last.
`ContextMenu` and `ContextMenuSub` render no element of their own. The
trigger has no styles of its own: it is the area, styled by the caller.

The menu opens at the pointer, or at the focused element for
`Shift+F10`. Name a `ContextMenuRadioGroup` with one `ContextMenuLabel`
inside it, or with `aria-label`. The menu reads right to left under a
Reka `ConfigProvider` with `dir="rtl"` (a provider can't force left to
right, since Reka gives every provider `ltr` by default), and otherwise
follows the reading direction of its trigger (the `dir` of an ancestor),
also when the page flips it while the menu is open. That sets the side a
submenu opens on and the arrow key that opens it. A long menu is capped
at the room on screen and scrolls; to cap it lower, pass a `style` with
`max-height`.

## Slots

| Part | Slot | Content |
| --- | --- | --- |
| `ContextMenu` | `default` | The trigger and the content |
| `ContextMenuTrigger` | `default` | The area the menu belongs to |
| `ContextMenuContent` | `default` | Items, labels, separators and submenus |
| `ContextMenuItem` | `default` | The action's name |
| `ContextMenuItem` | `leading` | An icon before the name |
| `ContextMenuItem` | `trailing` | A shortcut hint or icon after the name |
| `ContextMenuCheckboxItem` | `default` | The option's name |
| `ContextMenuRadioGroup` | `default` | Radio items |
| `ContextMenuRadioItem` | `default` | The option's name |
| `ContextMenuLabel` | `default` | A heading for the items that follow |
| `ContextMenuSub` | `default` | The sub trigger and the sub content |
| `ContextMenuSubTrigger` | `default` | The submenu's name |
| `ContextMenuSubContent` | `default` | The submenu's items |

## Events

| Part | Event | Payload | When |
| --- | --- | --- | --- |
| `ContextMenu` | `update:open` | `boolean` | The menu opens or closes |
| `ContextMenuItem` | `select` | `Event` | Chosen by click, `Enter` or `Space`; `preventDefault()` keeps the menu open |
| `ContextMenuCheckboxItem` | `update:modelValue` | `boolean` | Toggled |
| `ContextMenuCheckboxItem` | `select` | `Event` | Chosen |
| `ContextMenuRadioGroup` | `update:modelValue` | `string` | An item is chosen |
| `ContextMenuRadioItem` | `select` | `Event` | Chosen |
| `ContextMenuSub` | `update:open` | `boolean` | The submenu opens or closes |

## Tokens

None of its own; it shares `dropdown-menu`'s styles. The menu is
`surface-raised` with `shadow-md`, stacked at `z-popover`; the
highlighted item is `muted`; a danger item uses
`danger-subtle-foreground`, and `danger-subtle` when highlighted.

## States

closed, open; item hover and keyboard highlight; disabled item; danger
item; items with leading icons and trailing shortcuts; checkbox items on
and off; radio items; labels and separators; an open submenu; a disabled
trigger.

## Keyboard

| Key | Action |
| --- | --- |
| `Shift+F10`, `ContextMenu` | Open the menu on a focused element inside the trigger |
| `ArrowDown`, `ArrowUp` | Move between items, skipping disabled ones |
| `Enter`, `Space` | Choose the highlighted item |
| `ArrowRight` (`ArrowLeft` in RTL) | Open a submenu |
| `ArrowLeft` (`ArrowRight` in RTL) | Close a submenu |
| Letters | Jump to the next item starting with them |
| `Escape` | Close |

## Accessibility

- The content is `role="menu"`; items are `menuitem`, `menuitemcheckbox`
  and `menuitemradio`, with `aria-checked` on the last two.
- The trigger is an area, not a button: keyboard users reach the menu
  from a focusable element inside it, so put one there (the row's link
  or button).
- Leading icons and the check and radio marks are `aria-hidden`.
- A trailing shortcut hint is text; it is read as part of the item's name.

## Do

```vue
<ContextMenuItem @select="duplicate">
  <template #leading><Icon name="add" /></template>
  Duplicate
  <template #trailing>D</template>
</ContextMenuItem>
```

## Do not

```vue
<!-- The only way to delete: touch and keyboard users rarely find a context menu. -->
<ContextMenu>
  <ContextMenuTrigger><p>{{ file.name }}</p></ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem variant="danger" @select="remove">Delete</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```
