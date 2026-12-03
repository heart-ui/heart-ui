<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { useAttrs, useId } from 'vue'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils/utils'

interface FormSectionProps {
  /** Names the group of fields. */
  title: string
  /** One or two lines on what the fields are for; screen readers read it with the group. */
  description?: string
  /** The heading level of the title. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  class?: ClassValue
}

defineOptions({ name: 'HFormSection', inheritAttrs: false })

const props = withDefaults(defineProps<FormSectionProps>(), {
  description: undefined,
  headingLevel: 2,
  class: undefined,
})
const slots = defineSlots<{
  /** The fields, one column. */
  default?(): unknown
  /** The section's own actions, such as its save button, the primary one last. */
  footer?(): unknown
}>()

const id = useId()
const headingId = `${id}-title`
const descriptionId = `${id}-description`
// A caller's own label or description ids join the section's rather than replace them.
const attrs = useAttrs()
const join = (own: unknown, ids: string | undefined) =>
  [own, ids].filter(Boolean).join(' ') || undefined
</script>

<template>
  <!-- A group rather than a region: screen readers name it as focus enters one of its fields,
       as with a fieldset, without a landmark per section. -->
  <Card
    v-bind="attrs"
    role="group"
    :aria-labelledby="join(attrs['aria-labelledby'], headingId)"
    :aria-describedby="
      join(attrs['aria-describedby'], props.description ? descriptionId : undefined)
    "
    data-slot="form-section"
    :class="cn('min-w-0', props.class)"
  >
    <CardHeader class="min-w-0">
      <CardTitle
        :id="headingId"
        :as="`h${props.headingLevel}`"
        data-slot="form-section-title"
        class="wrap-break-word"
      >
        {{ props.title }}
      </CardTitle>
      <CardDescription
        v-if="props.description"
        :id="descriptionId"
        data-slot="form-section-description"
        class="wrap-break-word"
      >
        {{ props.description }}
      </CardDescription>
    </CardHeader>

    <CardContent
      v-if="slots.default"
      data-slot="form-section-fields"
      class="flex min-w-0 flex-col gap-gap-lg"
    >
      <slot />
    </CardContent>

    <CardFooter
      v-if="slots.footer"
      data-slot="form-section-footer"
      class="min-w-0 justify-end gap-gap-md"
    >
      <slot name="footer" />
    </CardFooter>
  </Card>
</template>
