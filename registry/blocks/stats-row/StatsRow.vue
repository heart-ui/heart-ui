<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { computed, onBeforeUpdate, onMounted, onUpdated, ref, useTemplateRef } from 'vue'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import type { StatsRowStat } from './stats-row'

interface StatsRowProps {
  stats?: StatsRowStat[]
  loading?: boolean
  /** The stats couldn't load: the error message and a retry button show. */
  error?: boolean
  /** Names the row's group. */
  groupLabel?: string
  /** Read by screen readers before a positive change. */
  positiveLabel?: string
  /** Read by screen readers before a negative change. */
  negativeLabel?: string
  /** Read by screen readers while loading. */
  loadingLabel?: string
  errorLabel?: string
  retryLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HStatsRow' })

const props = withDefaults(defineProps<StatsRowProps>(), {
  stats: () => [],
  loading: false,
  error: false,
  groupLabel: 'Key figures',
  positiveLabel: 'Improved',
  negativeLabel: 'Worsened',
  loadingLabel: 'Loading stats',
  errorLabel: "Stats couldn't load",
  retryLabel: 'Try again',
  class: undefined,
})
const emit = defineEmits<{ retry: [] }>()

const placeholders = computed(() => props.stats.length || 4)
// Two columns below 1024 px, then one per stat up to four; one stat fills the row.
const grid = computed(() => {
  const count = props.loading ? placeholders.value : props.stats.length
  if (count === 1) return 'grid-cols-1'
  if (count === 2) return 'grid-cols-2'
  if (count === 3) return 'grid-cols-2 lg:grid-cols-3'
  return 'grid-cols-2 lg:grid-cols-4'
})
// Below 1024 px the last of an odd number of cards would sit alone at half width.
const spans = (at: number, count: number) =>
  count > 1 && count % 2 === 1 && at === count - 1 ? 'col-span-2 lg:col-span-1' : undefined

// Good or bad news shows by an icon as well as colour, and by words for screen readers. A trend
// from untyped data that isn't one of the three is neutral.
const trends = {
  positive: { variant: 'success', icon: 'check-sm' },
  negative: { variant: 'danger', icon: 'warning' },
  neutral: { variant: 'neutral', icon: undefined },
} as const
const trendOf = (stat: StatsRowStat) =>
  stat.trend && Object.hasOwn(trends, stat.trend) ? trends[stat.trend] : trends.neutral
const trendWords = (stat: StatsRowStat) =>
  trendOf(stat) === trends.positive
    ? props.positiveLabel
    : trendOf(stat) === trends.negative
      ? props.negativeLabel
      : undefined

// "Try again" may hold focus when its choice removes it. Focus then moves to the row rather than
// to the page; the row is focusable only until focus leaves it.
const root = useTemplateRef<HTMLElement>('root')
const rootFocusable = ref(false)
// The focused element as seen from the block's own root, which may be a shadow root.
const activeIn = (node: Node) => (node.getRootNode() as Document | ShadowRoot).activeElement
let focused: Element | null = null
onBeforeUpdate(() => {
  const active = root.value && activeIn(root.value)
  focused = active && active !== root.value && root.value?.contains(active) ? active : null
})
onUpdated(() => {
  if (!focused || focused.isConnected) return
  focused = null
  const target = root.value
  if (!target) return
  rootFocusable.value = true
  // The tabindex lands with the next render; focus can't wait for it.
  target.setAttribute('tabindex', '-1')
  target.focus()
  // Focus can't land in an inert or hidden container; then nothing will blur to clear it.
  if (activeIn(target) !== target) {
    rootFocusable.value = false
    target.removeAttribute('tabindex')
  }
})
// A window switch blurs the row with focus staying on it, and focus must come back to it.
function onFocusOut(event: FocusEvent) {
  if (event.target !== root.value) return
  if (event.relatedTarget) {
    rootFocusable.value = false
    return
  }
  const row = event.currentTarget as HTMLElement
  setTimeout(() => {
    if (document.hasFocus() && activeIn(row) !== row) rootFocusable.value = false
  })
}

// A live region that reaches the accessibility tree with its text is often not announced, so the
// text follows the first frame painted with the region empty.
const mounted = ref(false)
onMounted(() => requestAnimationFrame(() => setTimeout(() => (mounted.value = true))))
</script>

<template>
  <!-- Relative: the screen-reader-only words are placed here. -->
  <div
    ref="root"
    role="group"
    :aria-label="props.groupLabel"
    data-slot="stats-row"
    :tabindex="rootFocusable ? -1 : undefined"
    :class="
      cn(
        'relative min-w-0 rounded-card outline-hidden',
        'focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background',
        props.class,
      )
    "
    @focusout="onFocusOut"
  >
    <!-- Always mounted, so screen readers announce a reload. -->
    <p role="status" data-slot="stats-row-loading" class="sr-only">
      {{ props.loading && mounted ? props.loadingLabel : '' }}
    </p>

    <!-- Shaped like a stat: label, value, change; the status above says it in words. -->
    <ul
      v-if="props.loading"
      data-slot="stats-row-skeleton"
      aria-hidden="true"
      :class="cn('grid gap-gap-md', grid)"
    >
      <Card
        v-for="card in placeholders"
        :key="card"
        as="li"
        :class="cn('min-w-0', spans(card - 1, placeholders))"
      >
        <CardHeader>
          <Skeleton class="h-lh w-1/2 text-sm" />
          <Skeleton class="h-lh w-2/3 text-2xl" />
        </CardHeader>
        <CardContent class="flex flex-wrap items-center gap-gap-sm">
          <Skeleton class="h-lh w-1/4 rounded-full text-sm" />
          <Skeleton class="h-lh w-1/2 text-sm" />
        </CardContent>
      </Card>
    </ul>

    <div v-else-if="props.error" class="flex flex-col items-start gap-gap-md">
      <Alert variant="danger" class="w-full">
        <AlertTitle>{{ props.errorLabel }}</AlertTitle>
      </Alert>
      <Button variant="outline" @click="emit('retry')">
        {{ props.retryLabel }}
      </Button>
    </div>

    <ul v-else-if="props.stats.length" :class="cn('grid gap-gap-md', grid)">
      <Card
        v-for="(stat, at) in props.stats"
        :key="stat.id"
        as="li"
        data-slot="stats-row-stat"
        :class="cn('min-w-0', spans(at, props.stats.length))"
      >
        <CardHeader>
          <CardDescription data-slot="stats-row-label" class="wrap-anywhere">
            {{ stat.label }}
          </CardDescription>
          <!-- Breaks only between words, so a figure never splits mid-number. -->
          <CardTitle
            as="p"
            data-slot="stats-row-value"
            class="text-2xl wrap-break-word tabular-nums"
          >
            {{ stat.value }}
          </CardTitle>
        </CardHeader>
        <CardContent
          v-if="stat.change || stat.description"
          class="flex min-w-0 flex-wrap items-center gap-gap-sm text-sm"
        >
          <Badge v-if="stat.change" :variant="trendOf(stat).variant">
            <template v-if="trendOf(stat).icon" #leading>
              <Icon :name="trendOf(stat).icon!" class="size-3" />
            </template>
            <span v-if="trendWords(stat)" class="sr-only">{{ `${trendWords(stat)} ` }}</span>
            {{ stat.change }}
          </Badge>
          <span
            v-if="stat.description"
            data-slot="stats-row-description"
            class="min-w-0 wrap-anywhere text-muted-foreground"
          >
            {{ stat.description }}
          </span>
        </CardContent>
      </Card>
    </ul>
  </div>
</template>
