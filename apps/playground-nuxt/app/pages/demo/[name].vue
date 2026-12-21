<script setup lang="ts">
import { computed, defineAsyncComponent, provide } from 'vue'
import DemoDirection from '@registry/ui/_fixtures/DemoDirection.vue'
import {
  demoStateKey,
  demos,
  demoWrapper,
  galleryAttrs,
  galleryState,
} from '../../../../gallery-rules'

const route = useRoute()
const name = String(route.params.name)
provide(demoStateKey, galleryState(name, route.query))
const load = demos.get(name)
if (!load) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Demo not found',
    message: `No demo named "${name}"`,
  })
}
const Demo = defineAsyncComponent(load)
// A layout demo, or a block demo in app-shell, renders the page's main itself.
const wrapper = demoWrapper(name)
// A left-to-right page has no provider, as an app that never sets a direction.
const rtl = computed(() => galleryAttrs(route.query).dir === 'rtl')
</script>

<template>
  <DemoDirection v-if="rtl">
    <component :is="wrapper"><Demo /></component>
  </DemoDirection>
  <component :is="wrapper" v-else><Demo /></component>
</template>
