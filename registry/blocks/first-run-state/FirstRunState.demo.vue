<script setup lang="ts">
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
import { Icon } from '@/lib/icon'
import DemoStates from '../_fixtures/DemoStates.vue'
import { PageHeader } from '../page-header'
import { AppShell } from '../../layouts/app-shell'
import { ListFilters } from '../../layouts/list-filters'
import { FirstRunState } from '.'

const nav = [
  { label: 'Orders', icon: 'receipt', active: true },
  { label: 'Customers', icon: 'people', active: false },
  { label: 'Settings', icon: 'settings', active: false },
] as const

const text = {
  default: {
    title: 'No orders yet',
    description:
      'Orders your customers place show up here, with their status and total. Create one by hand, or connect your shop to bring them in.',
    help: 'How orders work',
  },
  long: {
    title: 'No purchase orders from the Basic Learning and Educational Computing Cooperative yet',
    description:
      'Purchase orders that members of the cooperative place through the shop show up here, with their status, total and the account they are billed to. Create one by hand, or connect the shop to bring in every order placed since the cooperative joined.',
    help: 'How purchase orders, invoices and receipts work for cooperatives and their members',
  },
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
      <span class="truncate font-medium">Orders</span>
    </template>

    <DemoStates v-slot="{ state }">
      <ListFilters :loading="state === 'loading'">
        <template #header>
          <PageHeader title="Orders" description="Every order your customers place." />
        </template>
        <template #data>
          <!-- Shaped like the orders table: a header row, then rows of its four columns. -->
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
          <FirstRunState
            v-else
            :title="text[state === 'long' ? 'long' : 'default'].title"
            :description="text[state === 'long' ? 'long' : 'default'].description"
          >
            <template #icon>
              <Icon name="add" />
            </template>
            <template #actions>
              <Button variant="primary">Create order</Button>
              <Button variant="outline">Connect shop</Button>
            </template>
            <template #help>
              <a
                href="#help-orders"
                class="rounded-sm text-link underline underline-offset-4 outline-hidden focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background"
              >
                {{ text[state === 'long' ? 'long' : 'default'].help }}
              </a>
            </template>
          </FirstRunState>
        </template>
      </ListFilters>
    </DemoStates>
  </AppShell>
</template>
