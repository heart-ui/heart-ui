<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils/utils'

interface SkeletonPageProps {
  /** The layout the page loads into: `list-filters`, `detail-page`, `dashboard` or `form-page`. */
  variant?: 'list' | 'detail' | 'dashboard' | 'form'
  /** What screen readers hear while the page loads. */
  loadingLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HSkeletonPage' })

const props = withDefaults(defineProps<SkeletonPageProps>(), {
  variant: 'list',
  loadingLabel: 'Loading',
  class: undefined,
})

// A live region inserted with its text already set is often not announced: it mounts empty and
// is filled after a painted frame.
const painted = ref(false)
let frame = 0
onMounted(() => {
  frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      painted.value = true
    })
  })
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
const said = computed(() => (painted.value ? props.loadingLabel : ''))
</script>

<template>
  <!-- `relative` keeps the status's sr-only text inside the block, so it never grows a scroller.
       `form-page` caps the whole page, header included. -->
  <div
    data-slot="skeleton-page"
    :class="
      cn(
        'relative flex min-w-0 flex-col gap-section-gap',
        props.variant === 'form' && 'w-full max-w-content-narrow',
        props.class,
      )
    "
  >
    <span role="status" class="sr-only">{{ said }}</span>
    <div data-slot="skeleton-page-header" class="flex min-w-0 flex-col gap-gap-sm">
      <Skeleton class="h-lh w-1/3 text-2xl" />
      <Skeleton class="h-lh w-1/2 text-sm" />
    </div>

    <div
      v-if="props.variant === 'list'"
      data-slot="skeleton-page-content"
      data-variant="list"
      class="flex min-w-0 flex-col gap-gap-md"
    >
      <div data-slot="skeleton-page-filters" class="flex">
        <Skeleton class="h-control-md w-full md:max-w-sm" />
      </div>
      <!-- `table`'s shape: its caption, then rows as tall as its cells, header first. -->
      <div class="flex flex-col">
        <div class="pb-gap-sm text-sm"><Skeleton class="h-lh w-1/4" /></div>
        <div
          v-for="row in 7"
          :key="row"
          data-slot="skeleton-page-row"
          :class="
            cn(
              'grid h-control-md grid-cols-4 items-center gap-gap-md border-b border-border px-control-px-md text-sm last:border-b-0',
              row === 1 && 'bg-surface-sunken',
            )
          "
        >
          <Skeleton v-for="column in 4" :key="column" class="h-lh" />
        </div>
      </div>
    </div>

    <div
      v-else-if="props.variant === 'form'"
      data-slot="skeleton-page-content"
      data-variant="form"
      class="flex min-w-0 flex-col gap-section-gap"
    >
      <div class="flex flex-col gap-gap-lg">
        <div
          v-for="field in 4"
          :key="field"
          data-slot="skeleton-page-field"
          class="flex flex-col gap-gap-sm"
        >
          <Skeleton class="h-lh w-1/4 text-sm" />
          <Skeleton class="h-control-md w-full" />
        </div>
      </div>
      <div data-slot="skeleton-page-footer" class="flex justify-end">
        <Skeleton class="h-control-md w-1/4" />
      </div>
    </div>

    <div
      v-else
      data-slot="skeleton-page-content"
      :data-variant="props.variant"
      class="flex min-w-0 flex-col gap-section-gap"
    >
      <!-- `detail-page`'s summary: one card of the record's key fields. -->
      <Card v-if="props.variant === 'detail'" data-slot="skeleton-page-summary">
        <CardHeader>
          <Skeleton class="h-lh w-1/4 text-base leading-snug" />
        </CardHeader>
        <CardContent class="grid grid-cols-1 gap-gap-md text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="field in 4"
            :key="field"
            data-slot="skeleton-page-summary-item"
            class="flex flex-col"
          >
            <Skeleton class="h-lh w-1/3" />
            <Skeleton class="h-lh w-2/3" />
          </div>
        </CardContent>
      </Card>
      <!-- `stats-row`'s cards: label, value and change. -->
      <div v-else class="grid min-w-0 grid-cols-2 gap-gap-md lg:grid-cols-4">
        <Card v-for="card in 4" :key="card" data-slot="skeleton-page-summary-item" class="min-w-0">
          <CardHeader>
            <Skeleton class="h-lh w-1/2 text-sm" />
            <Skeleton class="h-lh w-2/3 text-2xl leading-snug" />
          </CardHeader>
          <!-- The change is a Badge: a text line plus its vertical padding. -->
          <CardContent class="flex flex-wrap items-center gap-gap-sm text-sm">
            <div class="w-1/4 py-0.5"><Skeleton class="h-lh rounded-full" /></div>
            <Skeleton class="h-lh w-1/2" />
          </CardContent>
        </Card>
      </div>
      <div class="grid min-w-0 gap-gap-lg lg:grid-cols-3">
        <Card data-slot="skeleton-page-main" class="min-w-0 lg:col-span-2">
          <CardHeader>
            <Skeleton class="h-lh w-1/3 text-base leading-snug" />
          </CardHeader>
          <CardContent class="flex flex-col">
            <div class="pb-gap-sm text-sm"><Skeleton class="h-lh w-1/4" /></div>
            <div
              v-for="row in 7"
              :key="row"
              data-slot="skeleton-page-row"
              :class="
                cn(
                  'grid h-control-md grid-cols-4 items-center gap-gap-md border-b border-border px-control-px-md text-sm last:border-b-0',
                  row === 1 && 'bg-surface-sunken',
                )
              "
            >
              <Skeleton v-for="column in 4" :key="column" class="h-lh" />
            </div>
          </CardContent>
        </Card>
        <Card data-slot="skeleton-page-aside" class="min-w-0">
          <CardHeader>
            <Skeleton class="h-lh w-1/2 text-base leading-snug" />
          </CardHeader>
          <CardContent class="flex flex-col gap-gap-md">
            <div v-for="entry in 6" :key="entry" class="flex flex-col text-sm">
              <Skeleton class="h-lh w-1/3" />
              <Skeleton class="h-lh w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>
