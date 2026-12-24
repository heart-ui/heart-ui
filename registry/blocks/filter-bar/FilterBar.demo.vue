<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Pagination } from '@/components/ui/pagination'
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
import { customers, type Customer } from '../_fixtures'
import { AppShell } from '../../layouts/app-shell'
import { ListFilters } from '../../layouts/list-filters'
import { FilterBar, type FilterBarFilter } from '.'

// The demo is a screen: the bar in list-filters' filters region, above the customers it filters.
const nav = [
  { label: 'Orders', icon: 'receipt', active: false },
  { label: 'Customers', icon: 'people', active: true },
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
// Six filters with long labels collapse into the Filters popover. Only status and plan narrow the
// sample rows; the others have no matching field in it.
const longFilters: FilterBarFilter[] = [
  ...filters.map((filter) => ({ ...filter, label: `Customer ${filter.label.toLowerCase()}` })),
  {
    id: 'region',
    label: 'Billing region of the customer account',
    options: [
      { value: 'emea', label: 'Europe, the Middle East and Africa' },
      { value: 'amer', label: 'North, Central and South America' },
    ],
  },
  {
    id: 'owner',
    label: 'Account owner',
    options: [
      { value: 'ada', label: 'Ada Lovelace' },
      { value: 'grace', label: 'Grace Hopper' },
    ],
  },
  {
    id: 'source',
    label: 'Signed up through',
    options: [
      { value: 'web', label: 'The website' },
      { value: 'sales', label: 'A sales conversation' },
    ],
  },
  {
    id: 'renewal',
    label: 'Renews within',
    options: [
      { value: '30', label: 'The next 30 days' },
      { value: '90', label: 'The next 90 days' },
    ],
  },
]

// The bar has no loading or error state of its own; the screen's data region does, so the demo
// offers them through meta.demoStates. A search or filter that matches nothing shows no-results.
const retried = ref(false)
const bar = useTemplateRef<{ $el: HTMLElement }>('bar')
// Retry goes away once chosen; focus that was on it moves to the search, above the rows it loaded.
function retry(event: MouseEvent) {
  const hadFocus = event.currentTarget === document.activeElement
  retried.value = true
  if (!hadFocus) return
  void nextTick(() =>
    bar.value?.$el.querySelector<HTMLInputElement>('input[type="search"]')?.focus(),
  )
}
const pageSize = 10
const page = ref(1)
const search = ref('')
const values = ref<Record<string, string>>({})
const matching = computed(() => {
  const query = search.value.trim().toLowerCase()
  return customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(query) &&
      (!values.value.status || customer.status === values.value.status) &&
      (!values.value.plan || customer.plan === values.value.plan),
  )
})
// A new search or filter starts from its first page: the old page may hold no matching rows.
watch([search, values], () => {
  page.value = 1
})
function reset() {
  search.value = ''
  values.value = {}
}
// Pagination shows only while the table has rows to page (list-filters).
const hasRows = (state: string) => state !== 'loading' && !(state === 'error' && !retried.value)
function changeState() {
  reset()
  retried.value = false
}
const statusVariant: Record<Customer['status'], 'success' | 'info' | 'neutral'> = {
  active: 'success',
  trial: 'info',
  churned: 'neutral',
}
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

    <DemoStates v-slot="{ state }" @change="changeState">
      <ListFilters :loading="state === 'loading'">
        <template #header>
          <h1 class="text-2xl font-semibold">Customers</h1>
        </template>
        <template #filters>
          <FilterBar
            ref="bar"
            v-model:search="search"
            v-model:values="values"
            :filters="state === 'long' ? longFilters : filters"
            :search-label="
              state === 'long'
                ? 'Search customers by name, email address or company'
                : 'Search customers'
            "
          />
        </template>
        <template #data>
          <div v-if="state === 'loading'" class="flex flex-col gap-gap-sm">
            <div v-for="row in 7" :key="row" class="grid grid-cols-3 gap-gap-md">
              <Skeleton
                v-for="column in 3"
                :key="column"
                :class="row === 1 ? 'h-control-sm' : 'h-control-md'"
              />
            </div>
          </div>
          <div
            v-else-if="state === 'error' && !retried"
            class="flex flex-col items-start gap-gap-md"
          >
            <Alert variant="danger">
              <AlertTitle>Customers couldn't load</AlertTitle>
              <AlertDescription>Check your connection, then try again.</AlertDescription>
            </Alert>
            <Button variant="outline" @click="retry">Retry</Button>
          </div>
          <EmptyState
            v-else-if="matching.length === 0"
            title="No customers match"
            description="Try another name or filter, or clear them."
          >
            <template #actions>
              <Button variant="outline" @click="reset">Clear search and filters</Button>
            </template>
          </EmptyState>
          <Table v-else>
            <TableCaption>Customers in this workspace</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow
                v-for="customer in matching.slice((page - 1) * pageSize, page * pageSize)"
                :key="customer.id"
              >
                <TableHead scope="row">{{ customer.name }}</TableHead>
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
        <template v-if="hasRows(state) && matching.length > pageSize" #pagination>
          <Pagination v-model:page="page" :total="matching.length" :page-size="pageSize" />
        </template>
      </ListFilters>
    </DemoStates>
  </AppShell>
</template>
