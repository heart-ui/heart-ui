<script setup lang="ts">
import { reactive } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Icon } from '@/lib/icon'
import DemoStates from '../_fixtures/DemoStates.vue'
import type { DemoState } from '../_fixtures/demo-state'
import { PageHeader } from '../page-header'
import { AppShell } from '../../layouts/app-shell'
import { Settings } from '../../layouts/settings'
import { InlineEditRow } from '.'

const nav = [
  { label: 'Overview', icon: 'home', active: false },
  { label: 'Customers', icon: 'people', active: false },
  { label: 'Settings', icon: 'settings', active: true },
] as const

const topics = ['Profile', 'Notifications', 'Billing', 'Members']

type Profile = { name: string; email: string; phone: string; title: string }

const profiles: Record<'default' | 'empty' | 'long', Profile> = {
  default: reactive({
    name: 'Ada Lovelace',
    email: 'ada@acme.example',
    phone: '',
    title: 'Head of analytics',
  }),
  // A member who just joined: only the name and email from the invitation are set.
  empty: reactive({ name: 'Grace Hopper', email: 'grace@acme.example', phone: '', title: '' }),
  long: reactive({
    name: 'Mary Kenneth Keller of the Basic Learning and Educational Computing Cooperative',
    email: 'accounts-payable.finance-office@basic-learning-cooperative.example',
    phone: '+44 20 7946 0958 extension 4471 (finance office, weekdays only)',
    title: 'Director of research computing, curriculum design and regional partnerships',
  }),
}
const profile = (state: DemoState) =>
  state === 'long' ? profiles.long : state === 'empty' ? profiles.empty : profiles.default

const required = (name: string) => (value: string) =>
  value.trim() ? undefined : `Enter your ${name}.`
const email = (value: string) =>
  /^\S+@\S+\.\S+$/.test(value) ? undefined : 'Enter a full email address, like name@example.com.'

// The server's answer after a moment; one address is already taken.
function save(value: string) {
  return new Promise<string | void>((resolve) =>
    setTimeout(
      () => resolve(value === 'taken@example.com' ? 'That email is already in use.' : undefined),
      600,
    ),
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
          <PageHeader title="Settings" description="Your profile, as other members see it." />
        </template>

        <template #nav>
          <ul class="flex flex-wrap gap-gap-sm lg:flex-col">
            <li v-for="topic in topics" :key="topic">
              <Button
                as="a"
                :href="`#${topic.toLowerCase()}`"
                :variant="topic === 'Profile' ? 'secondary' : 'ghost'"
                :aria-current="topic === 'Profile' ? 'page' : undefined"
                class="w-full justify-start"
              >
                {{ topic }}
              </Button>
            </li>
          </ul>
        </template>

        <div v-if="state === 'error'" class="flex flex-col items-start gap-gap-md">
          <Alert variant="danger">
            <AlertTitle>Your profile couldn't load</AlertTitle>
            <AlertDescription>Check your connection, then try again.</AlertDescription>
          </Alert>
          <Button variant="outline">Retry</Button>
        </div>
        <Card v-else>
          <CardHeader>
            <CardTitle as="h2">Profile</CardTitle>
            <CardDescription>Each change saves on its own.</CardDescription>
          </CardHeader>
          <CardContent>
            <!-- While the profile loads, skeletons shaped like the rows: a label and value, then Edit. -->
            <div v-if="state === 'loading'" class="flex flex-col divide-y divide-border">
              <div
                v-for="row in 4"
                :key="row"
                class="flex items-center gap-gap-md py-gap-md"
                aria-hidden="true"
              >
                <div class="flex flex-1 flex-col gap-1">
                  <Skeleton class="h-lh w-1/5 text-sm" />
                  <Skeleton class="h-lh w-2/5" />
                </div>
                <Skeleton class="h-control-md w-12" />
              </div>
            </div>
            <!-- Keyed by state, so one state's open row and errors don't carry into another. -->
            <div v-else :key="state" class="flex flex-col divide-y divide-border">
              <InlineEditRow
                v-model="profile(state as DemoState).name"
                label="Name"
                class="py-gap-md"
                :validate="required('name')"
                @save="save"
              >
                <template #control="{ field }">
                  <Input v-bind="field" autocomplete="name" />
                </template>
              </InlineEditRow>
              <InlineEditRow
                v-model="profile(state as DemoState).email"
                label="Email"
                class="py-gap-md"
                :validate="email"
                @save="save"
              >
                <template #control="{ field }">
                  <Input v-bind="field" type="email" autocomplete="email" />
                </template>
              </InlineEditRow>
              <InlineEditRow
                v-model="profile(state as DemoState).phone"
                label="Phone"
                class="py-gap-md"
                @save="save"
              >
                <template #control="{ field }">
                  <Input v-bind="field" type="tel" autocomplete="tel" />
                </template>
              </InlineEditRow>
              <InlineEditRow
                v-model="profile(state as DemoState).title"
                label="Job title"
                class="py-gap-md"
                @save="save"
              >
                <template #control="{ field }">
                  <Input v-bind="field" autocomplete="organization-title" />
                </template>
              </InlineEditRow>
            </div>
          </CardContent>
        </Card>
      </Settings>
    </DemoStates>
  </AppShell>
</template>
