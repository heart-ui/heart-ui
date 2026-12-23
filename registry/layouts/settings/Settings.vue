<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { usePageLandmark } from '@/lib/landmark/landmark'
import { cn } from '@/lib/utils/utils'

interface SettingsProps {
  /** Names the topics' navigation for screen readers. */
  navLabel?: string
  /** The topic's values are loading: sets `aria-busy` on the default region. */
  loading?: boolean
  /**
   * A topic with a row of cards, such as billing's plans: the nav sits above the options at
   * every width, and the options fill the row up to `content-max`.
   */
  wide?: boolean
  class?: ClassValue
}

defineOptions({ name: 'HSettings' })

const props = withDefaults(defineProps<SettingsProps>(), {
  navLabel: 'Settings',
  loading: false,
  wide: false,
  class: undefined,
})
const slots = defineSlots<{
  header?(): unknown
  nav?(): unknown
  default?(): unknown
}>()

// The page's main, unless app-shell (or a layout around this one) already renders it.
const landmark = usePageLandmark()
</script>

<template>
  <component :is="landmark" :class="cn('flex min-w-0 flex-col gap-section-gap', props.class)">
    <div v-if="slots.header" data-slot="settings-header">
      <slot name="header" />
    </div>
    <!-- From 1024 px, not 768: beside the sidebar a quarter of a 768 px window is too narrow. -->
    <div
      v-if="slots.nav || slots.default"
      :class="
        cn('grid min-w-0 gap-gap-lg', slots.nav && slots.default && !props.wide && 'lg:grid-cols-4')
      "
    >
      <nav v-if="slots.nav" data-slot="settings-nav" :aria-label="props.navLabel" class="min-w-0">
        <slot name="nav" />
      </nav>
      <div
        v-if="slots.default"
        data-slot="settings-default"
        :class="
          cn(
            'w-full min-w-0',
            props.wide ? 'max-w-content-max' : 'max-w-content-narrow',
            slots.nav && !props.wide && 'lg:col-span-3',
          )
        "
        :aria-busy="props.loading ? 'true' : undefined"
      >
        <slot />
      </div>
    </div>
  </component>
</template>
