<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import DemoStates from '../_fixtures/DemoStates.vue'
import { customers, type Customer } from '../_fixtures'
import { DetailPage } from '../../layouts/detail-page'
import { PageHeader, type PageHeaderAction } from '.'

// The demo is a screen: the header region of a detail page (heart-ui audit checks screens).
const customer = customers[0]!
const longCustomer: Customer = {
  ...customers[7]!,
  name: 'Margaret Heafield Hamilton, Director of Software Engineering, Apollo Guidance Computer',
}

const actions: PageHeaderAction[] = [
  { id: 'edit', label: 'Edit', variant: 'outline' },
  { id: 'share', label: 'Share', variant: 'outline' },
  { id: 'order', label: 'New order', variant: 'primary' },
]
const longActions: PageHeaderAction[] = [
  { id: 'edit', label: 'Edit details', variant: 'outline' },
  { id: 'share', label: 'Share with a teammate', variant: 'outline' },
  { id: 'export', label: 'Export orders as CSV', variant: 'outline' },
  { id: 'archive', label: 'Archive customer', variant: 'ghost', disabled: true },
  { id: 'order', label: 'Create a new order', variant: 'primary' },
]

// What was chosen, and in which demo state; switching states clears it.
const chosen = ref({ state: '', label: '' })
const choose = (state: string, list: PageHeaderAction[], id: string) => {
  chosen.value = { state, label: list.find((action) => action.id === id)?.label ?? '' }
}
const statusVariant = { active: 'success', trial: 'info', churned: 'neutral' } as const
const initials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
</script>

<template>
  <DetailPage class="p-page-px">
    <template #header>
      <DemoStates v-slot="{ state }" @change="chosen = { state: '', label: '' }">
        <PageHeader
          :title="state === 'long' ? longCustomer.name : customer.name"
          :description="
            state === 'long'
              ? `${longCustomer.email} · ${longCustomer.company}, on the ${longCustomer.plan} plan since the first order was placed and paid`
              : `${customer.email} · ${customer.company}`
          "
          :actions="state === 'long' ? longActions : actions"
          @select="choose(state, state === 'long' ? longActions : actions, $event)"
        >
          <template #header>
            <Breadcrumb class="min-w-0">
              <BreadcrumbItem>
                <BreadcrumbLink href="#customers">Customers</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem class="min-w-0">
                <BreadcrumbPage class="truncate">{{
                  state === 'long' ? longCustomer.name : customer.name
                }}</BreadcrumbPage>
              </BreadcrumbItem>
            </Breadcrumb>
          </template>
          <template #leading>
            <Avatar size="lg">
              <AvatarFallback>{{
                initials(state === 'long' ? longCustomer.name : customer.name)
              }}</AvatarFallback>
            </Avatar>
          </template>
          <template #footer>
            <div class="flex flex-wrap items-center gap-gap-sm">
              <Badge
                :variant="statusVariant[(state === 'long' ? longCustomer : customer).status]"
                class="capitalize"
              >
                {{ (state === 'long' ? longCustomer : customer).status }}
              </Badge>
              <p role="status" class="text-sm text-muted-foreground">
                {{ chosen.state === state && chosen.label ? `You chose “${chosen.label}”.` : '' }}
              </p>
            </div>
          </template>
        </PageHeader>
      </DemoStates>
    </template>
  </DetailPage>
</template>
