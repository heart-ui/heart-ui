<script setup lang="ts">
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { activity, customers, orders, stats, type Order, type Stat } from '../../blocks/_fixtures'
import { AppShell } from '../app-shell'
import { Dashboard } from '.'

const nav = [
  { label: 'Overview', icon: 'info', active: true },
  { label: 'Customers', icon: 'search', active: false },
  { label: 'New quote', icon: 'add', active: false },
] as const

// Fixed locale and time zone, so the screenshots never change between machines.
const number = new Intl.NumberFormat('en-US')
const currencies = {
  EUR: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }),
  USD: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }),
}
const money = (cents: number, currency: Order['currency']) =>
  currencies[currency].format(cents / 100)
// A stat shows whole euros: cents would overflow a half-width card at 375 px.
const whole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})
const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const value = (stat: Stat) =>
  stat.unit === 'cents'
    ? whole.format(stat.value / 100)
    : stat.unit === 'percent'
      ? `${stat.value}%`
      : number.format(stat.value)
const change = (stat: Stat) => `${stat.change > 0 ? '+' : ''}${stat.change}%`
// Churn going down is good news.
const good = (stat: Stat) => (stat.id === 'churn' ? stat.change < 0 : stat.change > 0)
const nameOf = (id: string) => customers.find((customer) => customer.id === id)?.name ?? id
const orderVariant: Record<Order['status'], 'success' | 'warning' | 'neutral'> = {
  paid: 'success',
  pending: 'warning',
  refunded: 'neutral',
}
const recentOrders = (state: string) => (state === 'long' ? orders : orders.slice(0, 6))
const recentActivity = (state: string) => (state === 'long' ? activity : activity.slice(0, 6))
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
      <span class="truncate font-medium">Overview</span>
    </template>

    <DemoStates v-slot="{ state }">
      <Dashboard>
        <template #header>
          <div class="flex flex-wrap items-center justify-between gap-gap-md">
            <h1 class="text-2xl font-semibold">Overview</h1>
            <Button variant="primary">New quote</Button>
          </div>
        </template>

        <template #stats>
          <div
            class="grid grid-cols-2 gap-gap-md lg:grid-cols-4"
            :aria-busy="state === 'loading' ? 'true' : undefined"
          >
            <template v-if="state === 'loading'">
              <!-- Shaped like a stat card: label, value and change. -->
              <Card v-for="card in 4" :key="card">
                <CardHeader>
                  <Skeleton class="h-control-sm w-1/2" />
                  <Skeleton class="h-control-md w-2/3" />
                </CardHeader>
                <CardContent>
                  <Skeleton class="h-control-sm w-1/3" />
                </CardContent>
              </Card>
            </template>
            <Card v-for="stat in stats" v-else :key="stat.id">
              <CardHeader>
                <CardDescription>{{ stat.label }}</CardDescription>
                <CardTitle as="p" class="text-2xl">
                  {{ value(state === 'empty' ? { ...stat, value: 0 } : stat) }}
                </CardTitle>
              </CardHeader>
              <CardContent v-if="state !== 'empty'">
                <Badge :variant="good(stat) ? 'success' : 'danger'">{{ change(stat) }}</Badge>
              </CardContent>
            </Card>
          </div>
        </template>

        <template #main>
          <Card>
            <CardHeader>
              <CardTitle as="h2">Recent orders</CardTitle>
            </CardHeader>
            <CardContent :aria-busy="state === 'loading' ? 'true' : undefined">
              <!-- Shaped like the table: a header row, then rows of its four columns. -->
              <div v-if="state === 'loading'" class="flex flex-col gap-gap-sm">
                <div v-for="row in 7" :key="row" class="grid grid-cols-4 gap-gap-md">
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
                description="Orders your customers place show up here."
              >
                <template #actions>
                  <Button variant="outline">Create a quote</Button>
                </template>
              </EmptyState>
              <Table v-else>
                <TableCaption>Most recent first</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Placed</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead class="text-end">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow v-for="order in recentOrders(state)" :key="order.id">
                    <TableHead scope="row">{{ nameOf(order.customerId) }}</TableHead>
                    <TableCell>{{ day.format(new Date(order.placedAt)) }}</TableCell>
                    <TableCell>
                      <Badge :variant="orderVariant[order.status]" class="capitalize">
                        {{ order.status }}
                      </Badge>
                    </TableCell>
                    <TableCell class="text-end tabular-nums">
                      {{ money(order.totalCents, order.currency) }}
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
              <!-- Shaped like an entry: a name line, then a longer summary line. -->
              <div v-if="state === 'loading'" class="flex flex-col gap-gap-md">
                <div v-for="row in 6" :key="row" class="flex flex-col gap-gap-sm">
                  <Skeleton class="h-control-sm w-1/3" />
                  <Skeleton class="h-control-sm w-full" />
                </div>
              </div>
              <EmptyState
                v-else-if="state === 'empty'"
                title="No activity yet"
                description="Sign-ups, upgrades and comments show up here."
              >
                <template #actions>
                  <Button variant="outline">Invite a customer</Button>
                </template>
              </EmptyState>
              <ul v-else class="flex flex-col gap-gap-md">
                <li v-for="event in recentActivity(state)" :key="event.id" class="text-sm">
                  <p class="font-medium">{{ nameOf(event.customerId) }}</p>
                  <p class="text-muted-foreground">
                    {{ event.summary }} · {{ day.format(new Date(event.at)) }}
                  </p>
                </li>
              </ul>
            </CardContent>
          </Card>
        </template>
      </Dashboard>
    </DemoStates>
  </AppShell>
</template>
