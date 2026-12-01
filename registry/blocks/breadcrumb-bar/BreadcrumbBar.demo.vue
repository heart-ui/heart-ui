<script setup lang="ts">
import { PageHeader } from '../page-header'
import DemoStates from '../_fixtures/DemoStates.vue'
import { customers } from '../_fixtures'
import { DetailPage } from '../../layouts/detail-page'
import { BreadcrumbBar, type BreadcrumbBarItem } from '.'

// The demo is a screen: the trail in a page header, in the header region of a detail page.
const customer = customers[0]!

const items: BreadcrumbBarItem[] = [
  { label: 'Customers', href: '#customers' },
  { label: customer.company, href: '#company' },
  { label: customer.name },
]
const longItems: BreadcrumbBarItem[] = [
  { label: 'Workspace', href: '#workspace' },
  { label: 'Customers and accounts', href: '#customers' },
  { label: `${customer.company} International Holdings`, href: '#company' },
  { label: 'Orders placed this financial year', href: '#orders' },
  { label: 'Order 1042, shipped to Lisbon', href: '#order' },
  { label: 'Invoice 2026-1042 with a corrected billing address' },
]
</script>

<template>
  <DetailPage class="p-page-px">
    <template #header>
      <DemoStates v-slot="{ state }">
        <PageHeader
          :title="(state === 'long' ? longItems : items).at(-1)!.label"
          :description="customer.email"
        >
          <template #header>
            <BreadcrumbBar :items="state === 'long' ? longItems : items" />
          </template>
        </PageHeader>
      </DemoStates>
    </template>
  </DetailPage>
</template>
