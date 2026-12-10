<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { reactive, ref, useId, watch } from 'vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormField, FormLabel, FormMessage } from '@/components/ui/form'
import type { FormError, FormErrorName } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils/utils'

/** What the submit handler receives. */
export interface SignInCardCredentials {
  email: string
  password: string
}

interface SignInCardProps {
  /**
   * Signs the person in. Awaited: a non-empty string it returns shows above the fields, and a
   * rejection shows `submitErrorLabel`. Bind it as `@submit`.
   */
  onSubmit?: (credentials: SignInCardCredentials) => unknown
  /**
   * A message shown above the fields, such as "That link has expired". To report a refusal, return
   * it from the handler; a page that sets this instead clears it as each submit starts.
   */
  error?: string
  /** The heading level of the title: 1 in `auth`, where it is the page's heading. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  /** The title, which also names the form. */
  headingLabel?: string
  /** One line under the title, such as which account to use. */
  description?: string
  emailLabel?: string
  passwordLabel?: string
  submitLabel?: string
  /** Shown when the email isn't a full address. */
  emailInvalidLabel?: string
  /** Shown when the password is empty. */
  passwordRequiredLabel?: string
  /** Shown when the handler rejects or throws, in place of its error. */
  submitErrorLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HSignInCard' })

const props = withDefaults(defineProps<SignInCardProps>(), {
  onSubmit: undefined,
  error: undefined,
  headingLevel: 1,
  headingLabel: 'Sign in',
  description: undefined,
  emailLabel: 'Email',
  passwordLabel: 'Password',
  submitLabel: 'Sign in',
  emailInvalidLabel: 'Enter a full email address, like name@example.com.',
  passwordRequiredLabel: 'Enter your password.',
  submitErrorLabel: "Couldn't sign in. Try again.",
  class: undefined,
})
const email = defineModel<string>('email', { default: '' })
defineSlots<{
  /** A link to reset the password, such as a RouterLink, beside the Password label. */
  forgotPassword?(): unknown
}>()

// The password stays in this state: it leaves the block only in the handler's payload.
const credentials = reactive({
  get email() {
    return email.value
  },
  set email(value: string) {
    email.value = value
  },
  password: '',
})

type Errors = FormError<FormErrorName<SignInCardCredentials>>[]
function check(state: SignInCardCredentials): Errors {
  const errors: Errors = []
  // The email field shows a prefilled value without its outer spaces, so the check does too.
  const address = state.email.trim()
  // Capped and built from classes that don't overlap, so a crafted address can't make it
  // backtrack: the email can come from a link.
  if (address.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(address))
    errors.push({ name: 'email', message: props.emailInvalidLabel })
  if (!state.password) errors.push({ name: 'password', message: props.passwordRequiredLabel })
  return errors
}

const headingId = `${useId()}-title`
// One owner for the alert's text: a submit and a changed `error` each overwrite it, so the latest wins.
const message = ref(props.error)
watch(
  () => props.error,
  (value) => (message.value = value),
)

async function signIn() {
  message.value = undefined
  let outcome: unknown
  try {
    outcome = await props.onSubmit?.({
      email: credentials.email.trim(),
      password: credentials.password,
    })
  } catch {
    // The error's own text may hold internals; the person gets the fixed line.
    outcome = props.submitErrorLabel
  }
  // Only a non-empty string is a message: a handler may hand back whatever its call resolved to.
  if (typeof outcome === 'string' && outcome) message.value = outcome
}
function invalid() {
  message.value = undefined
}
</script>

<template>
  <Card data-slot="sign-in-card" :class="cn('min-w-0', props.class)">
    <CardHeader>
      <CardTitle :id="headingId" :as="`h${props.headingLevel}`" class="wrap-anywhere">
        {{ props.headingLabel }}
      </CardTitle>
      <CardDescription v-if="props.description" class="wrap-anywhere">
        {{ props.description }}
      </CardDescription>
    </CardHeader>
    <CardContent>
      <Form
        v-slot="{ loading }"
        :state="credentials"
        :validate="check"
        :aria-labelledby="headingId"
        novalidate
        @submit="signIn"
        @error="invalid"
      >
        <Alert v-if="message" variant="danger" class="wrap-anywhere">
          <AlertDescription>{{ message }}</AlertDescription>
        </Alert>
        <FormField name="email">
          <FormLabel required>{{ props.emailLabel }}</FormLabel>
          <Input
            v-model="credentials.email"
            type="email"
            autocomplete="username"
            aria-required="true"
          />
          <FormMessage />
        </FormField>
        <FormField name="password">
          <div class="flex flex-wrap items-baseline justify-between gap-gap-sm">
            <FormLabel required>{{ props.passwordLabel }}</FormLabel>
            <slot name="forgotPassword" />
          </div>
          <Input
            v-model="credentials.password"
            type="password"
            autocomplete="current-password"
            aria-required="true"
          />
          <FormMessage />
        </FormField>
        <Button type="submit" variant="primary" class="w-full" :loading="loading">
          {{ props.submitLabel }}
        </Button>
      </Form>
    </CardContent>
  </Card>
</template>
