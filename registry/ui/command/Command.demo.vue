<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  type CommandSelectEvent,
} from '.'

const groups = [
  {
    heading: 'Pages',
    items: [
      { value: 'dashboard', label: 'Dashboard' },
      { value: 'customers', label: 'Customers' },
      { value: 'orders', label: 'Orders' },
      { value: 'reports', label: 'Reports', disabled: true },
    ],
  },
  {
    heading: 'Actions',
    items: [
      { value: 'new-invoice', label: 'New invoice' },
      { value: 'new-customer', label: 'New customer' },
      { value: 'export', label: 'Export orders as CSV' },
    ],
  },
  {
    heading: 'Settings',
    items: [
      { value: 'profile', label: 'Profile' },
      { value: 'billing', label: 'Billing' },
      { value: 'team', label: 'Team members' },
    ],
  },
]

const open = ref(false)
const last = ref('none yet')
function run(event: CommandSelectEvent) {
  last.value = event.detail.value
}
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-gap-md">
    <Command>
      <CommandInput placeholder="Type a command or search" />
      <CommandList>
        <CommandGroup v-for="group in groups" :key="group.heading" :heading="group.heading">
          <CommandItem
            v-for="item in group.items"
            :key="item.value"
            :value="item.value"
            :disabled="item.disabled"
            @select="run"
          >
            {{ item.label }}
          </CommandItem>
        </CommandGroup>
        <CommandEmpty>No results.</CommandEmpty>
      </CommandList>
    </Command>
    <div class="flex flex-wrap items-center gap-gap-md">
      <Button variant="outline" @click="open = true">Open command palette</Button>
      <p class="text-sm text-muted-foreground">Last action: {{ last }}</p>
    </div>
    <CommandDialog v-model:open="open">
      <CommandInput placeholder="Type a command or search" />
      <CommandList>
        <CommandGroup v-for="group in groups" :key="group.heading" :heading="group.heading">
          <CommandItem
            v-for="item in group.items"
            :key="item.value"
            :value="item.value"
            :disabled="item.disabled"
            @select="run"
          >
            {{ item.label }}
          </CommandItem>
        </CommandGroup>
        <CommandEmpty>No results.</CommandEmpty>
      </CommandList>
    </CommandDialog>
  </div>
</template>
