# Tree

Show nested items a person can open and close, and let them choose one or
several: a file browser, folders of documents, an org chart, categories.
Use `sidebar` for page navigation and `accordion` for sections of content.

## Usage

```vue
<Tree v-slot="{ flattenItems }" v-model="selected" :items="items" aria-label="Files">
  <TreeItem v-for="item in flattenItems" :key="item._id" v-bind="item.bind">
    {{ item.value.name }}
  </TreeItem>
</Tree>
```

Here `items` is an array such as
`[{ id: 'src', name: 'src', children: [{ id: 'main', name: 'main.ts' }] }, { id: 'readme', name: 'README.md' }]`.
`Tree` flattens the open branches into one list in reading order; render
a `TreeItem` for each entry with `v-bind="item.bind"`, which passes its
`value` and `level`. Each item needs a unique `id`; children go in
`children`.

## Props

| Part | Prop | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| `Tree` | `items` | `T[]` | none | Required; the top-level items, each with `id` and, for a branch, `children` |
| `Tree` | `modelValue` | `T \| T[]` | none | `v-model`; the chosen item, or the chosen items with `multiple`: the objects from `items` themselves |
| `Tree` | `expanded` | `string[]` | `[]` | `v-model:expanded`; the `id`s of the open branches |
| `Tree` | `multiple` | `boolean` | `false` | A person can choose several items, each on its own |
| `Tree` | `disabled` | `boolean` | `false` | No item can be chosen or opened |
| `TreeItem` | `value` | `T` | none | Required; from `item.bind` |
| `TreeItem` | `level` | `number` | none | Required; from `item.bind`, 1 at the top |
| `TreeItem` | `disabled` | `boolean` | `false` | The item can't be chosen or opened, and arrow keys skip it |

Every part takes `class`, merged last. Name the tree with `aria-label`
(or `aria-labelledby`).

The tree follows the page's reading direction, in its indent, its arrows
and the keys that open and close a branch, also when the page changes it
later; a `dir` set on the tree is kept.

## Slots

| Part | Slot | Props | Content |
| --- | --- | --- | --- |
| `Tree` | `default` | `flattenItems` | A `TreeItem` per entry, in order |
| `TreeItem` | `default` | none | The item's name |
| `TreeItem` | `leading` | none | An icon before the name, hidden from screen readers |

## Events

| Part | Event | Payload | When |
| --- | --- | --- | --- |
| `Tree` | `update:modelValue` | `T \| T[] \| undefined` | A person chooses an item or clears the choice |
| `Tree` | `update:expanded` | `string[]` | A person opens or closes a branch |
| `TreeItem` | `select` | `TreeItemSelectEvent` | Before the item is chosen; `preventDefault()` keeps the choice as it is |
| `TreeItem` | `toggle` | `TreeItemToggleEvent` | Before a branch opens or closes; `preventDefault()` keeps it as it is |

## Tokens

None of their own. A row is `control-sm` high with `control-px-sm`
padding, indented by `gap-lg` per level. A hovered row is `muted`; a
chosen row is `primary-subtle` with `primary-subtle-foreground` text. A
branch shows a chevron at the inline start, pointing toward the inline
end when closed and down when open; a leaf keeps the same space empty so
names line up. A chosen item also shows a mark that isn't colour: a check
at the row's inline end in a single tree, and a checkbox mark at its
inline start, filled `primary` with a check when chosen, in a multiple
tree. A disabled row uses `disabled-foreground` and no fill, even when
chosen; its check stays, and its checkbox mark shows at half opacity, as
a disabled `checkbox` does.

## States

single and multiple; branches closed and open, three levels deep; a
chosen leaf and a chosen branch; several chosen in a multiple tree; a
disabled item; a disabled tree; hover and focus-visible on a row; with
and without leading icons; a long name at 375 px; right to left.

## Keyboard

| Key | Action |
| --- | --- |
| `Tab` | Moves into the tree, to the item last focused (the first at first), and out again: the tree is one stop |
| `ArrowDown`, `ArrowUp` | Next, previous visible item, skipping disabled ones |
| `ArrowRight` | On a closed branch, opens it; on an open one, moves to its first child (`ArrowLeft` in right to left) |
| `ArrowLeft` | On an open branch, closes it; otherwise moves to the parent (`ArrowRight` in right to left) |
| `Home`, `End` | First, last visible item |
| `Enter`, `Space` | Chooses the focused item; in a multiple tree, adds or removes it |
| A letter | Moves to the next item whose name starts with it |

A click chooses the item and, on a branch, also opens or closes it. In a
single tree, choosing the chosen item again clears the choice.

## Accessibility

- `Tree` is a `tree` named by the caller's `aria-label`; with `multiple`
  it has `aria-multiselectable="true"`.
- Each `TreeItem` is a `treeitem` with `aria-level`, `aria-setsize` and
  `aria-posinset`, so a screen reader says where it sits though the list
  is flat. A branch has `aria-expanded`; every item has `aria-selected`.
  A disabled item has `aria-disabled="true"`.
- The item's name is its text; the chevron, the marks and the `leading`
  slot are hidden from screen readers.

## Do

```vue
<!-- Named, and opened at the branch that holds the chosen item. -->
<Tree
  v-slot="{ flattenItems }"
  v-model="selected"
  v-model:expanded="expanded"
  :items="items"
  aria-label="Documents"
>
  <TreeItem v-for="item in flattenItems" :key="item._id" v-bind="item.bind">
    {{ item.value.name }}
  </TreeItem>
</Tree>
```

## Do not

```vue
<!-- A button inside an item adds a second tab stop the tree's keys never reach. -->
<TreeItem v-for="item in flattenItems" :key="item._id" v-bind="item.bind">
  {{ item.value.name }}
  <Button size="sm">Delete</Button>
</TreeItem>
```
