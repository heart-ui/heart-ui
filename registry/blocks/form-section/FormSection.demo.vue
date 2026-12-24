<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormField, FormLabel, FormMessage } from '@/components/ui/form'
import type { FormError, FormErrorName } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Icon } from '@/lib/icon'
import DemoStates from '../_fixtures/DemoStates.vue'
import type { DemoState } from '../_fixtures/demo-state'
import { PageHeader } from '../page-header'
import { AppShell } from '../../layouts/app-shell'
import { Settings } from '../../layouts/settings'
import { FormSection } from '.'

const nav = [
  { label: 'Overview', icon: 'home', active: false },
  { label: 'Customers', icon: 'people', active: false },
  { label: 'Settings', icon: 'settings', active: true },
] as const

const topics = ['General', 'Notifications', 'Billing', 'Members']

type Workspace = { name: string; email: string }
type Errors = FormError<FormErrorName<Workspace>>[]

const workspaces = {
  default: reactive<Workspace>({ name: 'Acme', email: 'billing@acme.example' }),
  long: reactive<Workspace>({
    name: 'Basic Learning and Educational Computing Cooperative of the Northern Districts',
    email: 'accounts-payable.finance-office@basic-learning-cooperative.example',
  }),
}
const workspace = (state: DemoState) => (state === 'long' ? workspaces.long : workspaces.default)

const sections = {
  workspace: {
    title: 'Workspace',
    description: 'Shown on invoices and in emails to customers.',
  },
  notifications: {
    title: 'Email notifications',
    description: 'Each change applies at once.',
  },
}
const longSections = {
  workspace: {
    title: 'Workspace name and billing contact shown on every invoice and customer email',
    description:
      'Customers see this name on invoices, receipts and reminders; the finance office receives every invoice at the billing email.',
  },
  notifications: {
    title: 'Email notifications sent to the workspace owner and every billing contact',
    description: 'Each change applies at once, to messages sent from the next hour onwards.',
  },
}
const section = (state: DemoState) => (state === 'long' ? longSections : sections)

// A fixed set of options, not data: the long state shows the extra ones with long labels.
const notifications = [
  { id: 'receipts', label: 'Order receipts', long: false },
  { id: 'summary', label: 'Weekly summary', long: false },
  { id: 'news', label: 'Product news', long: false },
  {
    id: 'refunds',
    label: 'Refunds issued to customers on any plan, with the reason given',
    long: true,
  },
  { id: 'invites', label: 'Invitations accepted by new members of the workspace', long: true },
] as const
const enabled = reactive<Record<string, boolean>>({
  receipts: true,
  summary: true,
  news: false,
  refunds: true,
  invites: false,
})

function check(state: Workspace): Errors {
  const errors: Errors = []
  if (!state.name.trim()) errors.push({ name: 'name', message: 'Enter the workspace name.' })
  if (!/^\S+@\S+\.\S+$/.test(state.email))
    errors.push({ name: 'email', message: 'Enter a full email address, like name@example.com.' })
  return errors
}

// The workspace last saved: an edit clears the message, so a stale "saved" never sits beside new
// values, and a save that an edit overtook shows none.
const saved = ref<Workspace>()
let edits = 0
watch([workspaces.default, workspaces.long], () => {
  edits += 1
  saved.value = undefined
})
// A save still running when the demo state changes shows no message afterwards.
function reset() {
  edits += 1
  saved.value = undefined
}
function save(state: Workspace) {
  saved.value = undefined
  const before = edits
  return new Promise<void>((resolve) =>
    setTimeout(() => {
      if (edits === before) saved.value = state
      resolve()
    }, 600),
  )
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
      <span class="truncate font-medium">Settings</span>
    </template>

    <DemoStates v-slot="{ state }" @change="reset">
      <Settings :loading="state === 'loading'">
        <template #header>
          <PageHeader
            title="Settings"
            description="Your workspace's details and the email it sends."
          />
        </template>

        <template #nav>
          <ul class="flex flex-wrap gap-gap-sm lg:flex-col">
            <li v-for="topic in topics" :key="topic">
              <Button
                as="a"
                :href="`#${topic.toLowerCase()}`"
                :variant="topic === 'General' ? 'secondary' : 'ghost'"
                :aria-current="topic === 'General' ? 'page' : undefined"
                class="w-full justify-start"
              >
                {{ topic }}
              </Button>
            </li>
          </ul>
        </template>

        <div v-if="state === 'error'" class="flex flex-col items-start gap-gap-md">
          <Alert variant="danger">
            <AlertTitle>Settings couldn't load</AlertTitle>
            <AlertDescription>Check your connection, then try again.</AlertDescription>
          </Alert>
          <Button variant="outline">Retry</Button>
        </div>
        <div v-else class="flex flex-col gap-gap-lg">
          <!-- The form wraps the whole section, so the footer's button submits it. Keyed by state, so
               one state's errors don't show against another's values. -->
          <Form
            v-slot="{ loading }"
            :key="state"
            :state="workspace(state as DemoState)"
            :validate="check"
            @submit="save(workspace(state as DemoState))"
          >
            <FormSection
              :title="section(state as DemoState).workspace.title"
              :description="section(state as DemoState).workspace.description"
            >
              <!-- While the values load, skeletons shaped like the fields: a label, then a control. -->
              <template v-if="state === 'loading'">
                <div
                  v-for="field in 2"
                  :key="field"
                  class="flex flex-col gap-gap-sm"
                  aria-hidden="true"
                >
                  <Skeleton class="h-lh w-1/4 text-sm" />
                  <Skeleton class="h-control-md w-full" />
                </div>
              </template>
              <template v-else>
                <FormField name="name">
                  <FormLabel required>Name</FormLabel>
                  <Input v-model="workspace(state as DemoState).name" autocomplete="organization" />
                  <FormMessage />
                </FormField>
                <FormField name="email">
                  <FormLabel required>Billing email</FormLabel>
                  <Input
                    v-model="workspace(state as DemoState).email"
                    type="email"
                    autocomplete="email"
                  />
                  <FormMessage />
                </FormField>
              </template>
              <template #footer>
                <p role="status" class="me-auto text-sm text-muted-foreground">
                  {{ saved === workspace(state as DemoState) ? 'Workspace saved.' : '' }}
                </p>
                <Button
                  type="submit"
                  variant="primary"
                  :loading="loading"
                  :disabled="state === 'loading'"
                >
                  Save workspace
                </Button>
              </template>
            </FormSection>
          </Form>

          <FormSection
            :title="section(state as DemoState).notifications.title"
            :description="section(state as DemoState).notifications.description"
          >
            <!-- A md switch's track, then a line of its label. -->
            <template v-if="state === 'loading'">
              <div
                v-for="row in 3"
                :key="row"
                class="flex items-center gap-gap-sm"
                aria-hidden="true"
              >
                <Skeleton class="h-5 w-9 shrink-0 rounded-full" />
                <Skeleton class="h-lh w-1/3 text-sm" />
              </div>
            </template>
            <ul v-else class="flex flex-col gap-gap-md">
              <template v-for="option in notifications" :key="option.id">
                <li v-if="!option.long || state === 'long'">
                  <Switch v-model="enabled[option.id]">{{ option.label }}</Switch>
                </li>
              </template>
            </ul>
          </FormSection>
        </div>
      </Settings>
    </DemoStates>
  </AppShell>
</template>
