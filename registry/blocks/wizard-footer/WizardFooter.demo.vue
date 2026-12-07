<script setup lang="ts">
import { inject, reactive, ref } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Form, FormDescription, FormField, FormLabel, FormMessage } from '@/components/ui/form'
import type { FormError, FormErrorName, FormExposed } from '@/components/ui/form'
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
import { Textarea } from '@/components/ui/textarea'
import { Icon } from '@/lib/icon'
import DemoStates from '../_fixtures/DemoStates.vue'
import { customers, type Customer } from '../_fixtures'
import { demoStateKey, type DemoState, type ProvidedDemoState } from '../_fixtures/demo-state'
import { AppShell } from '../../layouts/app-shell'
import { FormPage } from '../../layouts/form-page'
import { WizardFooter } from '.'

// The demo is a screen: a three-step new customer form in form-page, footed by the block.
const nav = [
  { label: 'Overview', icon: 'info', active: false },
  { label: 'Customers', icon: 'search', active: true },
  { label: 'New quote', icon: 'add', active: false },
] as const

const plans = [
  { value: 'free', label: 'Free' },
  { value: 'team', label: 'Team' },
  { value: 'enterprise', label: 'Enterprise' },
] as const

type Draft = Pick<Customer, 'name' | 'email' | 'company' | 'plan'> & { notes: string }
type Errors = FormError<FormErrorName<Draft>>[]

const shortSteps = ['Contact', 'Company', 'Review']
const longSteps = ['Contact details', 'Company and billing plan', 'Review and create']

const provided = inject<ProvidedDemoState>(demoStateKey, { state: undefined, states: ['default'] })
const draft = reactive<Draft>({ ...customers[0]!, notes: '' })
const step = ref(1)
const saved = ref('')
// The error state opens after a failed save; the next save that works clears it.
const failed = ref(false)
const blank = (): Draft => ({ name: '', email: '', company: '', plan: 'free', notes: '' })
// A state switch during a save wins: the save's late result is dropped.
let run = 0
const form = ref<FormExposed<Draft>>()

// Each state opens where it shows the block: loading and error on the last step, mid-save and
// after a failed save; long on the step with the longest values.
function changeState(state: DemoState) {
  run += 1
  // The last state's messages don't belong to the new draft.
  form.value?.clear()
  const customer =
    state === 'long'
      ? { ...customers[27]!, company: 'Basic Learning and Educational Computing Cooperative' }
      : customers[0]!
  Object.assign(draft, { ...customer, notes: '' })
  step.value = state === 'loading' || state === 'error' ? 3 : state === 'long' ? 2 : 1
  failed.value = state === 'error'
  saved.value =
    state === 'long'
      ? 'Draft saved a moment ago. Nothing reaches the customer until you create them.'
      : ''
}
changeState(provided.states.find((name) => name === provided.state) ?? 'default')

// Each step checks only its own fields and the ones before it, so Enter and Next move on once
// the step is valid and the last step saves.
function check(state: Draft): Errors {
  const errors: Errors = []
  if (!state.name.trim()) errors.push({ name: 'name', message: "Enter the customer's name." })
  if (!/^\S+@\S+\.\S+$/.test(state.email))
    errors.push({ name: 'email', message: 'Enter a full email address, like name@example.com.' })
  if (step.value >= 2 && !state.company.trim())
    errors.push({ name: 'company', message: 'Enter the company name.' })
  if (step.value >= 3 && state.notes.length > 500)
    errors.push({ name: 'notes', message: 'Keep notes to 500 characters.' })
  return errors
}

function submit(steps: string[]) {
  saved.value = ''
  if (step.value < steps.length) {
    step.value += 1
    return
  }
  const mine = run
  return new Promise<void>((resolve) =>
    setTimeout(() => {
      resolve()
      if (mine !== run) return
      // Created, so the form starts over, blank: the same customer can't be sent twice.
      failed.value = false
      Object.assign(draft, blank())
      step.value = 1
      saved.value = 'Customer created.'
    }, 600),
  )
}

function back() {
  saved.value = ''
  step.value -= 1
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

    <DemoStates v-slot="{ state }" @change="changeState">
      <Form
        ref="form"
        v-slot="{ loading }"
        :state="draft"
        :validate="check"
        aria-label="New customer"
        @submit="submit(state === 'long' ? longSteps : shortSteps)"
      >
        <FormPage :steps="state === 'long' ? longSteps : shortSteps" :step="step">
          <template #header>
            <div class="flex flex-col gap-gap-sm">
              <h1 class="text-2xl font-semibold">New customer</h1>
              <p class="text-muted-foreground">Add a customer, then send them a quote.</p>
            </div>
          </template>

          <div v-if="step === 1" class="flex flex-col gap-gap-lg">
            <FormField name="name">
              <FormLabel required>Name</FormLabel>
              <Input v-model="draft.name" autocomplete="name" />
              <FormMessage />
            </FormField>
            <FormField name="email">
              <FormLabel required>Email</FormLabel>
              <Input v-model="draft.email" type="email" autocomplete="email" />
              <FormDescription>Invoices and receipts go here.</FormDescription>
              <FormMessage />
            </FormField>
          </div>
          <div v-else-if="step === 2" class="flex flex-col gap-gap-lg">
            <FormField name="company">
              <FormLabel required>Company</FormLabel>
              <Input v-model="draft.company" autocomplete="organization" />
              <FormMessage />
            </FormField>
            <FormField name="plan">
              <FormLabel>Plan</FormLabel>
              <Select v-model="draft.plan" name="plan">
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
            <!-- The save failed; Create customer sends it again. -->
            <Alert v-if="failed" variant="danger">
              <AlertTitle>The customer couldn't be created</AlertTitle>
              <AlertDescription>Check your connection, then create it again.</AlertDescription>
            </Alert>
            <dl class="grid gap-gap-sm text-sm sm:grid-cols-3">
              <dt class="text-muted-foreground">Name</dt>
              <dd class="wrap-break-word sm:col-span-2">{{ draft.name }}</dd>
              <dt class="text-muted-foreground">Email</dt>
              <dd class="wrap-break-word sm:col-span-2">{{ draft.email }}</dd>
              <dt class="text-muted-foreground">Company</dt>
              <dd class="wrap-break-word sm:col-span-2">{{ draft.company }}</dd>
              <dt class="text-muted-foreground">Plan</dt>
              <dd class="sm:col-span-2">{{ planLabel(draft.plan) }}</dd>
            </dl>
            <FormField name="notes">
              <FormLabel>Notes</FormLabel>
              <Textarea v-model="draft.notes" />
              <FormDescription>Only your team sees these. Up to 500 characters.</FormDescription>
              <FormMessage />
            </FormField>
          </div>

          <template #footer>
            <WizardFooter
              :step="step"
              :step-count="(state === 'long' ? longSteps : shortSteps).length"
              :loading="loading || state === 'loading'"
              finish-label="Create customer"
              @back="back"
            >
              <!-- Mounted before a save, so the save's words are announced when they arrive. -->
              <p role="status" class="text-sm text-muted-foreground">{{ saved }}</p>
            </WizardFooter>
          </template>
        </FormPage>
      </Form>
    </DemoStates>
  </AppShell>
</template>
