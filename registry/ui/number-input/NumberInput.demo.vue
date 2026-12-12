<script setup lang="ts">
import { ref } from 'vue'
import { Label } from '@/components/ui/label'
import { NumberInput } from '.'

const seats = ref(4)
const price = ref(1249.5)
const discount = ref(0.15)
const guests = ref(10)
const weight = ref<number>()
</script>

<template>
  <div class="grid max-w-content-narrow grid-cols-2 gap-gap-lg p-4">
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-seats">Seats</Label>
      <NumberInput id="demo-seats" v-model="seats" :min="1" :max="50" />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-price">Price</Label>
      <NumberInput
        id="demo-price"
        v-model="price"
        :min="0"
        :step="0.5"
        :format-options="{ style: 'currency', currency: 'USD' }"
      />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-discount">Discount</Label>
      <NumberInput
        id="demo-discount"
        v-model="discount"
        :min="0"
        :max="1"
        :step="0.05"
        :format-options="{ style: 'percent' }"
      />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-guests">Guests (at the limit)</Label>
      <NumberInput id="demo-guests" v-model="guests" :min="1" :max="10" />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-weight">Weight in kg</Label>
      <NumberInput id="demo-weight" v-model="weight" :min="0" placeholder="Not weighed yet" />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-quantity">Quantity</Label>
      <NumberInput
        id="demo-quantity"
        :model-value="0"
        :min="1"
        invalid
        aria-describedby="demo-quantity-error"
      />
      <span id="demo-quantity-error" class="text-sm text-danger-subtle-foreground"
        >Order at least one.</span
      >
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-locked">Batch size (locked)</Label>
      <NumberInput id="demo-locked" :model-value="25" disabled />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-readonly">Stock on hand</Label>
      <NumberInput id="demo-readonly" :model-value="128" readonly />
    </div>
    <div class="col-span-2 flex items-end gap-gap-md">
      <NumberInput :model-value="1" size="sm" aria-label="Small" />
      <NumberInput :model-value="2" aria-label="Medium" />
      <NumberInput :model-value="3" size="lg" aria-label="Large" />
    </div>
  </div>
</template>
