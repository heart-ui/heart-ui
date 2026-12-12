<script setup lang="ts">
import { ref } from 'vue'
import { Slider } from '.'

const volume = ref(40)
const price = ref<[number, number]>([120, 380])
const bass = ref(0)
const treble = ref(100)
const age = ref<[number, number]>([30, 30])
const brightness = ref(70)
</script>

<template>
  <div class="flex max-w-content-narrow flex-col gap-gap-lg p-4">
    <div class="flex flex-col gap-gap-sm">
      <div class="flex items-center justify-between text-sm">
        <span id="volume-label" class="font-medium text-foreground">Volume</span>
        <span class="text-muted-foreground">{{ volume }}%</span>
      </div>
      <Slider v-model="volume" aria-labelledby="volume-label" />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <div class="flex items-center justify-between text-sm">
        <span id="price-label" class="font-medium text-foreground">Price</span>
        <span class="text-muted-foreground">${{ price[0] }} to ${{ price[1] }}</span>
      </div>
      <Slider
        v-model="price"
        :max="500"
        :step="10"
        aria-labelledby="price-label"
        start-label="Lowest price"
        end-label="Highest price"
      />
    </div>
    <div class="grid grid-cols-2 gap-gap-lg">
      <div class="flex flex-col gap-gap-sm">
        <div class="flex items-center justify-between text-sm">
          <span id="bass-label" class="font-medium text-foreground">Bass</span>
          <span class="text-muted-foreground">{{ bass }}</span>
        </div>
        <Slider v-model="bass" aria-labelledby="bass-label" />
      </div>
      <div class="flex flex-col gap-gap-sm">
        <div class="flex items-center justify-between text-sm">
          <span id="treble-label" class="font-medium text-foreground">Treble</span>
          <span class="text-muted-foreground">{{ treble }}</span>
        </div>
        <Slider v-model="treble" aria-labelledby="treble-label" />
      </div>
    </div>
    <div class="flex flex-col gap-gap-sm">
      <div class="flex items-center justify-between text-sm">
        <span id="age-label" class="font-medium text-foreground">Age</span>
        <span class="text-muted-foreground">{{ age[0] }} to {{ age[1] }}</span>
      </div>
      <Slider
        v-model="age"
        :min="18"
        :max="80"
        aria-labelledby="age-label"
        start-label="Youngest"
        end-label="Oldest"
      />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <span id="speed-label" class="text-sm font-medium text-muted-foreground">
        Playback speed (locked during export)
      </span>
      <Slider :model-value="50" disabled aria-labelledby="speed-label" />
    </div>
    <div class="flex flex-col items-start gap-gap-sm">
      <div class="flex items-center gap-gap-sm text-sm">
        <span id="brightness-label" class="font-medium text-foreground">Brightness</span>
        <span class="text-muted-foreground">{{ brightness }}%</span>
      </div>
      <Slider v-model="brightness" orientation="vertical" aria-labelledby="brightness-label" />
    </div>
  </div>
</template>
