<script setup lang="ts">
import { computed, ref } from 'vue'
import { AppShell } from '@/layouts/app-shell'
import { ListFilters } from '@/layouts/list-filters'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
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

const customers = [
  { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', status: 'Active' },
  { id: 2, name: 'Grace Hopper', email: 'grace@example.com', status: 'Trial' },
  { id: 3, name: 'Alan Turing', email: 'alan@example.com', status: 'Churned' },
]
const loading = ref(false)
const failed = ref(false)
const search = ref('')
const shown = computed(() =>
  customers.filter((customer) =>
    customer.name.toLowerCase().includes(search.value.trim().toLowerCase()),
  ),
)
</script>

<template>
  <AppShell>
    <template #topbar>
      <span class="truncate font-medium">Acme</span>
    </template>
    <ListFilters :loading="loading">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-gap-md">
          <h1 class="text-2xl font-semibold">Customers</h1>
          <Button variant="primary">Add customer</Button>
        </div>
      </template>
      <template #filters>
        <Input
          v-model="search"
          type="search"
          aria-label="Search customers"
          placeholder="Search by name"
          class="w-full md:max-w-sm"
        />
      </template>
      <template #data>
        <div v-if="loading" class="flex flex-col gap-gap-sm">
          <Skeleton v-for="row in 3" :key="row" class="h-control-md" />
        </div>
        <Alert v-else-if="failed" variant="danger">
          <AlertTitle>Customers couldn't load</AlertTitle>
          <AlertDescription>Check your connection, then try again.</AlertDescription>
        </Alert>
        <EmptyState
          v-else-if="shown.length === 0"
          title="No customers yet"
          description="Customers you add show up here."
        />
        <Table v-else>
          <TableCaption>Customers in this workspace</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="customer in shown" :key="customer.id">
              <TableHead scope="row" class="truncate">{{ customer.name }}</TableHead>
              <TableCell>{{ customer.email }}</TableCell>
              <TableCell>{{ customer.status }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </template>
    </ListFilters>
  </AppShell>
</template>
