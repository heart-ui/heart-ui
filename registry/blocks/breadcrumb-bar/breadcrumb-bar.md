# Breadcrumb bar

The trail of pages above the current one, kept short: a long trail folds
its middle pages into a menu.

## Use when

A screen sits two or more levels deep: put the trail in a page header's
`header` slot, or in the app shell's `topbar`, so people see where they are
and can step back up.

## Avoid when

Switching between views of the same page: use `tabs`. A trail you lay out
by hand, with custom separators: use the `breadcrumb` component.

## Data

```ts
interface BreadcrumbBarItem {
  label: string
  /** The page's address; an ancestor without one renders as text. The current page ignores it. */
  href?: string
}

interface BreadcrumbBarProps {
  /** Root first; the last item is the current page. */
  items: BreadcrumbBarItem[]
  /** The landmark's accessible name. Default "Breadcrumb". */
  navLabel?: string
  /** The menu that holds the folded pages. Default "More pages". */
  moreLabel?: string
}
// Slot: link({ item }) renders the link of an ancestor with an href, such as a RouterLink or
// NuxtLink, in the trail and in the menu. Without it, each ancestor with an
// href is a plain link.
```

## States

- `long`: six levels with long labels. From 768 px the middle pages fold
  into the menu; long labels wrap inside the row. Nothing scrolls sideways.

The bar loads nothing itself: a page waiting on its record passes the
levels it knows.

## Responsive

- 1280 px and 768 px: up to four items all show. Past four, the first item,
  the "More pages" menu, the parent and the current page show; the menu
  lists the pages between, in order.
- 375 px, up to 767 px: up to two items show. Past two, the menu, the parent
  and the current page show; the menu lists every earlier page, in order.
  Every link and the menu trigger are `control-md` tall. A menu left open
  closes when the window grows past 768 px and nothing is folded any more.
- When the menu or its trigger hides or goes away (the window grows, or
  the items drop to two) while it holds focus, focus moves to the parent's
  link, else the nearest earlier link, else the current page.

## Built from

`breadcrumb` for the trail, `dropdown-menu` and `button` for the menu of
folded pages. It renders a `nav` landmark with an ordered list; the current
page has `aria-current="page"`.

## Usage

```vue
<BreadcrumbBar
  :items="[
    { label: 'Customers', href: '/customers' },
    { label: 'Acme Corp', href: '/customers/acme' },
    { label: 'Ada Lovelace' },
  ]"
/>
```

## Do

Pass router links through the `link` slot, so moving up the trail stays in
the app.

```vue
<BreadcrumbBar
  :items="[
    { label: 'Settings', href: '/settings' },
    { label: 'Members' },
  ]"
>
  <template #link="{ item }">
    <RouterLink :to="item.href">{{ item.label }}</RouterLink>
  </template>
</BreadcrumbBar>
```

## Do not

Don't make the current page a link or leave it out: it is the trail's
last item, and screen readers announce it as the current page.
