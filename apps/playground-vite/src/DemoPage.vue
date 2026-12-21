<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import DemoDirection from '@/components/ui/_fixtures/DemoDirection.vue'
import { demos, demoWrapper } from '../../gallery-rules'

const props = defineProps<{ name?: string; path: string; rtl?: boolean }>()

const demo = computed(() => {
  const load = props.name === undefined ? undefined : demos.get(props.name)
  return load ? defineAsyncComponent(load) : undefined
})
</script>

<template>
  <!-- A layout demo, or a block demo in app-shell, renders the page's main itself. -->
  <!-- A left-to-right page has no provider, as an app that never sets a direction. -->
  <DemoDirection v-if="demo && rtl">
    <component :is="demoWrapper(name!)">
      <component :is="demo" />
    </component>
  </DemoDirection>
  <component :is="demoWrapper(name!)" v-else-if="demo">
    <component :is="demo" />
  </component>
  <p v-else>No demo at “{{ path }}”.</p>
</template>
