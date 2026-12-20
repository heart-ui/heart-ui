<script setup lang="ts">
// The galleries' right-to-left page, set up as an app sets one: `dir` on `html` (the gallery's
// first paint) and on Reka's ConfigProvider, which the parts read for keys and arrows.
import { ConfigProvider } from 'reka-ui'

defineOptions({ name: 'HDemoDirection' })
</script>

<template>
  <ConfigProvider dir="rtl">
    <slot />
  </ConfigProvider>
</template>
