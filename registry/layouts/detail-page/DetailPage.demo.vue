<script setup lang="ts">
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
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
import DemoStates from '../../blocks/_fixtures/DemoStates.vue'
import { activity, customers, orders, type Customer, type Order } from '../../blocks/_fixtures'
import { AppShell } from '../app-shell'
import { DetailPage } from '.'

const nav = [
  { label: 'Overview', icon: 'info', active: false },
  { label: 'Customers', icon: 'search', active: true },
  { label: 'New quote', icon: 'add', active: false },
] as const

const records: Record<'default' | 'empty' | 'long', Customer> = {
  default: customers[1]!,
  // A customer who just signed up: no orders or activity yet is their normal view.
  empty: { ...customers[1]!, plan: 'free', status: 'trial' },
  long: {
    ...customers[1]!,
    name: 'Mary Kenneth Keller of the Basic Learning and Educational Computing Cooperative',
    email: 'accounts-payable.finance-office@basic-learning-cooperative.example',
    company: 'Basic Learning and Educational Computing Cooperative of the Northern Districts',
  },
}
const record = (state: string) =>
  state === 'long' ? records.long : state === 'empty' ? records.empty : records.default

// The fixtures spread orders and activity over every customer; the demo reads them as this one's.
const theirOrders = (state: string) =>
  state === 'empty' ? [] : state === 'long' ? orders : orders.slice(0, 5)
// A team customer signs up and upgrades once: keep only the newest upgrade and no sign-up.
const firstUpgrade = activity.find((event) => event.kind === 'upgraded')
const theirActivity = (state: string) => {
  const events = activity.filter(
    (event) => event.kind !== 'signed-up' && (event.kind !== 'upgraded' || event === firstUpgrade),
  )
  return state === 'long' ? events : events.slice(0, 5)
}

// Fixed locale and time zone, so the screenshots never change between machines. One customer
// is billed in one currency, whatever the shared fixture says.
const euros = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' })
const money = (cents: number) => euros.format(cents / 100)
const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const orderVariant: Record<Order['status'], 'success' | 'warning' | 'neutral'> = {
  paid: 'success',
  pending: 'warning',
  refunded: 'neutral',
}
const statusVariant: Record<Customer['status'], 'success' | 'warning' | 'neutral'> = {
  active: 'success',
  trial: 'warning',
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
            :href="`#${entry.label.toLowerCase().replaceAll(' ', '-')}`"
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

    <DemoStates v-slot="{ state }">
      <DetailPage>
        <template #header>
          <div class="flex flex-col gap-gap-sm">
            <Breadcrumb class="min-w-0">
              <BreadcrumbItem>
                <BreadcrumbLink href="#customers">Customers</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem class="min-w-0">
                <BreadcrumbPage class="truncate">{{ record(state).name }}</BreadcrumbPage>
              </BreadcrumbItem>
            </Breadcrumb>
            <div class="flex flex-wrap items-center justify-between gap-gap-md">
              <div class="flex min-w-0 flex-wrap items-center gap-gap-sm">
                <h1 class="min-w-0 text-2xl font-semibold wrap-break-word">
                  {{ record(state).name }}
                </h1>
                <Badge :variant="statusVariant[record(state).status]" class="capitalize">
                  {{ record(state).status }}
                </Badge>
              </div>
              <div class="flex flex-wrap gap-gap-sm">
                <Button variant="outline">Edit</Button>
                <Button variant="primary">New order</Button>
              </div>
            </div>
          </div>
        </template>

        <template #summary>
          <Card>
            <CardHeader>
              <CardTitle as="h2">Details</CardTitle>
            </CardHeader>
            <CardContent :aria-busy="state === 'loading' ? 'true' : undefined">
              <!-- Shaped like the list: a label line over a value line, in the same columns. -->
              <div
                v-if="state === 'loading'"
                class="grid grid-cols-1 gap-gap-md sm:grid-cols-2 lg:grid-cols-4"
              >
                <div v-for="field in 4" :key="field" class="flex flex-col">
                  <div class="flex h-lh items-center text-sm"><Skeleton class="h-1/2 w-1/3" /></div>
                  <div class="flex h-lh items-center text-sm"><Skeleton class="h-1/2 w-2/3" /></div>
                </div>
              </div>
              <dl v-else class="grid grid-cols-1 gap-gap-md text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div class="min-w-0">
                  <dt class="text-muted-foreground">Email</dt>
                  <dd class="font-medium wrap-break-word">{{ record(state).email }}</dd>
                </div>
                <div class="min-w-0">
                  <dt class="text-muted-foreground">Company</dt>
                  <dd class="font-medium wrap-break-word">{{ record(state).company }}</dd>
                </div>
                <div class="min-w-0">
                  <dt class="text-muted-foreground">Plan</dt>
                  <dd class="font-medium capitalize">{{ record(state).plan }}</dd>
                </div>
                <div class="min-w-0">
                  <dt class="text-muted-foreground">Orders</dt>
                  <!-- No count while the orders failed to load: it would contradict the alert below. -->
                  <dd v-if="state === 'error'" class="text-muted-foreground">Couldn't load</dd>
                  <dd v-else class="font-medium tabular-nums">{{ theirOrders(state).length }}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </template>

        <template #main>
          <Card>
            <CardHeader>
              <CardTitle as="h2">Orders</CardTitle>
            </CardHeader>
            <CardContent :aria-busy="state === 'loading' ? 'true' : undefined">
              <!-- Shaped like the table: a header row, then rows of its four columns. -->
              <div v-if="state === 'loading'" class="flex flex-col gap-gap-sm">
                <div v-for="row in 6" :key="row" class="grid grid-cols-4 gap-gap-md">
                  <Skeleton
                    v-for="column in 4"
                    :key="column"
                    :class="row === 1 ? 'h-control-sm' : 'h-control-md'"
                  />
                </div>
              </div>
              <div v-else-if="state === 'error'" class="flex flex-col items-start gap-gap-md">
                <Alert variant="danger">
                  <AlertTitle>Orders couldn't load</AlertTitle>
                  <AlertDescription>Check your connection, then try again.</AlertDescription>
                </Alert>
                <Button variant="outline">Retry</Button>
              </div>
              <EmptyState
                v-else-if="state === 'empty'"
                title="No orders yet"
                description="Orders this customer places show up here."
              >
                <template #actions>
                  <Button variant="outline">Send a quote</Button>
                </template>
              </EmptyState>
              <Table v-else>
                <TableCaption>Most recent first</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Placed</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead class="text-end">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow v-for="order in theirOrders(state)" :key="order.id">
                    <TableHead scope="row" class="font-mono">{{ order.id }}</TableHead>
                    <TableCell class="whitespace-nowrap">{{
                      day.format(new Date(order.placedAt))
                    }}</TableCell>
                    <TableCell>
                      <Badge :variant="orderVariant[order.status]" class="capitalize">
                        {{ order.status }}
                      </Badge>
                    </TableCell>
                    <TableCell class="text-end tabular-nums">
                      {{ money(order.totalCents) }}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </template>

        <template #aside>
          <Card>
            <CardHeader>
              <CardTitle as="h2">Activity</CardTitle>
            </CardHeader>
            <CardContent :aria-busy="state === 'loading' ? 'true' : undefined">
              <!-- Shaped like an entry: a summary line, then a shorter date line. -->
              <div v-if="state === 'loading'" class="flex flex-col gap-gap-md">
                <div v-for="row in 5" :key="row" class="flex flex-col">
                  <div class="flex h-lh items-center text-sm">
                    <Skeleton class="h-1/2 w-full" />
                  </div>
                  <div class="flex h-lh items-center text-sm"><Skeleton class="h-1/2 w-1/4" /></div>
                </div>
              </div>
              <EmptyState
                v-else-if="state === 'empty'"
                title="No activity yet"
                description="Sign-ins, upgrades and comments show up here."
              >
                <template #actions>
                  <Button variant="outline">Invite to the workspace</Button>
                </template>
              </EmptyState>
              <ul v-else class="flex flex-col gap-gap-md">
                <li v-for="event in theirActivity(state)" :key="event.id" class="text-sm">
                  <p class="font-medium">{{ event.summary }}</p>
                  <p class="text-muted-foreground">{{ day.format(new Date(event.at)) }}</p>
                </li>
              </ul>
            </CardContent>
          </Card>
        </template>
      </DetailPage>
    </DemoStates>
  </AppShell>
</template>
