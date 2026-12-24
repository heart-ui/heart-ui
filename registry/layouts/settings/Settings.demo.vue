<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import DemoStates from '../../blocks/_fixtures/DemoStates.vue'
import { AppShell } from '../app-shell'
import { Settings } from '.'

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
const workspace = (state: string) => (state === 'long' ? workspaces.long : workspaces.default)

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
  { id: 'exports', label: 'Exports ready to download', long: true },
] as const
const enabled = reactive<Record<string, boolean>>({
  receipts: true,
  summary: true,
  news: false,
  refunds: true,
  invites: false,
  exports: true,
})

function check(state: Workspace): Errors {
  const errors: Errors = []
  if (!state.name.trim()) errors.push({ name: 'name', message: 'Enter the workspace name.' })
  if (!/^\S+@\S+\.\S+$/.test(state.email))
    errors.push({ name: 'email', message: 'Enter a full email address, like name@example.com.' })
  return errors
}

// The workspace last saved: the message shows only for it, and an edit clears it, so a stale
// "saved" never sits beside new values or errors, and each save is announced again. An edit made
// while a save runs wasn't part of it, so that save shows no message.
const saved = ref<Workspace>()
let edits = 0
watch([workspaces.default, workspaces.long], () => {
  edits += 1
  saved.value = undefined
})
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

    <DemoStates v-slot="{ state }">
      <Settings :loading="state === 'loading'">
        <template #header>
          <div class="flex flex-col gap-gap-sm">
            <h1 class="text-2xl font-semibold">Settings</h1>
            <p class="text-muted-foreground">Your workspace's details and the email it sends.</p>
          </div>
        </template>

        <template #nav>
          <!-- Wraps below 1024 px, so the topics take two rows at most instead of scrolling. -->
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

        <!-- Shaped like the cards: a title and description, the fields and Save, then switch rows. -->
        <div v-if="state === 'loading'" class="flex flex-col gap-gap-lg">
          <Card>
            <CardHeader>
              <Skeleton class="h-lh w-1/3" />
              <Skeleton class="h-lh w-2/3 text-sm" />
            </CardHeader>
            <CardContent class="flex flex-col gap-gap-lg">
              <div v-for="field in 2" :key="field" class="flex flex-col gap-gap-sm">
                <Skeleton class="h-lh w-1/4 text-sm" />
                <Skeleton class="h-control-md w-full" />
              </div>
              <Skeleton class="h-control-md w-1/3 self-end" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton class="h-lh w-1/3" />
              <Skeleton class="h-lh w-1/2 text-sm" />
            </CardHeader>
            <CardContent class="flex flex-col gap-gap-md">
              <!-- A md switch's track, then a line of its label. -->
              <div v-for="row in 3" :key="row" class="flex items-center gap-gap-sm">
                <Skeleton class="h-5 w-9 shrink-0 rounded-full" />
                <Skeleton class="h-lh w-1/3 text-sm" />
              </div>
            </CardContent>
          </Card>
        </div>
        <div v-else-if="state === 'error'" class="flex flex-col items-start gap-gap-md">
          <Alert variant="danger">
            <AlertTitle>Settings couldn't load</AlertTitle>
            <AlertDescription>Check your connection, then try again.</AlertDescription>
          </Alert>
          <Button variant="outline">Retry</Button>
        </div>
        <div v-else class="flex flex-col gap-gap-lg">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Workspace</CardTitle>
              <CardDescription>Shown on invoices and in emails to customers.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form
                v-slot="{ loading }"
                :state="workspace(state)"
                :validate="check"
                aria-label="Workspace"
                class="flex flex-col gap-gap-lg"
                @submit="save(workspace(state))"
              >
                <FormField name="name">
                  <FormLabel required>Name</FormLabel>
                  <Input v-model="workspace(state).name" autocomplete="organization" />
                  <FormMessage />
                </FormField>
                <FormField name="email">
                  <FormLabel required>Billing email</FormLabel>
                  <Input v-model="workspace(state).email" type="email" autocomplete="email" />
                  <FormMessage />
                </FormField>
                <div class="flex flex-wrap items-center justify-end gap-gap-md">
                  <p role="status" class="me-auto text-sm text-muted-foreground">
                    {{ saved === workspace(state) ? 'Workspace saved.' : '' }}
                  </p>
                  <Button type="submit" variant="primary" :loading="loading">Save workspace</Button>
                </div>
              </Form>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle as="h2">Email notifications</CardTitle>
              <CardDescription>Each change applies at once.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul class="flex flex-col gap-gap-md">
                <template v-for="option in notifications" :key="option.id">
                  <li v-if="!option.long || state === 'long'">
                    <Switch v-model="enabled[option.id]">{{ option.label }}</Switch>
                  </li>
                </template>
              </ul>
            </CardContent>
          </Card>
        </div>
      </Settings>
    </DemoStates>
  </AppShell>
</template>
