# Settings

A screen to change independent options grouped by topic: a header, then a
navigation of topics beside the current topic's options.

## Use when

Users change independent options grouped by topic, such as a workspace's
details, notifications and billing.

## Avoid when

Users create or edit one record: use `form-page`. A single option or two:
put them where they apply, or in a `dialog`.

## Regions

| Region | Belongs here |
| --- | --- |
| `header` | One `page-header`: the title and an optional description |
| `nav` | Links to the topics, the current one `aria-current="page"` |
| `default` | The current topic's options, grouped under `form-section`s |

## Props

```ts
interface SettingsProps {
  /** Names the topics' navigation for screen readers. */
  navLabel?: string
  /** The topic's values are loading: sets aria-busy on the default region. */
  loading?: boolean
  /** A topic with a row of cards: the nav sits above, the options fill the row. */
  wide?: boolean
  class?: ClassValue
}
```

`navLabel` defaults to `Settings`. Pass another name when the page has more
than one settings area, so the landmark stays distinct from app-shell's
navigation.

## Data

The layout takes no data. Each topic is a link the page passes, usually to
its own URL; a `RouterLink` or `NuxtLink` works in its place. Options that
apply at once (a `switch`) save on change; options that need a Save button
sit in their own `Form`. Keep to one primary button per view: when a topic
holds more than one such form, make the other Save buttons `secondary`, or
give each form its own topic.

## States

- `loading`: skeletons shaped like the options (a label, then a control),
  and `loading` set so the region is `aria-busy`.
- `error`: an `alert` saying the settings couldn't load, with a Retry
  button, in place of the options.
- `long`: long values and labels wrap inside the column; the page scrolls.

Settings have no empty state: a topic always has options.

## Responsive

- Below 1024 px: the regions stack in the order header, nav, default. Let
  the links wrap, so the topics take a row or two and never scroll
  sideways.
- 1024 px and wider: the nav takes the first quarter of the row and the
  options the rest, `gap-lg` apart; the nav is on the start side, the right in
  right-to-left text. In a `wide` topic the nav stays above the options.

The options are capped at `content-narrow`, aligned to the start: the
width forms read best at. A topic with a row of cards, such as billing's
plans, sets `wide`: the nav sits above the options at every width, as below
1024 px, and the options fill the row up to `content-max`, so three cards
fit side by side from 1024 px inside `app-shell`. Such a topic stays in
`settings`. In a wide topic, write the nav as a row: the same list without
`lg:flex-col` and without full-width buttons. Going from a normal topic to
a wide one, the nav moves above the options; set `wide` on every topic of
the area if it shouldn't move. The header and the row sit `section-gap`
apart. A region with no slot renders nothing; the options alone fill the
row.

## Keyboard

The topic links are in the tab order before the options. The layout adds no
keys of its own.

## Built from

Layout containers only: the regions take blocks or components. The nav
region is a `nav` landmark named by `navLabel`; inside
`app-shell`'s `default` slot the layout renders no other landmark, since
the shell's `main` is the page's. On its own, as a screen without the
shell, its root is the page's `main`. Update `app-shell` to 0.2.0 or later with it, or an older shell and the layout each render a `main`.

## Usage

```vue
<Settings>
  <template #header>
    <h1 class="text-2xl font-semibold">Settings</h1>
  </template>
  <template #nav>
    <ul class="flex flex-wrap gap-gap-sm lg:flex-col">
      <li v-for="topic in topics" :key="topic.href">
        <Button as-child :variant="topic.current ? 'secondary' : 'ghost'" class="w-full justify-start">
          <a :href="topic.href" :aria-current="topic.current ? 'page' : undefined">
            {{ topic.label }}
          </a>
        </Button>
      </li>
    </ul>
  </template>
  <Switch v-model="weeklySummary">Weekly summary</Switch>
</Settings>
```

## Do

```vue
<!-- The current topic is marked, so screen readers say "current page". -->
<Settings>
  <template #nav>
    <a href="/settings/general" aria-current="page">General</a>
    <a href="/settings/billing">Billing</a>
  </template>
  <Switch v-model="weeklySummary">Weekly summary</Switch>
</Settings>
```

```vue
<!-- Billing's plans are a row of cards: wide gives them the whole row. -->
<Settings wide>
  <template #nav>
    <ul class="flex flex-wrap gap-gap-sm">
      <li><a href="/settings/general">General</a></li>
      <li><a href="/settings/billing" aria-current="page">Billing</a></li>
    </ul>
  </template>
  <div class="grid gap-gap-md lg:grid-cols-3">
    <Card v-for="plan in plans" :key="plan.name">…</Card>
  </div>
</Settings>
```

## Do not

```vue
<!-- The nav region is already a nav landmark: a second one inside it is a nested landmark. -->
<Settings>
  <template #nav>
    <nav aria-label="Topics">
      <a href="/settings/general">General</a>
    </nav>
  </template>
</Settings>
```
