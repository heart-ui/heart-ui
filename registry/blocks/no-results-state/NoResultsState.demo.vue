<script setup lang="ts">
import { reactive } from 'vue'
import { Badge } from '@/components/ui/badge'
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
import type { DemoState } from '../_fixtures/demo-state'
import { customers, type Customer } from '../_fixtures'
import { ErrorState } from '../error-state'
import { FilterBar, type FilterBarFilter } from '../filter-bar'
import { FirstRunState } from '../first-run-state'
import { PageHeader } from '../page-header'
import { AppShell } from '../../layouts/app-shell'
import { ListFilters } from '../../layouts/list-filters'
import { NoResultsState } from '.'

const nav = [
  { label: 'Orders', icon: 'receipt', active: false },
  { label: 'Customers', icon: 'people', active: true },
  { label: 'Settings', icon: 'settings', active: false },
] as const

const filters: FilterBarFilter[] = [
  {
    id: 'status',
    label: 'Status',
    options: [
      { value: 'active', label: 'Active' },
      { value: 'trial', label: 'Trial' },
      { value: 'churned', label: 'Churned' },
    ],
  },
  {
    id: 'plan',
    label: 'Plan',
    options: [
      { value: 'free', label: 'Free' },
      { value: 'team', label: 'Team' },
      { value: 'enterprise', label: 'Enterprise' },
    ],
  },
]
const columns = ['Name', 'Email', 'Plan', 'Status'] as const
const statusVariant: Record<Customer['status'], 'success' | 'info' | 'neutral'> = {
  active: 'success',
  trial: 'info',
  churned: 'neutral',
}

// Each demo state opens on its own search: default and long on searches that match nothing.
const presets: Partial<Record<DemoState, { search: string; values: Record<string, string> }>> = {
  default: { search: 'Northwind', values: {} },
  long: {
    search: 'Basic Learning and Educational Computing Cooperative of the Northern Territories',
    values: { plan: 'enterprise' },
  },
}
const searches = reactive<Partial<Record<DemoState, string>>>({})
const values = reactive<Partial<Record<DemoState, Record<string, string>>>>({})
function reset() {
  for (const [state, preset] of Object.entries(presets) as [
    DemoState,
    { search: string; values: Record<string, string> },
  ][]) {
    searches[state] = preset.search
    values[state] = { ...preset.values }
  }
}
reset()
function clear(state: DemoState) {
  searches[state] = ''
  values[state] = {}
}

function matching(state: DemoState) {
  const query = (searches[state] ?? '').trim().toLowerCase()
  const set = values[state] ?? {}
  return customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(query) &&
      (!set.status || customer.status === set.status) &&
      (!set.plan || customer.plan === set.plan),
  )
}
const title = (state: DemoState) =>
  searches[state]?.trim()
    ? `No customers match “${searches[state]!.trim()}”`
    : 'No customers match these filters'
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
      <span class="truncate font-medium">Customers</span>
    </template>

    <DemoStates v-slot="{ state }" @change="reset">
      <ListFilters :loading="state === 'loading'">
        <template #header>
          <PageHeader title="Customers" description="Everyone with an account in this workspace." />
        </template>
        <template #filters>
          <FilterBar
            :search="searches[state] ?? ''"
            :values="values[state] ?? {}"
            :filters="filters"
            search-label="Search customers"
            @update:search="searches[state] = $event"
            @update:values="values[state] = $event"
          />
        </template>
        <template #data>
          <!-- The customers table itself, with skeletons in its cells, so the loading keeps its shape. -->
          <Table v-if="state === 'loading'">
            <TableCaption>Customers in this workspace</TableCaption>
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
          <ErrorState
            v-else-if="state === 'error'"
            title="Customers couldn't load"
            description="Check your connection, then try again."
          />
          <FirstRunState
            v-else-if="state === 'empty'"
            title="No customers yet"
            description="Customers you add or import show up here, with their plan and status."
          >
            <template #actions>
              <Button variant="primary">Add customer</Button>
            </template>
          </FirstRunState>
          <NoResultsState
            v-else-if="matching(state).length === 0"
            :title="title(state)"
            description="Try another name or filter, or clear them to see every customer."
            @clear="clear(state)"
          />
          <Table v-else>
            <TableCaption>Customers in this workspace</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead v-for="column in columns" :key="column">{{ column }}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="customer in matching(state).slice(0, 6)" :key="customer.id">
                <TableHead scope="row">{{ customer.name }}</TableHead>
                <TableCell>{{ customer.email }}</TableCell>
                <TableCell class="capitalize">{{ customer.plan }}</TableCell>
                <TableCell>
                  <Badge :variant="statusVariant[customer.status]" class="capitalize">
                    {{ customer.status }}
                  </Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </template>
      </ListFilters>
    </DemoStates>
  </AppShell>
</template>
