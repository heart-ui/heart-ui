# Navigation Menu

A site's top navigation: a row of links and of buttons that open a panel
of more links (products, resources, docs). Use `sidebar` for an app's
own navigation, `dropdown-menu` for actions, and `tabs` for views of one
page.

## Usage

```vue
<NavigationMenu aria-label="Main">
  <NavigationMenuList>
    <NavigationMenuItem value="products">
      <NavigationMenuTrigger>Products</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuLink href="/analytics">Analytics</NavigationMenuLink>
        <NavigationMenuLink href="/billing">Billing</NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuLink href="/pricing" active>Pricing</NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>
```

An item holds either a link, or a trigger and its content. Name the menu
with `aria-label` (or `aria-labelledby`), and give each `nav` on a page
its own name.

## Props

| Part | Prop | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| `NavigationMenu` | `modelValue` | `string` | `''` | `v-model`; the `value` of the open item, `''` when none is open |
| `NavigationMenuItem` | `value` | `string` | none | Names the item for `v-model`; a generated id when unset |
| `NavigationMenuTrigger` | `disabled` | `boolean` | `false` | The trigger can't be pressed or opened, and arrow keys skip it |
| `NavigationMenuLink` | `href` | `string` | none | The page's address; ignored with `asChild` |
| `NavigationMenuLink` | `active` | `boolean` | `false` | The current page: sets `aria-current="page"` |
| `NavigationMenuLink` | `asChild` | `boolean` | `false` | Renders the child (a `RouterLink` or `NuxtLink`) as the link |

`NavigationMenuLink` passes any other attribute of an `a` to it. Every
part takes `class`, merged last.

The menu follows the page's reading direction, in its arrow keys, also
when the page changes it later; a `dir` set on the menu is kept.

## Slots

| Part | Slot | Content |
| --- | --- | --- |
| `NavigationMenu` | `default` | One `NavigationMenuList` |
| `NavigationMenuList` | `default` | The items, in order |
| `NavigationMenuItem` | `default` | A `NavigationMenuLink`, or a `NavigationMenuTrigger` and its `NavigationMenuContent` |
| `NavigationMenuTrigger` | `default` | The trigger's name; a chevron follows it |
| `NavigationMenuContent` | `default` | The panel's links, and any text around them |
| `NavigationMenuLink` | `default` | The link's name, and in a panel a short line under it |

## Events

| Part | Event | Payload | When |
| --- | --- | --- | --- |
| `NavigationMenu` | `update:modelValue` | `string` | A panel opens or closes |
| `NavigationMenuLink` | `select` | `CustomEvent` | A person follows the link; `preventDefault()` keeps its panel open |

## Tokens

None of their own. A top-level link or trigger is `control-md` high with
`control-px-md` padding, `muted-foreground` text, and a `muted` fill with
`foreground` text when hovered or open; the current page's link also
turns `font-medium`. A panel is `surface-raised` with a `border`, `md`
radius and `shadow-md`, 18 rem wide unless `class` sets another width,
and opens below the menu, centred on its trigger and kept on screen. A
link in a panel is a block row with a `muted` fill when hovered. A
disabled trigger uses `disabled-foreground`.

## States

closed; each panel open, by click, hover and keyboard; a current-page
link at the top and in a panel; a disabled trigger; hover and
focus-visible on triggers and links; at 375 px with a panel open; right
to left.

## Keyboard

| Key | Action |
| --- | --- |
| `Tab` | Moves through the top-level links and triggers; from an open trigger, into its panel, then on to the next item |
| `ArrowRight`, `ArrowLeft` | Next, previous top-level item, in reading order, skipping a disabled trigger |
| `Home`, `End` | First, last top-level item |
| `Enter`, `Space` | On a trigger, opens or closes its panel |
| `ArrowDown` | On an open trigger, moves into its panel; in a panel, the next link |
| `ArrowUp` | In a panel, the previous link |
| `Escape` | Closes the panel and returns focus to its trigger |

A pointer resting on a trigger opens its panel; leaving the trigger and
panel closes it. A click on a trigger opens or closes its panel; a click
outside closes it. Following a link closes its panel.

## Accessibility

- `NavigationMenu` is a `nav` landmark, named by the caller's
  `aria-label`.
- Each trigger is a `button` with `aria-expanded` and `aria-controls`;
  its open panel is labelled by the trigger.
- The current page's link has `aria-current="page"`, and shows it by
  weight as well as colour. With `asChild`, pass `active` too: a router
  link's own `aria-current` reaches screen readers, but only `active`
  shows the mark.
- The chevron in a trigger is hidden from screen readers.

## Do

```vue
<!-- With a router, the link renders the router's own link and keeps its address. -->
<NavigationMenuItem>
  <NavigationMenuLink as-child :active="route.path === '/pricing'">
    <RouterLink to="/pricing">Pricing</RouterLink>
  </NavigationMenuLink>
</NavigationMenuItem>
```

## Do not

```vue
<!-- A trigger only opens a panel: a page behind the word is unreachable. -->
<NavigationMenuItem>
  <NavigationMenuTrigger @click="goToProducts">Products</NavigationMenuTrigger>
</NavigationMenuItem>
```
