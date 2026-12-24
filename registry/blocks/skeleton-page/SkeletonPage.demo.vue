<script setup lang="ts">
import { ref } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTrigger,
} from '@/components/ui/sidebar'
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
import { FirstRunState } from '../first-run-state'
import { PageHeader } from '../page-header'
import { AppShell } from '../../layouts/app-shell'
import { ListFilters } from '../../layouts/list-filters'
import { SkeletonPage } from '.'

const nav = [
  { label: 'Orders', icon: 'receipt', active: false },
  { label: 'Customers', icon: 'people', active: true },
  { label: 'Settings', icon: 'settings', active: false },
] as const
const variants = ['list', 'detail', 'dashboard', 'form'] as const
const variant = ref<(typeof variants)[number]>('list')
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

    <DemoStates v-slot="{ state }">
      <div v-if="state === 'loading'" class="flex flex-col gap-gap-lg">
        <SkeletonPage :variant="variant" loading-label="Loading customers" />
        <!-- Below the shapes, so they sit where the loaded page does. -->
        <div role="group" aria-label="Page shape" class="flex flex-wrap gap-gap-sm">
          <Button
            v-for="name in variants"
            :key="name"
            :variant="name === variant ? 'outline' : 'ghost'"
            :aria-pressed="name === variant"
            @click="variant = name"
          >
            {{ name }}
          </Button>
        </div>
      </div>
      <ListFilters v-else>
        <template #header>
          <PageHeader title="Customers" description="Everyone with an account in this workspace." />
        </template>
        <template v-if="state === 'default'" #filters>
          <Input
            type="search"
            aria-label="Search customers"
            placeholder="Search by name"
            class="w-full md:max-w-sm"
          />
        </template>
        <template #data>
          <div v-if="state === 'error'" class="flex flex-col items-start gap-gap-md">
            <Alert variant="danger">
              <AlertTitle>Customers couldn't load</AlertTitle>
              <AlertDescription>Check your connection, then try again.</AlertDescription>
            </Alert>
            <Button variant="outline">Retry</Button>
          </div>
          <FirstRunState
            v-else-if="state === 'empty'"
            title="No customers yet"
            description="Customers you add or import show up here, with their plan and status."
          >
            <template #actions>
              <Button variant="primary">Add customer</Button>
            </template>
          </FirstRunState>
          <Table v-else>
            <TableCaption>Customers in this workspace</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="customer in customers.slice(0, 6)" :key="customer.id">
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
