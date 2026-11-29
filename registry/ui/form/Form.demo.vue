<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  Form,
  FormDescription,
  FormField,
  FormLabel,
  FormMessage,
  type FormError,
  type FormErrorName,
  type FormExposed,
} from '.'

interface Account {
  name: string
  email: string
  plan: string
  bio: string
  terms: boolean
}
type Errors = FormError<FormErrorName<Account>>[]

const account = reactive<Account>({ name: '', email: '', plan: '', bio: '', terms: false })
const saved = ref('')

// Any Standard Schema library can take the `schema` prop; this demo checks by hand with
// `validate`, including an async "already registered" check.
async function check(state: Account): Promise<Errors> {
  const errors: Errors = []
  if (!state.name.trim()) errors.push({ name: 'name', message: 'Enter your name.' })
  if (!/^\S+@\S+\.\S+$/.test(state.email))
    errors.push({ name: 'email', message: 'Enter a full email address, like name@example.com.' })
  else if (await registered(state.email))
    errors.push({ name: 'email', message: 'This email already has an account. Sign in instead.' })
  if (!state.plan) errors.push({ name: 'plan', message: 'Choose a plan.' })
  if (state.bio.length > 160) errors.push({ name: 'bio', message: 'Keep it to 160 characters.' })
  if (!state.terms) errors.push({ name: 'terms', message: 'Accept the terms to continue.' })
  return errors
}
function registered(email: string) {
  return new Promise<boolean>((resolve) =>
    setTimeout(() => resolve(email.toLowerCase() === 'ada@example.com'), 200),
  )
}
function save() {
  return new Promise<void>((resolve) =>
    setTimeout(() => {
      saved.value = `Account created for ${account.email}.`
      resolve()
    }, 600),
  )
}

// A second form shows errors as a server returns them.
const profile = reactive({ handle: 'ada' })
const server = ref<FormExposed<typeof profile>>()
onMounted(() => server.value?.setErrors([{ name: 'handle', message: 'That handle is taken.' }]))
</script>

<template>
  <div class="flex max-w-content-narrow flex-col gap-gap-lg p-4">
    <Form
      v-slot="{ loading }"
      :state="account"
      :validate="check"
      aria-label="Create an account"
      @submit="save"
    >
      <FormField name="name">
        <FormLabel required>Name</FormLabel>
        <Input v-model="account.name" autocomplete="name" />
        <FormMessage />
      </FormField>
      <FormField name="email">
        <FormLabel required>Email</FormLabel>
        <Input v-model="account.email" type="email" autocomplete="email" />
        <FormDescription>We send the receipt here.</FormDescription>
        <FormMessage />
      </FormField>
      <FormField name="plan">
        <FormLabel required>Plan</FormLabel>
        <Select v-model="account.plan" name="plan">
          <SelectTrigger placeholder="Choose a plan" />
          <SelectContent>
            <SelectItem value="starter">Starter</SelectItem>
            <SelectItem value="team">Team</SelectItem>
            <SelectItem value="business">Business</SelectItem>
          </SelectContent>
        </Select>
        <FormMessage />
      </FormField>
      <FormField name="bio">
        <FormLabel>About you</FormLabel>
        <Textarea v-model="account.bio" />
        <FormDescription>Up to 160 characters.</FormDescription>
        <FormMessage />
      </FormField>
      <FormField v-slot="{ field }" name="terms">
        <Checkbox :id="field.id" v-model="account.terms" name="terms">
          I accept the terms of service
        </Checkbox>
        <FormMessage />
      </FormField>
      <div class="flex flex-col items-start gap-gap-sm">
        <Button type="submit" variant="primary" :loading="loading">Create account</Button>
        <p role="status" class="text-sm text-muted-foreground">{{ saved }}</p>
      </div>
    </Form>

    <Form ref="server" :state="profile" aria-label="Profile">
      <FormField name="handle">
        <FormLabel>Handle</FormLabel>
        <Input v-model="profile.handle" />
        <FormMessage />
      </FormField>
    </Form>
  </div>
</template>
