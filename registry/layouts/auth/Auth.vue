<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { providePageLandmark } from '@/lib/landmark/landmark'
import { cn } from '@/lib/utils/utils'

interface AuthProps {
  class?: ClassValue
}

defineOptions({ name: 'HAuth' })

const props = withDefaults(defineProps<AuthProps>(), { class: undefined })
const slots = defineSlots<{
  brand?(): unknown
  default?(): unknown
  footer?(): unknown
}>()
// Auth renders the page's main, so a content layout in its default region renders none.
providePageLandmark()
</script>

<template>
  <!-- A signed-out screen has no app-shell, so this renders the page's landmarks itself. -->
  <div
    data-slot="auth"
    :class="
      cn(
        'flex min-h-dvh flex-col items-center bg-background px-page-px py-section-gap text-foreground',
        props.class,
      )
    "
  >
    <!-- my-auto centers the column when it fits; once taller than the screen it collapses to 0,
         so the column starts at the top instead of losing its top edge. -->
    <div class="my-auto flex w-full max-w-sm min-w-0 flex-col gap-section-gap">
      <header v-if="slots.brand" data-slot="auth-brand">
        <slot name="brand" />
      </header>
      <main data-slot="auth-default" class="min-w-0">
        <slot />
      </main>
      <footer v-if="slots.footer" data-slot="auth-footer">
        <slot name="footer" />
      </footer>
    </div>
  </div>
</template>
