<script setup lang="ts">
import { ref } from 'vue'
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
import { Icon } from '@/lib/icon'
import DemoStates from '../../blocks/_fixtures/DemoStates.vue'
import { customers, type Customer } from '../../blocks/_fixtures'
import { AppShell } from '../app-shell'
import { ListDetail } from '.'

const nav = [
  { label: 'Orders', icon: 'receipt', active: false },
  { label: 'Customers', icon: 'people', active: true },
  { label: 'New quote', icon: 'add', active: false },
] as const
const selected = ref<Customer>(customers[0]!)
const open = ref(false)
const shown = (state: string) => (state === 'long' ? customers : customers.slice(0, 8))
const pick = (customer: Customer) => {
  selected.value = customer
  open.value = true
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
      <ListDetail v-model:open="open">
        <template #header>
          <div class="flex flex-wrap items-center justify-between gap-gap-md">
            <h1 class="text-2xl font-semibold">Customers</h1>
            <Button variant="primary">Add customer</Button>
          </div>
        </template>
        <template #list>
          <!-- Shaped like the list: one row per customer. -->
          <div v-if="state === 'loading'" class="flex flex-col gap-gap-sm">
            <Skeleton v-for="row in 8" :key="row" class="h-control-md w-full" />
          </div>
          <div v-else-if="state === 'error'" class="flex flex-col items-start gap-gap-md">
            <Alert variant="danger">
              <AlertTitle>Customers couldn't load</AlertTitle>
              <AlertDescription>Check your connection, then try again.</AlertDescription>
            </Alert>
            <Button variant="outline">Retry</Button>
          </div>
          <EmptyState
            v-else-if="state === 'empty'"
            title="No customers yet"
            description="Customers you add or import show up here."
          >
            <template #actions>
              <Button variant="outline">Import customers</Button>
            </template>
          </EmptyState>
          <ul v-else class="flex flex-col gap-gap-sm">
            <li v-for="customer in shown(state)" :key="customer.id">
              <Button
                variant="ghost"
                :aria-current="customer.id === selected.id ? 'true' : undefined"
                :class="['w-full justify-start', customer.id === selected.id && 'bg-muted']"
                @click="pick(customer)"
              >
                <span class="truncate">{{ customer.name }}</span>
              </Button>
            </li>
          </ul>
        </template>
        <template #detail>
          <Card v-if="state === 'default' || state === 'long'">
            <CardHeader>
              <CardTitle as="h2">{{ selected.name }}</CardTitle>
              <CardDescription>{{ selected.email }}</CardDescription>
            </CardHeader>
            <CardContent>
              <dl class="grid grid-cols-2 gap-gap-md">
                <div>
                  <dt class="text-sm text-muted-foreground">Company</dt>
                  <dd>{{ selected.company }}</dd>
                </div>
                <div>
                  <dt class="text-sm text-muted-foreground">Plan</dt>
                  <dd class="capitalize">{{ selected.plan }}</dd>
                </div>
                <div>
                  <dt class="text-sm text-muted-foreground">Status</dt>
                  <dd>
                    <Badge :variant="statusVariant[selected.status]" class="capitalize">
                      {{ selected.status }}
                    </Badge>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
          <p v-else class="text-sm text-muted-foreground">Pick a customer to see their details.</p>
        </template>
      </ListDetail>
    </DemoStates>
  </AppShell>
</template>
