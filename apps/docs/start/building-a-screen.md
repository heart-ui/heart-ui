# Building a screen

Heart UI builds a whole screen from three kinds of item: a
[layout](/layouts/) arranges the page's regions, [blocks](/blocks/) fill
them, and [components](/components/) fill whatever no block covers. This page
walks through one screen from brief to audit. The full rules are in
[Layout rules](/guide/layout-rules).

## 1. Write a brief

Before any code, write four lines:

- **Who** uses the screen.
- **The one primary task** they come to do.
- **The content**, ranked by importance.
- **The primary action**: one per view.

For example: a store manager opens the overview every morning to see how
sales are going; content is revenue, orders and churn, then recent
activity; the primary action is "New report".

## 2. Pick one layout

Choose the layout whose "Use when" matches the brief, and check its "Avoid
when" names nothing closer. The brief above watches several measures at a
glance, so it takes [Dashboard](/layouts/dashboard). Every signed-in screen
sits inside [App shell](/layouts/app-shell); sign-in screens use
[Auth](/layouts/auth) instead.

List the layouts from your terminal:

```sh
npx heart-ui list --category layout
```

## 3. Fill each region with blocks

Each layout page lists its regions and the blocks that belong in each. The
dashboard's `header` takes a [Page header](/blocks/page-header) and its
`stats` a [Stats row](/blocks/stats-row). Add the items; `add` brings
the components they need:

```sh
npx heart-ui add app-shell dashboard page-header stats-row
```

Then put them together:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { PageHeader } from '@/components/blocks/page-header'
import { StatsRow, type StatsRowStat } from '@/components/blocks/stats-row'
import {
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { AppShell } from '@/layouts/app-shell'
import { Icon } from '@/lib/icon'
import { Dashboard } from '@/layouts/dashboard'

const collapsed = ref(false)
const loading = ref(true)
const failed = ref(false)
const stats = ref<StatsRowStat[]>([])

async function load() {
  loading.value = true
  failed.value = false
  try {
    stats.value = await fetchStats()
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}
load()
</script>

<template>
  <AppShell v-model:collapsed="collapsed">
    <template #sidebar>
      <SidebarHeader>
        <span class="font-semibold">Acme</span>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup heading="Store">
          <SidebarItem href="/overview" active>
            <template #leading><Icon name="home" class="size-4" /></template>
            Overview
          </SidebarItem>
          <SidebarItem href="/orders">
            <template #leading><Icon name="receipt" class="size-4" /></template>
            Orders
          </SidebarItem>
        </SidebarGroup>
      </SidebarContent>
    </template>
    <template #topbar>
      <span class="font-medium">Overview</span>
    </template>

    <Dashboard>
      <template #header>
        <PageHeader
          title="Overview"
          description="How the store is doing this month."
          :actions="[{ id: 'report', label: 'New report', variant: 'primary' }]"
          @select="openReport"
        />
      </template>
      <template #stats>
        <StatsRow :stats="stats" :loading="loading" :error="failed" @retry="load" />
      </template>
      <template #main>
        <!-- A chart-card or a table: the content read first. -->
      </template>
      <template #aside>
        <!-- An activity-feed: secondary, narrower content. -->
      </template>
    </Dashboard>
  </AppShell>
</template>
```

`fetchStats` and `openReport` stand for your own code. Use a bare component
only where no block fits, and style with the theme's token utilities
(`bg-muted`, `gap-gap-md`, `p-page-px`), never raw colours or sizes.

## 4. Build every state

Each data region needs four states. Most blocks render them for you through
props, as `StatsRow` does with `loading` and `error`; each block's page says
which it covers.

| State | Show |
| --- | --- |
| Empty | What goes here and the action that fills it: [First run state](/blocks/first-run-state), or [No results state](/blocks/no-results-state) after a search |
| Loading | Skeletons shaped like the content, on a container marked `aria-busy`: [Skeleton page](/blocks/skeleton-page) for a whole page |
| Error | What failed and a way to retry, in the region that failed: [Error state](/blocks/error-state) |
| Long content | Real lengths: long names wrap, long lists scroll the page or page through |

## 5. Check it

Look at the screen at 375, 768 and 1280 px wide, then run the audit on its
files:

```sh
npx heart-ui audit src/pages/Overview.vue
```

The audit reads the files and reports each check by its id. It exits with 1
when any check fails, and `--json` prints the results for a script.

| Id | Check |
| --- | --- |
| `A1` | The root is a Heart UI layout, or the file sits in a route under one |
| `A2` | No raw values: no hex or named colours, no pixel or rem literals, no Tailwind palette or arbitrary-value classes |
| `A3` | No bare `button`, `input`, `select`, `dialog` or `table` where a Heart UI component exists |
| `A4` | At most one `variant="primary"` button per view |
| `A5` | Data regions handle empty, loading and error |
| `A6` | No `reka-ui` import in app code |
| `A7` | Interactive elements have accessible names |
| `A8` | No modal opened from inside a modal |
| `A9` | Headings go down one level at a time: none more than one level below the heading before it |

Name the screen and the components you split out of it in one call:
A1 and A5 are screen checks, so a component the screen imports passes them
and the screen answers for them.

Fix every finding and run it again. A coding agent follows the same steps:
see [Using Heart UI with coding agents](./coding-agents).
