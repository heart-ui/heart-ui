<script setup lang="ts">
import { h, ref } from 'vue'
import { Badge } from '@/components/ui/badge'
import {
  DataTable,
  DataTablePagination,
  DataTableToolbar,
  DataTableViewOptions,
  type DataTableColumn,
} from '.'

interface Invoice {
  id: number
  number: string
  customer: string
  status: 'Paid' | 'Overdue' | 'Draft'
  amount: number
}

const customers = [
  'Northwind Traders',
  'Contoso Pharmaceuticals',
  'Fabrikam Residences',
  'Adatum Corporation',
  'Tailspin Toys',
  'Wingtip Toys',
  'Proseware',
  'Litware',
]
const statuses = ['Paid', 'Overdue', 'Draft'] as const
const invoices: Invoice[] = Array.from({ length: 23 }, (_, index) => ({
  id: index + 1,
  number: String(1042 + index),
  customer: customers[index % customers.length]!,
  status: statuses[(index * 5) % 3]!,
  amount: ((index * 3719) % 9000) + 120.5,
}))

const amount = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' })
const variant = { Paid: 'success', Overdue: 'danger', Draft: 'neutral' } as const

const columns: DataTableColumn<Invoice>[] = [
  { accessorKey: 'number', header: 'Invoice' },
  { accessorKey: 'customer', header: 'Customer' },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) =>
      h(Badge, { variant: variant[row.original.status] }, () => row.original.status),
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ row }) => amount.format(row.original.amount),
    meta: { class: 'text-end tabular-nums' },
  },
]

const selected = ref<(string | number)[]>([2])
</script>

<template>
  <DataTable
    v-model:selected="selected"
    :data="invoices"
    :columns="columns"
    :page-size="5"
    selectable
  >
    <template #caption>Invoices</template>
    <template #header>
      <DataTableToolbar>
        <span class="text-sm text-muted-foreground"
          >{{ selected.length }} of {{ invoices.length }} selected</span
        >
        <DataTableViewOptions />
      </DataTableToolbar>
    </template>
    <template #footer>
      <DataTablePagination nav-label="Invoice pages" />
    </template>
    <template #empty>No invoices match.</template>
  </DataTable>
</template>
