<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { computed, nextTick, useId, useTemplateRef } from 'vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { cn } from '@/lib/utils/utils'
import type { FilterBarFilter } from './filter-bar'

interface FilterBarProps {
  filters?: FilterBarFilter[]
  /** Names the search field, and is its placeholder. */
  searchLabel?: string
  /** The popover button's text past four filters. */
  filtersLabel?: string
  /** The option that unsets a filter. */
  anyLabel?: string
  clearLabel?: string
  /** Read after the Filters button's count: "Filters 2 set". */
  setLabel?: string
  class?: ClassValue
}

defineOptions({ name: 'HFilterBar' })

const props = withDefaults(defineProps<FilterBarProps>(), {
  filters: () => [],
  searchLabel: 'Search',
  filtersLabel: 'Filters',
  anyLabel: 'Any',
  clearLabel: 'Clear filters',
  setLabel: 'set',
  class: undefined,
})
const search = defineModel<string>('search', { default: '' })
const values = defineModel<Record<string, string>>('values', { default: () => ({}) })

// Reka refuses an item whose value is '', the value that shows the placeholder, so "Any" has its
// own value; choosing it removes the filter's key.
const any = '\u0000any'
const collapsed = computed(() => props.filters.length > 4)
const setCount = computed(() => props.filters.filter((filter) => values.value[filter.id]).length)
// Any key counts, even one the bar doesn't list (restored from a URL before the filters load):
// the data is filtered by it, so it must stay clearable.
const active = computed(() => search.value !== '' || Object.values(values.value).some(Boolean))

function pick(id: string, value: unknown) {
  const next = { ...values.value }
  if (typeof value === 'string' && value !== any) next[id] = value
  else delete next[id]
  values.value = next
}

const id = useId()
const fieldId = (filter: FilterBarFilter) => `${id}-${filter.id}`

const rootRef = useTemplateRef<HTMLElement>('rootRef')
// "Clear filters" goes away once chosen; focus that was on it moves to the search field.
function clear(event: MouseEvent) {
  const hadFocus = event.currentTarget === document.activeElement
  search.value = ''
  values.value = {}
  if (!hadFocus) return
  void nextTick(() =>
    rootRef.value?.querySelector<HTMLInputElement>('[data-slot="filter-bar-search"]')?.focus(),
  )
}
</script>

<template>
  <div
    ref="rootRef"
    role="search"
    data-slot="filter-bar"
    :class="cn('flex w-full min-w-0 flex-wrap items-center gap-gap-sm', props.class)"
  >
    <Input
      v-model="search"
      type="search"
      data-slot="filter-bar-search"
      :aria-label="props.searchLabel"
      :placeholder="props.searchLabel"
      class="w-full min-w-0 md:w-auto md:max-w-sm md:grow"
    />
    <Popover v-if="collapsed">
      <PopoverTrigger as-child>
        <Button variant="outline" class="max-w-full *:min-w-0">
          <span class="min-w-0 truncate">{{ props.filtersLabel }}</span>
          <Badge v-if="setCount > 0"
            >{{ setCount }}<span class="sr-only"> {{ props.setLabel }}</span></Badge
          >
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" class="flex flex-col gap-gap-md">
        <div v-for="filter in props.filters" :key="filter.id" class="flex flex-col gap-gap-sm">
          <Label :for="fieldId(filter)">{{ filter.label }}</Label>
          <Select
            :model-value="values[filter.id] ?? ''"
            @update:model-value="pick(filter.id, $event)"
          >
            <SelectTrigger :id="fieldId(filter)" :placeholder="props.anyLabel" class="w-full" />
            <SelectContent>
              <SelectItem :value="any">{{ props.anyLabel }}</SelectItem>
              <SelectItem
                v-for="option in filter.options"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </PopoverContent>
    </Popover>
    <template v-else>
      <!-- A visible label, not a placeholder: a chosen value replaces the placeholder. -->
      <div
        v-for="filter in props.filters"
        :key="filter.id"
        class="flex min-w-0 flex-col gap-gap-sm max-md:w-full md:flex-row md:items-center"
      >
        <Label :for="fieldId(filter)" class="min-w-0 wrap-break-word">{{ filter.label }}</Label>
        <Select
          :model-value="values[filter.id] ?? ''"
          @update:model-value="pick(filter.id, $event)"
        >
          <SelectTrigger
            :id="fieldId(filter)"
            :placeholder="props.anyLabel"
            class="w-full min-w-0 md:w-auto md:max-w-xs"
          />
          <SelectContent>
            <SelectItem :value="any">{{ props.anyLabel }}</SelectItem>
            <SelectItem v-for="option in filter.options" :key="option.value" :value="option.value">
              {{ option.label }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </template>
    <Button v-if="active" variant="ghost" class="max-w-full *:min-w-0" @click="clear">
      <span class="min-w-0 truncate">{{ props.clearLabel }}</span>
    </Button>
  </div>
</template>
