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
import { PageHeader } from '../page-header'
import { AppShell } from '../../layouts/app-shell'
import { DetailPage } from '../../layouts/detail-page'
import { ProfileSummary, type ProfileSummaryField, type ProfileSummaryPerson } from '.'

const contact: ProfileSummaryPerson = { name: 'Ada Lovelace', subtitle: 'Head of Finance' }
const contactFields: ProfileSummaryField[] = [
  { id: 'email', label: 'Email', value: 'ada@northwind.example' },
  { id: 'phone', label: 'Phone', value: '+44 20 7946 0958' },
  { id: 'location', label: 'Location', value: 'London, United Kingdom' },
  { id: 'time', label: 'Local time', value: '14:20 GMT' },
]
const longContact: ProfileSummaryPerson = {
  name: 'Ada Augusta King, Countess of Lovelace (she/her)',
  subtitle:
    'Head of Finance, Accounts Payable and Receivable, Basic Learning and Educational Computing Cooperative',
}
const longFields: ProfileSummaryField[] = [
  {
    id: 'email',
    label: 'Email for invoices and statements',
    value: 'accounts-payable.finance-office@basic-learning-and-educational-computing.example.org',
  },
  ...contactFields.slice(1),
]
const person = (state: DemoState) => (state === 'long' ? longContact : contact)
const fields = (state: DemoState) =>
  state === 'empty' ? [] : state === 'long' ? longFields : contactFields

const owner: ProfileSummaryPerson = { name: 'Edsger Dijkstra', subtitle: 'Account owner' }
const ownerFields: ProfileSummaryField[] = [
  { id: 'email', label: 'Email', value: 'edsger@acme.example' },
  { id: 'team', label: 'Team', value: 'Enterprise sales' },
]

// The state switch owns the state, so retry only says it was chosen, counted so each choice
// changes the status.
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
            <template #leading><Icon name="people" class="size-4 shrink-0" /></template>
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
            title="Northwind Traders"
            :actions="[{ id: 'order', label: 'New order', variant: 'primary' }]"
          />
        </template>
        <template #summary>
          <ProfileSummary
            :person="person(state as DemoState)"
            :fields="fields(state as DemoState)"
            :loading="state === 'loading'"
            :error="state === 'error'"
            @retry="retried++"
          >
            <template #actions>
              <Button variant="outline">{{
                state === 'empty' ? 'Add details' : 'Edit contact'
              }}</Button>
            </template>
            <template #value="{ field }">
              <a
                v-if="field.id === 'email'"
                :href="`mailto:${encodeURIComponent(field.value)}`"
                class="inline-flex min-h-control-md items-center rounded-sm text-link underline underline-offset-4 outline-hidden md:min-h-0 focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background"
                >{{ field.value }}</a
              >
              <template v-else>{{ field.value }}</template>
            </template>
          </ProfileSummary>
          <p role="status" class="sr-only">
            {{ retried ? `You chose try again (${retried}).` : '' }}
          </p>
        </template>
        <template #main>
          <Card>
            <CardHeader>
              <CardTitle as="h2">Orders</CardTitle>
            </CardHeader>
            <CardContent class="text-sm text-muted-foreground">
              Orders this customer places show up here.
            </CardContent>
          </Card>
        </template>
        <template #aside>
          <ProfileSummary :person="owner" :fields="ownerFields" />
        </template>
      </DetailPage>
    </DemoStates>
  </AppShell>
</template>
