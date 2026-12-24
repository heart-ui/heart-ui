<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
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
import { demoStateKey, type DemoState, type ProvidedDemoState } from '../_fixtures/demo-state'
import { activity, customers } from '../_fixtures'
import { AppShell } from '../../layouts/app-shell'
import { NotificationList, type NotificationListItem } from '.'

// The demo is a screen: the topbar's button opens the list in a popover, and the page shows it in
// a card, as an aside would. The state switch sits in the page, so the state is read here for the
// topbar too.
const provided = inject<ProvidedDemoState>(demoStateKey, { state: undefined, states: ['default'] })
const state = ref<DemoState>(provided.states.find((name) => name === provided.state) ?? 'default')

const times = ['5 min ago', '40 min ago', '2 h ago', 'Yesterday', '2 days ago']
const person = (id: string) => customers.find((customer) => customer.id === id)!
const base: NotificationListItem[] = activity.slice(0, 5).map((event, at) => ({
  id: event.id,
  title: `${person(event.customerId).name}: ${event.summary.toLowerCase()}`,
  time: times[at]!,
  datetime: event.at,
  href: `#${event.id}`,
  read: at >= 2,
}))
const longItems: NotificationListItem[] = [
  {
    id: 'evt_long',
    title: `${customers[27]!.name} of ${customers[27]!.company} International Holdings paid invoice INV-000000042-SECOND-REMINDER`,
    description:
      'A payment of €12,400.00 by bank transfer from accounts-payable.finance-office@basic-learning-cooperative.example',
    time: 'Just now',
    datetime: activity[0]!.at,
    href: '#evt_long',
  },
  ...base,
  ...activity.slice(5, 12).map((event, at) => ({
    id: event.id,
    title: `${person(event.customerId).name}: ${event.summary.toLowerCase()}`,
    time: `${at + 3} days ago`,
    datetime: event.at,
    read: true,
  })),
]

const read = ref(new Set<string>())
const retried = ref(0)
const open = ref(false)
function pick(next: DemoState) {
  state.value = next
  read.value = new Set()
  retried.value = 0
}
const notifications = computed(() =>
  (state.value === 'long' ? longItems : state.value === 'default' ? base : []).map((item) => ({
    ...item,
    read: item.read || read.value.has(item.id),
  })),
)
const unread = computed(() => notifications.value.filter((item) => !item.read).length)
// Following a notification marks it read; followed in this tab, it also closes the popover over
// the page.
function markRead(item: NotificationListItem, elsewhere: boolean) {
  read.value = new Set([...read.value, item.id])
  if (!elsewhere) open.value = false
}
const markAllRead = () => (read.value = new Set(notifications.value.map((item) => item.id)))
const list = computed(() => ({
  notifications: notifications.value,
  loading: state.value === 'loading',
  error: state.value === 'error',
}))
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
          <SidebarItem href="#orders" active>
            <template #leading><Icon name="receipt" class="size-4 shrink-0" /></template>
            Orders
          </SidebarItem>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>Ada Lovelace</SidebarFooter>
    </template>
    <template #topbar>
      <span class="min-w-0 flex-1 truncate font-medium">Orders</span>
      <Popover v-model:open="open">
        <PopoverTrigger as-child>
          <Button variant="ghost">Notifications ({{ unread }})</Button>
        </PopoverTrigger>
        <PopoverContent align="end">
          <NotificationList
            v-bind="list"
            @select="markRead"
            @mark-all-read="markAllRead"
            @retry="retried++"
          />
        </PopoverContent>
      </Popover>
    </template>
    <DemoStates @change="pick">
      <Card class="max-w-content-narrow">
        <CardContent>
          <NotificationList
            v-bind="list"
            @select="markRead"
            @mark-all-read="markAllRead"
            @retry="retried++"
          />
        </CardContent>
      </Card>
      <!-- The state switch owns the state, so retry only says it was chosen, counted so each
           choice changes the status. -->
      <p role="status" class="text-sm">
        {{ retried ? `You chose try again (${retried}).` : '' }}
      </p>
    </DemoStates>
  </AppShell>
</template>
