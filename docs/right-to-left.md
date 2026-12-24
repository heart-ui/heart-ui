# Right to left

Heart UI items lay out with logical properties (`ps-*`, `me-*`, `start-*`),
so they follow the page's reading direction. An app in Arabic, Hebrew or
another right-to-left language sets the direction in two places.

```html
<html dir="rtl">
```

```vue
<script setup lang="ts">
import { ConfigProvider } from 'reka-ui'
</script>

<template>
  <ConfigProvider dir="rtl">
    <RouterView />
  </ConfigProvider>
</template>
```

In Nuxt, set `htmlAttrs: { dir: 'rtl' }` under `app.head` in
`nuxt.config.ts`, and wrap `<NuxtPage />` in `app.vue` the same way.

## Why both

`dir` on `html` sets the layout: which side text starts on, where padding
and margins go, which way rows run.

Some items are built on Reka UI parts that take their direction from
Reka's `ConfigProvider`, not from the page, and without one they work left
to right. With `dir` on `html` only:

- the radio group's arrow keys step left to right;
- the select and the combobox write `dir="ltr"`, so their text, lists
  and arrow keys run left to right;
- a dropdown menu runs left to right, and its submenus open on the right;
- an open tooltip or popover writes `dir="ltr"`;
- breadcrumb and pagination chevrons, and the sidebar trigger's, point the
  wrong way.

The rest reads the page's direction itself: tabs, slider, calendar, the
date pickers (their popover calendar included), scroll area, stepper,
navigation menu, tags input and the context menu, which follows the
direction of its trigger, among others. The provider changes nothing for those.

Reka gives every provider `ltr` by default, so a part can't tell a
provider left at its default from none: set `dir="rtl"` on it whenever
the page is right to left. An app that switches direction binds both to
the same value.

## Items that say more

- [Breadcrumb](../registry/ui/breadcrumb/breadcrumb.md): the separator's
  direction.
- [Context menu](../registry/ui/context-menu/context-menu.md): how it
  reads its trigger's direction.
- [Dropdown menu](../registry/ui/dropdown-menu/dropdown-menu.md): the
  arrow key that opens a submenu.
- [Pagination](../registry/ui/pagination/pagination.md): the previous
  and next chevrons.
