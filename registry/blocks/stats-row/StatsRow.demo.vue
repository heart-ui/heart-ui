<script setup lang="ts">
import { ref } from 'vue'
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Icon } from '@/lib/icon'
import DemoStates from '../_fixtures/DemoStates.vue'
import type { DemoState } from '../_fixtures/demo-state'
import { stats, type Stat } from '../_fixtures'
import { PageHeader } from '../page-header'
import { AppShell } from '../../layouts/app-shell'
import { Dashboard } from '../../layouts/dashboard'
import { StatsRow, type StatsRowStat } from '.'

// Fixed locale, so the screenshots never change between machines. Whole euros: cents would
// overflow a half-width card at 375 px.
const number = new Intl.NumberFormat('en-US')
const euros = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})
const format = (stat: Stat, value = stat.value) =>
  stat.unit === 'cents'
    ? euros.format(value / 100)
    : stat.unit === 'percent'
      ? `${value}%`
      : number.format(value)
// Churn going down is good news.
const goodNews = (stat: Stat) => (stat.id === 'churn' ? stat.change < 0 : stat.change > 0)

const base: StatsRowStat[] = stats.map((stat) => ({
  id: stat.id,
  label: stat.label,
  value: format(stat),
  change: `${stat.change > 0 ? '+' : ''}${stat.change}%`,
  trend: goodNews(stat) ? 'positive' : 'negative',
  description: 'vs last month',
}))
// A new workspace: every measure at zero, nothing to compare with.
const empty: StatsRowStat[] = stats.map((stat) => ({
  id: stat.id,
  label: stat.label,
  value: format(stat, 0),
}))
const long: StatsRowStat[] = [
  ...base,
  {
    id: 'arpu',
    label: 'Average revenue per active customer across every workspace this quarter',
    value: '€37,546',
    change: '+1,204.5%',
    trend: 'positive',
    description: 'compared with the same quarter of the previous financial year',
  },
  { id: 'refunds', label: 'Refunds', value: '12', change: '0%', trend: 'neutral' },
  {
    id: 'tickets',
    label: 'Open support tickets',
    value: '87',
    change: '+22%',
    trend: 'negative',
    description: 'vs last week',
  },
  { id: 'nps', label: 'Net promoter score', value: '48' },
]
const shown: Record<DemoState, StatsRowStat[]> = {
  default: base,
  empty,
  loading: base,
  error: [],
  long,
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
        <template #stats>
          <StatsRow
            :stats="shown[state as DemoState]"
            :loading="state === 'loading'"
            :error="state === 'error'"
            @retry="retried++"
          />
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
