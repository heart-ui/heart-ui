<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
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
import type { DemoState } from '../_fixtures/demo-state'
import { PageHeader } from '../page-header'
import { AppShell } from '../../layouts/app-shell'
import { Dashboard } from '../../layouts/dashboard'
import { ChartCard } from '.'

// Fixed locale, so the screenshots never change between machines. Whole euros fit a 375 px card.
const euros = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})
const revenue = [
  ['January', 3812000],
  ['February', 3590500],
  ['March', 4104200],
  ['April', 3987600],
  ['May', 4402100],
  ['June', 4821000],
  ['July', 4655300],
  ['August', 4210800],
  ['September', 4968400],
  ['October', 5120700],
  ['November', 5384900],
  ['December', 5902300],
] as const

// Until the chart component exists, a table of the values stands in for the chart.
const months = (state: DemoState) =>
  state === 'empty' ? [] : state === 'long' ? revenue : revenue.slice(6)
const titles: Partial<Record<DemoState, { title: string; description: string }>> = {
  long: {
    title: 'Revenue from every workspace across all regions and currencies this financial year',
    description:
      'Monthly totals in euros, converted at each month’s closing rate and excluding refunds',
  },
}

const retried = ref(0)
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
          <SidebarItem href="#overview" active>
            <template #leading><Icon name="info" class="size-4 shrink-0" /></template>
            Overview
          </SidebarItem>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>Ada Lovelace</SidebarFooter>
    </template>
    <template #topbar>
      <span class="truncate font-medium">Overview</span>
    </template>

    <DemoStates v-slot="{ state }" @change="retried = 0">
      <Dashboard>
        <template #header>
          <PageHeader
            title="Overview"
            :actions="[{ id: 'quote', label: 'New quote', variant: 'primary' }]"
          />
        </template>
        <template #main>
          <ChartCard
            :title="titles[state as DemoState]?.title ?? 'Revenue'"
            :description="titles[state as DemoState]?.description ?? 'Last 6 months, in euros'"
            :loading="state === 'loading'"
            :error="state === 'error'"
            :empty="!months(state as DemoState).length"
            @retry="retried++"
          >
            <template #actions>
              <!-- Nothing to export until the data is there. -->
              <Button variant="outline" :disabled="state !== 'default' && state !== 'long'">
                Export
              </Button>
            </template>
            <Table v-if="months(state as DemoState).length">
              <TableCaption>Revenue by month</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead class="text-end">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="[month, cents] in months(state as DemoState)" :key="month">
                  <TableHead scope="row">{{ month }}</TableHead>
                  <TableCell class="text-end tabular-nums">{{
                    euros.format(cents / 100)
                  }}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <template #emptyActions>
              <Button variant="outline">New quote</Button>
            </template>
          </ChartCard>
          <!-- The state switch owns the state, so retry only says it was chosen, counted so each
               choice changes the status. -->
          <p role="status" class="text-sm">
            {{ retried ? `You chose try again (${retried}).` : '' }}
          </p>
        </template>
      </Dashboard>
    </DemoStates>
  </AppShell>
</template>
