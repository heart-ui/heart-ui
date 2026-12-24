<script setup lang="ts">
import { inject, onBeforeUnmount, ref } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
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
import { AppShell } from '../../layouts/app-shell'
import { FormPage } from '../../layouts/form-page'
import { FileUploadPanel, type FileUploadPanelFile, type FileUploadPanelRejection } from '.'

// The demo is a screen: a new expense claim in form-page, its receipts in the block. Chosen files
// upload on a timer; the states stay still for screenshots.
const nav = [
  { label: 'Overview', icon: 'home', active: false },
  { label: 'Expenses', icon: 'money', active: true },
] as const

const maxSize = 10_000_000
const taxi: FileUploadPanelFile = { id: 'r1', name: 'taxi-berlin-nov-12.pdf', size: '84 KB' }
const hotel: FileUploadPanelFile = { id: 'r2', name: 'hotel-folio-nov-12.pdf', size: '1.2 MB' }
const byState: Record<DemoState, FileUploadPanelFile[]> = {
  default: [taxi, hotel],
  empty: [],
  loading: [
    taxi,
    { id: 'r3', name: 'team-dinner.jpg', size: '2.4 MB', status: 'uploading', progress: 40 },
    { id: 'r4', name: 'train-ticket.pdf', size: '310 KB', status: 'uploading' },
  ],
  error: [
    taxi,
    {
      id: 'r5',
      name: 'conference-badge.png',
      size: '3.8 MB',
      status: 'error',
      error: 'The connection dropped before the upload finished.',
    },
  ],
  long: [
    {
      id: 'r6',
      name: 'invoice-2026-11-14-northern-districts-cooperative-annual-conference-registration-fee.pdf',
      size: '9.7 MB',
    },
    taxi,
    hotel,
    { id: 'r7', name: 'parking-garage-alexanderplatz-nov-12-to-nov-14.pdf', size: '96 KB' },
    { id: 'r8', name: 'lunch-with-customer.jpg', size: '1.9 MB' },
    { id: 'r9', name: 'airport-shuttle.pdf', size: '120 KB' },
    { id: 'r10', name: 'printing-handouts.pdf', size: '450 KB' },
    { id: 'r11', name: 'flight-change-fee.pdf', size: '210 KB' },
  ],
}

const provided = inject<ProvidedDemoState>(demoStateKey, { state: undefined, states: ['default'] })
const files = ref<FileUploadPanelFile[]>([])
const rejected = ref<FileUploadPanelRejection[]>([])
const timers = new Map<string, ReturnType<typeof setInterval>>()
let next = 0

function stop(id: string) {
  clearInterval(timers.get(id))
  timers.delete(id)
}

function changeState(state: DemoState) {
  for (const id of [...timers.keys()]) stop(id)
  files.value = byState[state].map((file) => ({ ...file }))
  rejected.value = []
}
changeState(provided.states.find((name) => name === provided.state) ?? 'default')
onBeforeUnmount(() => {
  for (const id of [...timers.keys()]) stop(id)
})

const update = (id: string, change: Partial<FileUploadPanelFile>) =>
  (files.value = files.value.map((file) => (file.id === id ? { ...file, ...change } : file)))

// Stands in for the request: a quarter of the file every tick.
function upload(id: string) {
  update(id, { status: 'uploading', progress: 0, error: undefined })
  timers.set(
    id,
    setInterval(() => {
      const progress = (files.value.find((file) => file.id === id)?.progress ?? 0) + 25
      if (progress < 100) return update(id, { progress })
      stop(id)
      update(id, { status: 'done', progress: undefined })
    }, 150),
  )
}

const size = (bytes: number) =>
  bytes < 1_000_000
    ? `${Math.max(1, Math.round(bytes / 1000))} KB`
    : `${(bytes / 1_000_000).toFixed(1)} MB`

function select(chosen: File[]) {
  rejected.value = []
  for (const file of chosen) {
    next += 1
    const id = `new-${next}`
    files.value = [...files.value, { id, name: file.name, size: size(file.size) }]
    upload(id)
  }
}

function remove(id: string) {
  stop(id)
  files.value = files.value.filter((file) => file.id !== id)
}

const why = (rejection: FileUploadPanelRejection) =>
  rejection.reason === 'type'
    ? `${rejection.file.name} isn't a PDF or an image.`
    : `${rejection.file.name} is larger than 10 MB.`
</script>

<template>
  <AppShell>
    <template #sidebar>
      <SidebarHeader>
        <span class="truncate font-semibold">Acme</span>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup heading="Finance">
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
      <span class="truncate font-medium">Expenses</span>
    </template>

    <DemoStates @change="changeState">
      <form aria-label="New expense claim" @submit.prevent>
        <FormPage>
          <template #header>
            <div class="flex flex-col gap-gap-sm">
              <h1 class="text-2xl font-semibold">New expense claim</h1>
              <p class="text-muted-foreground">Berlin sales trip, November 12 to 14.</p>
            </div>
          </template>

          <div class="flex flex-col gap-gap-lg">
            <Alert v-if="rejected.length" variant="danger">
              <AlertTitle>Some files weren't added</AlertTitle>
              <AlertDescription>
                {{ rejected.map(why).join(' ') }}
              </AlertDescription>
            </Alert>
            <FileUploadPanel
              title="Receipts"
              description="PDF or image, up to 10 MB each."
              accept=".pdf,image/*"
              :max-size="maxSize"
              :files="files"
              @select="select"
              @reject="rejected = $event"
              @remove="remove"
              @retry="upload"
            />
          </div>

          <template #footer>
            <div class="flex justify-end">
              <Button variant="primary" type="submit">Submit claim</Button>
            </div>
          </template>
        </FormPage>
      </form>
    </DemoStates>
  </AppShell>
</template>
