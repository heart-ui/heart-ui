<script setup lang="ts">
import { reactive } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormField, FormLabel, FormMessage } from '@/components/ui/form'
import type { FormError, FormErrorName } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import DemoStates from '../../blocks/_fixtures/DemoStates.vue'
import { Auth } from '.'

type Credentials = { email: string; password: string }
type Errors = FormError<FormErrorName<Credentials>>[]

const credentials = {
  default: reactive<Credentials>({ email: '', password: '' }),
  error: reactive<Credentials>({ email: 'ada@example.com', password: '' }),
  long: reactive<Credentials>({
    email: 'ada.lovelace-byron@basic-learning-and-educational-computing.example.org',
    password: '',
  }),
}
const current = (state: string) =>
  state === 'error' ? credentials.error : state === 'long' ? credentials.long : credentials.default
const workspace = (state: string) =>
  state === 'long' ? 'Basic Learning and Educational Computing Cooperative' : 'Acme'

function check(state: Credentials): Errors {
  const errors: Errors = []
  if (!/^\S+@\S+\.\S+$/.test(state.email))
    errors.push({ name: 'email', message: 'Enter a full email address, like name@example.com.' })
  if (!state.password) errors.push({ name: 'password', message: 'Enter your password.' })
  return errors
}

// The demo signs nobody in: it only shows what a page does after a submit. The error state
// stands for a rejected sign-in, so its alert is the only result it shows.
const status = reactive<Record<string, string>>({})
function submit(state: string) {
  status[state] = ''
  return new Promise<void>((resolve) =>
    setTimeout(() => {
      if (state !== 'error') status[state] = 'Signed in.'
      resolve()
    }, 600),
  )
}
</script>

<template>
  <Auth>
    <template #brand>
      <a href="#home" class="mx-auto flex min-h-control-md w-fit items-center text-xl font-semibold"
        >Acme</a
      >
    </template>

    <DemoStates v-slot="{ state }">
      <!-- Keyed, so a state's field errors and pending submit stay with it. -->
      <Card :key="state">
        <CardHeader>
          <CardTitle as="h1">Sign in</CardTitle>
          <CardDescription class="wrap-break-word">
            Sign in to {{ workspace(state) }} with your work email.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form
            v-slot="{ loading }"
            :state="current(state)"
            :validate="check"
            aria-label="Sign in"
            class="flex flex-col gap-gap-lg"
            @submit="submit(state)"
            @error="status[state] = ''"
            @input="status[state] = ''"
          >
            <Alert v-if="state === 'error'" variant="danger">
              <AlertTitle>That email and password don't match</AlertTitle>
              <AlertDescription>Check both, or reset your password.</AlertDescription>
            </Alert>
            <FormField name="email">
              <FormLabel required>Email</FormLabel>
              <Input v-model="current(state).email" type="email" autocomplete="email" />
              <FormMessage />
            </FormField>
            <FormField name="password">
              <div class="flex flex-wrap items-baseline justify-between gap-gap-sm">
                <FormLabel required>Password</FormLabel>
                <a
                  href="#reset-password"
                  class="text-sm inline-flex min-h-control-md items-center underline underline-offset-4 md:min-h-0"
                >
                  Forgot password?
                </a>
              </div>
              <Input
                v-model="current(state).password"
                type="password"
                autocomplete="current-password"
              />
              <FormMessage />
            </FormField>
            <Button type="submit" variant="primary" class="w-full" :loading="loading">
              Sign in
            </Button>
            <p role="status" class="text-sm text-muted-foreground">
              {{ status[state] }}
            </p>
          </Form>
        </CardContent>
      </Card>
    </DemoStates>

    <template #footer>
      <div class="flex flex-col items-center gap-gap-sm text-center text-sm text-muted-foreground">
        <p>
          No account?
          <a
            href="#sign-up"
            class="font-medium text-foreground inline-flex min-h-control-md items-center underline underline-offset-4 md:min-h-0"
          >
            Create one
          </a>
        </p>
        <p class="flex flex-wrap justify-center gap-gap-md">
          <a
            href="#terms"
            class="inline-flex min-h-control-md items-center underline underline-offset-4 md:min-h-0"
            >Terms</a
          >
          <a
            href="#privacy"
            class="inline-flex min-h-control-md items-center underline underline-offset-4 md:min-h-0"
            >Privacy</a
          >
        </p>
      </div>
    </template>
  </Auth>
</template>
