<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Form, FormDescription, FormField, FormLabel, FormMessage } from '@/components/ui/form'
import type { FormError, FormErrorName } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { Icon } from '@/lib/icon'
import DemoStates from '../../blocks/_fixtures/DemoStates.vue'
import { customers, type Customer } from '../../blocks/_fixtures'
import { AppShell } from '../app-shell'
import { FormPage } from '.'

const nav = [
  { label: 'Overview', icon: 'info', active: false },
  { label: 'Customers', icon: 'search', active: true },
  { label: 'New quote', icon: 'add', active: false },
] as const

const steps = ['Contact', 'Company', 'Review']
const plans = [
  { value: 'free', label: 'Free' },
  { value: 'team', label: 'Team' },
  { value: 'enterprise', label: 'Enterprise' },
] as const

type Draft = Pick<Customer, 'name' | 'email' | 'company' | 'plan'> & { notes: string }
type Errors = FormError<FormErrorName<Draft>>[]

const draft = (customer: Customer, notes: string): Draft => reactive({ ...customer, notes })
const drafts = {
  default: draft(customers[0]!, ''),
  long: draft(
    { ...customers[27]!, company: 'Basic Learning and Educational Computing Cooperative' },
    'Signed the annual contract after a three-month pilot with the mathematics department. ' +
      'Wants invoices sent to the finance office, not to the department, and asked for a ' +
      'call before each renewal so the budget committee can approve it in time.',
  ),
}
const current = (state: string) => (state === 'long' ? drafts.long : drafts.default)

const step = ref(1)
const saved = ref('')
watch(step, () => (saved.value = ''))

// Each step checks only its own fields and the ones before it, so Enter and Next move on once
// the step is valid and the last step saves.
function check(state: Draft): Errors {
  const errors: Errors = []
  if (!state.name.trim()) errors.push({ name: 'name', message: 'Enter the customer’s name.' })
  if (!/^\S+@\S+\.\S+$/.test(state.email))
    errors.push({ name: 'email', message: 'Enter a full email address, like name@example.com.' })
  if (step.value >= 2 && !state.company.trim())
    errors.push({ name: 'company', message: 'Enter the company name.' })
  if (step.value >= 3 && state.notes.length > 500)
    errors.push({ name: 'notes', message: 'Keep notes to 500 characters.' })
  return errors
}

function submit() {
  if (step.value < steps.length) {
    step.value += 1
    return
  }
  return new Promise<void>((resolve) =>
    setTimeout(() => {
      saved.value = 'Customer saved.'
      resolve()
    }, 600),
  )
}
const planLabel = (value: string) => plans.find((plan) => plan.value === value)?.label ?? value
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
            :href="`#${entry.label.toLowerCase().replaceAll(' ', '-')}`"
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
      <span class="truncate font-medium">Customers</span>
    </template>

    <DemoStates v-slot="{ state }">
      <Form
        v-slot="{ loading }"
        :state="current(state)"
        :validate="check"
        aria-label="Edit customer"
        @submit="submit"
      >
        <FormPage :steps="steps" :step="step" :loading="state === 'loading'">
          <template #header>
            <div class="flex flex-col gap-gap-sm">
              <h1 class="text-2xl font-semibold">Edit customer</h1>
              <Skeleton v-if="state === 'loading'" class="h-control-sm w-1/2" />
              <p v-else-if="state !== 'error'" class="text-muted-foreground">
                {{ current(state).name }} · {{ current(state).company }}
              </p>
            </div>
          </template>

          <!-- Shaped like the fields: a label, then a control. -->
          <div v-if="state === 'loading'" class="flex flex-col gap-gap-lg">
            <div v-for="field in 2" :key="field" class="flex flex-col gap-gap-sm">
              <Skeleton class="h-control-sm w-1/4" />
              <Skeleton class="h-control-md w-full" />
            </div>
          </div>
          <div v-else-if="state === 'error'" class="flex flex-col items-start gap-gap-md">
            <Alert variant="danger">
              <AlertTitle>This customer couldn't load</AlertTitle>
              <AlertDescription>Check your connection, then try again.</AlertDescription>
            </Alert>
            <Button variant="outline">Retry</Button>
          </div>
          <div v-else-if="step === 1" class="flex flex-col gap-gap-lg">
            <FormField name="name">
              <FormLabel required>Name</FormLabel>
              <Input v-model="current(state).name" autocomplete="name" />
              <FormMessage />
            </FormField>
            <FormField name="email">
              <FormLabel required>Email</FormLabel>
              <Input v-model="current(state).email" type="email" autocomplete="email" />
              <FormDescription>Invoices and receipts go here.</FormDescription>
              <FormMessage />
            </FormField>
          </div>
          <div v-else-if="step === 2" class="flex flex-col gap-gap-lg">
            <FormField name="company">
              <FormLabel required>Company</FormLabel>
              <Input v-model="current(state).company" autocomplete="organization" />
              <FormMessage />
            </FormField>
            <FormField name="plan">
              <FormLabel>Plan</FormLabel>
              <Select v-model="current(state).plan" name="plan">
                <SelectTrigger />
                <SelectContent>
                  <SelectItem v-for="plan in plans" :key="plan.value" :value="plan.value">
                    {{ plan.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormField>
          </div>
          <div v-else class="flex flex-col gap-gap-lg">
            <dl class="grid gap-gap-sm text-sm sm:grid-cols-3">
              <dt class="text-muted-foreground">Name</dt>
              <dd class="wrap-break-word sm:col-span-2">{{ current(state).name }}</dd>
              <dt class="text-muted-foreground">Email</dt>
              <dd class="wrap-break-word sm:col-span-2">{{ current(state).email }}</dd>
              <dt class="text-muted-foreground">Company</dt>
              <dd class="wrap-break-word sm:col-span-2">{{ current(state).company }}</dd>
              <dt class="text-muted-foreground">Plan</dt>
              <dd class="sm:col-span-2">{{ planLabel(current(state).plan) }}</dd>
            </dl>
            <FormField name="notes">
              <FormLabel>Notes</FormLabel>
              <Textarea v-model="current(state).notes" />
              <FormDescription>Only your team sees these. Up to 500 characters.</FormDescription>
              <FormMessage />
            </FormField>
          </div>

          <template v-if="state === 'default' || state === 'long'" #footer>
            <div class="flex flex-wrap items-center justify-end gap-gap-md">
              <p role="status" class="me-auto text-sm text-muted-foreground">{{ saved }}</p>
              <Button v-if="step > 1" type="button" variant="outline" @click="step -= 1">
                Back
              </Button>
              <Button v-if="step < steps.length" type="submit" variant="primary">Next</Button>
              <Button v-else type="submit" variant="primary" :loading="loading">
                Save customer
              </Button>
            </div>
          </template>
        </FormPage>
      </Form>
    </DemoStates>
  </AppShell>
</template>
