<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Stepper, StepperDescription, StepperItem, StepperTitle, StepperTrigger } from '.'

const checkout = [
  { title: 'Cart', description: 'Review your items' },
  { title: 'Shipping', description: 'Address and delivery' },
  { title: 'Payment', description: 'Card or invoice' },
  { title: 'Review', description: 'Place the order' },
]
const step = ref(2)

const setup = [
  { title: 'Profile', description: 'Name and photo', completed: false, disabled: false },
  { title: 'Team', description: 'Invite your colleagues', completed: false, disabled: false },
  { title: 'Billing', description: 'Ask an admin to set it up', completed: false, disabled: true },
  { title: 'Integrations', description: 'Connected already', completed: true, disabled: false },
]
</script>

<template>
  <div class="flex max-w-content-narrow flex-col gap-gap-lg p-4">
    <div class="flex flex-col gap-gap-md">
      <Stepper v-model="step" aria-label="Checkout">
        <StepperItem v-for="(item, index) in checkout" :key="item.title" :step="index + 1">
          <StepperTrigger>
            <StepperTitle>{{ item.title }}</StepperTitle>
            <StepperDescription>{{ item.description }}</StepperDescription>
          </StepperTrigger>
        </StepperItem>
      </Stepper>
      <div class="flex gap-gap-sm">
        <Button variant="secondary" :disabled="step === 1" @click="step--">Back</Button>
        <Button variant="primary" :disabled="step === checkout.length" @click="step++">Next</Button>
      </div>
    </div>
    <Stepper orientation="vertical" :linear="false" aria-label="Workspace setup">
      <StepperItem
        v-for="(item, index) in setup"
        :key="item.title"
        :step="index + 1"
        :completed="item.completed"
        :disabled="item.disabled"
      >
        <StepperTrigger>
          <StepperTitle>{{ item.title }}</StepperTitle>
          <StepperDescription>{{ item.description }}</StepperDescription>
        </StepperTrigger>
      </StepperItem>
    </Stepper>
  </div>
</template>
