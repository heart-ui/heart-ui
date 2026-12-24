<script setup lang="ts">
import { computed, inject, nextTick, ref } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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
import { toast, Toaster } from '@/components/ui/toast'
import { Icon } from '@/lib/icon'
import DemoStates from '../_fixtures/DemoStates.vue'
import { customers, type Customer } from '../_fixtures'
import { demoStateKey, type DemoState, type ProvidedDemoState } from '../_fixtures/demo-state'
import { AppShell } from '../../layouts/app-shell'
import { ListFilters } from '../../layouts/list-filters'
import { TableToolbar, type TableToolbarKey } from '.'

// The demo is a screen: the toolbar at the top of list-filters' data region, above the table whose
// rows it acts on.
const nav = [
  { label: 'Orders', icon: 'receipt', active: false },
  { label: 'Customers', icon: 'people', active: true },
] as const

const pageSize = 10
const page = ref(1)
const rows = computed(() => customers.slice((page.value - 1) * pageSize, page.value * pageSize))
const selected = ref<TableToolbarKey[]>([])

// The toolbar has no empty, loading or error state of its own; the table does, so the demo offers
// them through meta.demoStates. Default starts with two rows selected and long with the whole page,
// so the bulk actions show.
const retried = ref(false)
function changeState(state: DemoState) {
  page.value = 1
  retried.value = false
  const ids = rows.value.map((customer) => customer.id)
  selected.value = state === 'default' ? ids.slice(0, 2) : state === 'long' ? ids : []
}
// DemoStates emits change only on a switch, so the first state's selection is set here.
const provided = inject<ProvidedDemoState>(demoStateKey, { state: undefined, states: ['default'] })
changeState(provided.states.find((name) => name === provided.state) ?? 'default')
const hasRows = (state: string) =>
  state === 'default' || state === 'long' || (state === 'error' && retried.value)

const pageIds = computed(() => rows.value.map((customer) => customer.id))
const pageChecked = computed(() => {
  const count = pageIds.value.filter((id) => selected.value.includes(id)).length
  return count === 0 ? false : count === pageIds.value.length ? true : 'indeterminate'
})
// Selection covers one page: turning the page clears it.
function togglePage() {
  selected.value = pageChecked.value === true ? [] : [...pageIds.value]
}
function turnPage(next: number) {
  page.value = next
  selected.value = []
}
function toggleRow(id: string, on: boolean | 'indeterminate') {
  selected.value =
    on === true ? [...selected.value, id] : selected.value.filter((key) => key !== id)
}

function exportRows(keys: TableToolbarKey[]) {
  toast({ title: `${keys.length} customers exported`, variant: 'success' })
  selected.value = []
}

// Retry goes away once chosen; focus that was on it moves to the header checkbox of the rows it
// loaded.
const table = ref<HTMLElement>()
function retry(event: MouseEvent) {
  const hadFocus = event.currentTarget === document.activeElement
  retried.value = true
  if (!hadFocus) return
  void nextTick(() => table.value?.querySelector<HTMLElement>('thead button')?.focus())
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
        <template #data>
          <div v-if="state === 'loading'" class="flex flex-col gap-gap-md">
            <!-- The toolbar's row, then the table's, where they will be. -->
            <Skeleton class="h-control-md w-1/3" />
            <div class="flex flex-col gap-gap-sm">
              <div v-for="row in 7" :key="row" class="grid grid-cols-4 gap-gap-md">
                <Skeleton
                  v-for="column in 4"
                  :key="column"
                  :class="row === 1 ? 'h-control-sm' : 'h-control-md'"
                />
              </div>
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
            v-else-if="state === 'empty'"
            title="No customers yet"
            description="Customers show here once they sign up or you import them."
          >
            <template #actions>
              <Button>Import customers</Button>
            </template>
          </EmptyState>
          <div v-else ref="table" class="flex min-w-0 flex-col gap-gap-md">
            <TableToolbar
              v-model:selected="selected"
              :selected-label="
                state === 'long' ? '{count} customer accounts selected on this page' : undefined
              "
            >
              <span class="text-muted-foreground">{{ customers.length }} customers</span>
              <template #actions="{ selected: keys }">
                <Button variant="outline" class="max-w-full *:min-w-0" @click="exportRows(keys)">
                  <span class="min-w-0 wrap-break-word whitespace-normal">{{
                    state === 'long' ? 'Export the selected customers as a spreadsheet' : 'Export'
                  }}</span>
                </Button>
              </template>
            </TableToolbar>
            <Table>
              <TableCaption>Customers in this workspace</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-0">
                    <Checkbox
                      :model-value="pageChecked"
                      aria-label="Select all customers on this page"
                      @update:model-value="togglePage"
                    />
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="customer in rows" :key="customer.id">
                  <TableCell>
                    <Checkbox
                      :model-value="selected.includes(customer.id)"
                      :aria-label="`Select ${customer.name}`"
                      @update:model-value="toggleRow(customer.id, $event)"
                    />
                  </TableCell>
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
          </div>
        </template>
        <template v-if="hasRows(state) && customers.length > pageSize" #pagination>
          <Pagination
            :page="page"
            :total="customers.length"
            :page-size="pageSize"
            @update:page="turnPage"
          />
        </template>
      </ListFilters>
    </DemoStates>
    <Toaster />
  </AppShell>
</template>
