<script setup lang="ts">
import { reactive } from 'vue'
import DemoStates from '../_fixtures/DemoStates.vue'
import { Auth } from '../../layouts/auth'
import { SignInCard, type SignInCardCredentials } from '.'

const emails = reactive<Record<string, string>>({
  default: '',
  error: 'ada@example.com',
  long: 'ada.lovelace-byron@basic-learning-and-educational-computing.example.org',
})
const errors: Record<string, string> = {
  error: "That email and password don't match. Check both, or reset your password.",
  long: 'Your invitation to the Basic Learning and Educational Computing Cooperative has expired. Ask one of its owners to invite you again, then sign in from the new email.',
}

// The demo signs nobody in: one address is refused, every other is accepted, after a pause a
// real request would take.
const status = reactive<Record<string, string>>({})
function signIn(state: string, { email }: SignInCardCredentials) {
  status[state] = ''
  return new Promise<string | undefined>((resolve) =>
    setTimeout(() => {
      if (email === 'locked@example.com') {
        resolve("That email and password don't match. Check both, or reset your password.")
        return
      }
      status[state] = 'Signed in.'
      resolve(undefined)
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
      <div>
        <!-- Keyed, so a state's typed password and pending submit stay with it. -->
        <SignInCard
          :key="state"
          v-model:email="emails[state]"
          :heading-label="
            state === 'long'
              ? 'Sign in to the Basic Learning and Educational Computing Cooperative'
              : undefined
          "
          :description="
            state === 'long'
              ? 'Sign in to the Basic Learning and Educational Computing Cooperative with the work email you were invited with.'
              : 'Sign in to Acme with your work email.'
          "
          :error="errors[state]"
          @submit="(credentials: SignInCardCredentials) => signIn(state, credentials)"
        >
          <template #forgotPassword>
            <a
              href="#reset-password"
              class="inline-flex min-h-control-md items-center rounded-sm text-sm underline underline-offset-4 outline-hidden focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background md:min-h-0"
            >
              Forgot password?
            </a>
          </template>
        </SignInCard>
        <p role="status" class="sr-only">
          {{ status[state] }}
        </p>
      </div>
    </DemoStates>

    <template #footer>
      <p class="text-center text-sm text-muted-foreground">
        No account?
        <a
          href="#sign-up"
          class="inline-flex min-h-control-md items-center font-medium text-foreground underline underline-offset-4 md:min-h-0"
        >
          Create one
        </a>
      </p>
    </template>
  </Auth>
</template>
