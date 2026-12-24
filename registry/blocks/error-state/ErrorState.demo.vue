<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Button } from '@/components/ui/button'
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Icon } from '@/lib/icon'
import DemoStates from '../_fixtures/DemoStates.vue'
import { FirstRunState } from '../first-run-state'
import { PageHeader } from '../page-header'
import { AppShell } from '../../layouts/app-shell'
import { ListFilters } from '../../layouts/list-filters'
import { ErrorState } from '.'

const nav = [
  { label: 'Orders', icon: 'receipt', active: true },
  { label: 'Customers', icon: 'people', active: false },
  { label: 'Settings', icon: 'settings', active: false },
] as const

const columns = ['Order', 'Customer', 'Status', 'Total'] as const

const text = {
  default: {
    title: "Orders couldn't load",
    description: 'Check your connection, then try again.',
  },
  long: {
    title:
      "Purchase orders from the Basic Learning and Educational Computing Cooperative couldn't load",
    description:
      "The shop didn't answer in time. Check your connection or the shop's status page, then try again; orders placed meanwhile are kept and show up once the shop answers.",
  },
}

// Try again shows the region's loading, as a page does while it fetches again; the state switch
// starts each state afresh.
const retrying = ref(false)

// A live region that reaches the accessibility tree with its text is often not announced, so the
// text follows the first frame painted with the region empty.
const mounted = ref(false)
onMounted(() => requestAnimationFrame(() => setTimeout(() => (mounted.value = true))))
</script>

<template>
  <AppShell>
    <template #sidebar>
      <SidebarHeader>
        <span class="truncate font-semibold">Acme</span>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup heading="Sales">
          <SidebarItem
            v-for="entry in nav"
            :key="entry.label"
            :href="`#${entry.label.toLowerCase()}`"
            :active="entry.active"
          >
            <template #leading><Icon :name="entry.icon" class="size-4 shrink-0" /></template>
            {{ entry.label }}
          </SidebarItem>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>Ada Lovelace</SidebarFooter>
    </template>
    <template #topbar>
      <span class="truncate font-medium">Orders</span>
    </template>

    <DemoStates v-slot="{ state }" @change="retrying = false">
      <!-- Positioned, so the screen-reader-only status stays inside it; outside the busy region,
           so its words aren't held back. -->
      <div class="relative">
        <p role="status" class="sr-only">
          {{ mounted && (state === 'loading' || retrying) ? 'Loading orders' : '' }}
        </p>
        <ListFilters :loading="state === 'loading' || retrying">
          <template #header>
            <PageHeader title="Orders" description="Every order your customers place." />
          </template>
          <template #data>
            <!-- The orders table itself, with skeletons in its cells, so the loading keeps its shape. -->
            <Table v-if="state === 'loading' || retrying">
              <TableCaption>Orders</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead v-for="column in columns" :key="column">{{ column }}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in 6" :key="row">
                  <TableCell v-for="column in columns" :key="column">
                    <Skeleton class="h-lh w-full" />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <FirstRunState
              v-else-if="state === 'empty'"
              title="No orders yet"
              description="Orders your customers place show up here, with their status and total."
            >
              <template #actions>
                <Button variant="primary">Create order</Button>
              </template>
            </FirstRunState>
            <ErrorState
              v-else
              :title="text[state === 'long' ? 'long' : 'default'].title"
              :description="text[state === 'long' ? 'long' : 'default'].description"
              @retry="retrying = true"
            />
          </template>
        </ListFilters>
      </div>
    </DemoStates>
  </AppShell>
</template>
