<script setup lang="ts">
import { ref, useId } from 'vue'
import { Tree, TreeItem } from '.'

interface Entry {
  id: string
  name: string
  children?: Entry[]
}

const files: Entry[] = [
  {
    id: 'src',
    name: 'src',
    children: [
      {
        id: 'components',
        name: 'components',
        children: [
          { id: 'button', name: 'Button.vue' },
          { id: 'dialog', name: 'Dialog.vue' },
        ],
      },
      { id: 'app', name: 'App.vue' },
      { id: 'main', name: 'main.ts' },
    ],
  },
  { id: 'public', name: 'public', children: [{ id: 'favicon', name: 'favicon.svg' }] },
  { id: 'package', name: 'package.json' },
  { id: 'readme', name: 'README.md' },
]
const file = ref<Entry>(files[0]!.children![1]!)
const openFolders = ref(['src', 'components'])

const regions: Entry[] = [
  {
    id: 'europe',
    name: 'Europe',
    children: [
      { id: 'france', name: 'France' },
      { id: 'germany', name: 'Germany' },
      { id: 'spain', name: 'Spain' },
    ],
  },
  {
    id: 'asia',
    name: 'Asia Pacific',
    children: [
      { id: 'japan', name: 'Japan' },
      { id: 'singapore', name: 'Singapore' },
      { id: 'vietnam', name: 'Vietnam' },
    ],
  },
  { id: 'americas', name: 'Americas', children: [{ id: 'canada', name: 'Canada' }] },
]
const chosenRegions = ref<Entry[]>([regions[0]!.children![0]!, regions[1]!.children![2]!])
const openRegions = ref(['europe', 'asia'])
// Not yet served: shown, but it can't be chosen.
const unavailable = ['singapore']

const filesLabel = useId()
const regionsLabel = useId()
</script>

<template>
  <div class="grid max-w-content-narrow gap-gap-lg p-4 sm:grid-cols-2">
    <div class="flex min-w-0 flex-col gap-gap-sm">
      <p :id="filesLabel" class="text-sm font-medium">Project files</p>
      <Tree
        v-slot="{ flattenItems }"
        v-model="file"
        v-model:expanded="openFolders"
        :items="files"
        :aria-labelledby="filesLabel"
      >
        <TreeItem v-for="item in flattenItems" :key="item._id" v-bind="item.bind">
          {{ item.value.name }}
        </TreeItem>
      </Tree>
    </div>
    <div class="flex min-w-0 flex-col gap-gap-sm">
      <p :id="regionsLabel" class="text-sm font-medium">Shipping regions</p>
      <Tree
        v-slot="{ flattenItems }"
        v-model="chosenRegions"
        v-model:expanded="openRegions"
        :items="regions"
        multiple
        :aria-labelledby="regionsLabel"
      >
        <TreeItem
          v-for="item in flattenItems"
          :key="item._id"
          v-bind="item.bind"
          :disabled="unavailable.includes(item.value.id)"
        >
          {{ item.value.name }}
        </TreeItem>
      </Tree>
    </div>
  </div>
</template>
