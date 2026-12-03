<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { customers } from '../_fixtures'
import { PageHeader } from '../page-header'
import { AppShell } from '../../layouts/app-shell'
import { DetailPage } from '../../layouts/detail-page'
import { ActivityFeed, type ActivityFeedEvent } from '.'

const customer = customers[1]!

// Fixed locale and time zone, so the screenshots never change between machines.
const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
// What the sales team did on this customer's record, newest first.
const happened: [summary: string, actor: string, at: string, description?: string][] = [
  ['Marked invoice INV-0042 as paid', 'Ada Lovelace', '2026-11-17T15:20:00Z'],
  ['Upgraded the plan to Team', 'Edsger Dijkstra', '2026-11-16T10:05:00Z'],
  ['Added a note', 'Radia Perlman', '2026-11-15T09:40:00Z', 'Wants annual billing from January.'],
  ['Sent quote Q-1187 for 25 seats', 'Ada Lovelace', '2026-11-14T13:12:00Z'],
  ['Logged a call', 'Edsger Dijkstra', '2026-11-11T16:30:00Z', 'Asked about single sign-on.'],
  ['Changed the billing email', 'Radia Perlman', '2026-11-06T11:00:00Z'],
  ['Exported the order history as CSV', 'Ada Lovelace', '2026-11-04T08:55:00Z'],
  ['Issued a refund on order ORD-0917', 'Barbara Liskov', '2026-10-31T14:10:00Z'],
  ['Invited two teammates to the workspace', 'Edsger Dijkstra', '2026-10-27T10:25:00Z'],
  ['Opened support ticket T-3320', 'Barbara Liskov', '2026-10-21T09:15:00Z'],
  ['Moved the account to the Europe region', 'Radia Perlman', '2026-10-14T12:45:00Z'],
  ['Created the customer record', 'Ada Lovelace', '2026-10-02T09:00:00Z'],
]
const history: ActivityFeedEvent[] = happened.map(([summary, actor, at, description], index) => ({
  id: `evt_${index + 1}`,
  summary,
  actor,
  description,
  time: day.format(new Date(at)),
  datetime: at,
}))
const longEvent: ActivityFeedEvent = {
  id: 'evt_long',
  summary:
    'Paid invoice INV-000000042-SECOND-REMINDER-FOR-THE-NORTHERN-DISTRICTS-COOPERATIVE by bank transfer',
  actor: 'Mary Kenneth Keller of the Basic Learning and Educational Computing Cooperative',
  description:
    'Paid in full from the cooperative’s second account, with a note asking us to send every future invoice to the finance office',
  time: 'Nov 18',
  datetime: '2026-11-18T08:30:00Z',
}
const events = (state: DemoState) =>
  state === 'empty' ? [] : state === 'long' ? [longEvent, ...history] : history.slice(0, 5)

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
          <SidebarItem href="#customers" active>
            <template #leading><Icon name="search" class="size-4 shrink-0" /></template>
            Customers
          </SidebarItem>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>Ada Lovelace</SidebarFooter>
    </template>
    <template #topbar>
      <span class="truncate font-medium">Customers</span>
    </template>

    <DemoStates v-slot="{ state }" @change="retried = 0">
      <DetailPage>
        <template #header>
          <PageHeader
            :title="customer.name"
            :actions="[{ id: 'order', label: 'New order', variant: 'primary' }]"
          />
        </template>
        <template #main>
          <Card>
            <CardHeader>
              <CardTitle as="h2">Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl class="grid grid-cols-1 gap-gap-md text-sm sm:grid-cols-2">
                <div class="min-w-0">
                  <dt class="text-muted-foreground">Email</dt>
                  <dd class="font-medium wrap-break-word">{{ customer.email }}</dd>
                </div>
                <div class="min-w-0">
                  <dt class="text-muted-foreground">Company</dt>
                  <dd class="font-medium wrap-break-word">{{ customer.company }}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </template>
        <template #aside>
          <ActivityFeed
            :events="events(state as DemoState)"
            :loading="state === 'loading'"
            :error="state === 'error'"
            @retry="retried++"
          >
            <template #emptyActions>
              <Button variant="outline">Invite to the workspace</Button>
            </template>
          </ActivityFeed>
          <!-- The state switch owns the state, so retry only says it was chosen, counted so each
               choice changes the status. -->
          <p role="status" class="text-sm">
            {{ retried ? `You chose try again (${retried}).` : '' }}
          </p>
        </template>
      </DetailPage>
    </DemoStates>
  </AppShell>
</template>
