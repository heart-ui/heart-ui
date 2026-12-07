<script setup lang="ts">
import { computed, inject, nextTick, ref } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { EmptyState } from '@/components/ui/empty-state'
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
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
import { demoStateKey, type DemoState, type ProvidedDemoState } from '../_fixtures/demo-state'
import { PageHeader } from '../page-header'
import { AppShell } from '../../layouts/app-shell'
import { ConfirmDialog } from '.'

// The demo is a screen: a projects table whose rows each have a trailing menu, and Delete in it
// asks first, as layout-rules has destructive actions do.
const nav = [
  { label: 'Overview', icon: 'info', active: false },
  { label: 'Projects', icon: 'search', active: true },
] as const

type Project = { id: string; name: string; files: number; owner: string }

const shortProjects: Project[] = [
  { id: 'p1', name: 'Website redesign', files: 12, owner: 'Ada Lovelace' },
  { id: 'p2', name: 'Billing portal', files: 31, owner: 'Grace Hopper' },
  { id: 'p3', name: 'Mobile app', files: 8, owner: 'Alan Turing' },
  { id: 'p4', name: 'Data warehouse', files: 54, owner: 'Katherine Johnson' },
]
const longProjects: Project[] = [
  {
    id: 'l1',
    name: 'Quarterly revenue reconciliation for the Basic Learning and Educational Computing Cooperative',
    files: 128,
    owner: 'Mary Kenneth Keller',
  },
  ...shortProjects,
]

const provided = inject<ProvidedDemoState>(demoStateKey, { state: undefined, states: ['default'] })
const projects = ref<Project[]>([])
const target = ref<Project>()
const open = ref(false)
const retried = ref(false)

// Default and long open the dialog on load, so the visual baseline and axe see it.
function changeState(state: DemoState) {
  projects.value = [...(state === 'long' ? longProjects : shortProjects)]
  retried.value = false
  target.value = projects.value[0]
  open.value = state === 'default' || state === 'long'
}
changeState(provided.states.find((name) => name === provided.state) ?? 'default')

const hasRows = (state: string) =>
  state === 'default' || state === 'long' || (state === 'error' && retried.value)

const newProject = () =>
  [...document.querySelectorAll<HTMLElement>('button')].find(
    (button) => button.textContent?.trim() === 'New project',
  )

// Retry goes away once chosen; focus that was on it moves to the first row's menu it loaded.
function retry(event: MouseEvent) {
  const hadFocus = event.currentTarget === document.activeElement
  retried.value = true
  if (!hadFocus) return
  void nextTick(() => table.value?.querySelector<HTMLElement>('[data-row-menu]')?.focus())
}

function ask(project: Project) {
  target.value = project
  open.value = true
}

// The server's answer after a moment; one project can't go yet.
function remove() {
  const project = target.value
  return new Promise<string | void>((resolve) =>
    setTimeout(() => {
      if (project?.name === 'Billing portal') {
        resolve('Billing portal has open invoices. Close them, then delete the project.')
        return
      }
      const index = projects.value.findIndex((entry) => entry.id === project?.id)
      if (index >= 0) projects.value.splice(index, 1)
      removedAt.value = index
      resolve()
    }, 600),
  )
}

// A deleted row takes its menu button with it, so focus goes to the row now in its place, or the
// one above it.
const table = ref<HTMLElement>()
const removedAt = ref(-1)
function closed() {
  const index = removedAt.value
  removedAt.value = -1
  if (index < 0) return
  void nextTick(() => {
    const menus = table.value?.querySelectorAll<HTMLElement>('[data-row-menu]') ?? []
    // With no rows left, the header's New project stays.
    const next = menus[Math.min(index, menus.length - 1)] ?? newProject()
    next?.focus()
  })
}

const description = computed(() => {
  const project = target.value
  if (!project) return undefined
  return `This removes ${project.name} and its ${project.files} files for everyone. You can't undo this.`
})
</script>

<template>
  <AppShell>
    <template #sidebar>
      <SidebarHeader>
        <span class="truncate font-semibold">Acme</span>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup heading="Work">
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
      <span class="truncate font-medium">Projects</span>
    </template>

    <DemoStates v-slot="{ state }" @change="changeState">
      <div class="flex flex-col gap-section-gap">
        <PageHeader
          title="Projects"
          description="Everything your workspace is working on."
          :actions="[{ id: 'new', label: 'New project', variant: 'primary' }]"
        />

        <div v-if="state === 'loading'" class="flex flex-col gap-gap-sm" aria-busy="true">
          <!-- The table's header row, then its rows, where they will be. -->
          <div v-for="row in 5" :key="row" class="flex gap-gap-md" aria-hidden="true">
            <Skeleton
              v-for="column in 3"
              :key="column"
              :class="['flex-1', row === 1 ? 'h-control-sm' : 'h-control-md']"
            />
            <!-- The actions column is as narrow as its menu button. -->
            <Skeleton
              :class="['w-control-md shrink-0', row === 1 ? 'h-control-sm' : 'h-control-md']"
            />
          </div>
        </div>
        <div v-else-if="state === 'error' && !retried" class="flex flex-col items-start gap-gap-md">
          <Alert variant="danger">
            <AlertTitle>Projects couldn't load</AlertTitle>
            <AlertDescription>Check your connection, then try again.</AlertDescription>
          </Alert>
          <Button variant="outline" @click="retry">Retry</Button>
        </div>
        <EmptyState
          v-else-if="state === 'empty' || (hasRows(state) && projects.length === 0)"
          title="No projects yet"
          description="Projects you create or join show here. Create one with New project."
        />
        <div v-else ref="table" class="min-w-0">
          <Table>
            <TableCaption>Projects in this workspace</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead class="text-end">Files</TableHead>
                <TableHead class="w-0"><span class="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="project in projects" :key="project.id">
                <TableHead scope="row" class="wrap-anywhere">{{ project.name }}</TableHead>
                <TableCell>{{ project.owner }}</TableCell>
                <TableCell class="text-end tabular-nums">{{ project.files }}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger as-child>
                      <Button
                        variant="ghost"
                        data-row-menu
                        :aria-label="`Actions for ${project.name}`"
                      >
                        <Icon name="chevron-down" class="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Rename</DropdownMenuItem>
                      <DropdownMenuItem variant="danger" @select="ask(project)">
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
    </DemoStates>

    <ConfirmDialog
      v-model:open="open"
      :title="`Delete ${target?.name}?`"
      :description="description"
      confirm-label="Delete project"
      @confirm="remove"
      @close="closed"
    />
  </AppShell>
</template>
