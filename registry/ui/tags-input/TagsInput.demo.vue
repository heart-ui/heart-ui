<script setup lang="ts">
import { ref } from 'vue'
import { Label } from '@/components/ui/label'
import { TagsInput } from '.'

const topics = ref(['design', 'research', 'accessibility'])
const recipients = ref<string[]>([])
const labels = ref(['bug', 'needs review', 'customer reported', 'billing', 'mobile', 'ios'])
const skills = ref(['Vue', 'TypeScript', 'Testing'])
const refused = ref('')
</script>

<template>
  <div class="flex max-w-content-narrow flex-col gap-gap-lg p-4">
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-topics">Topics</Label>
      <TagsInput id="demo-topics" v-model="topics" placeholder="Add a topic" />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-recipients">Recipients</Label>
      <TagsInput
        id="demo-recipients"
        v-model="recipients"
        placeholder="Add an email address"
        aria-describedby="demo-recipients-hint"
      />
      <span id="demo-recipients-hint" class="text-sm text-muted-foreground">
        Press Enter or type a comma after each address.
      </span>
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-labels">Labels</Label>
      <TagsInput id="demo-labels" v-model="labels" />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-skills">Skills (three at most)</Label>
      <TagsInput
        id="demo-skills"
        v-model="skills"
        :max="3"
        :aria-describedby="refused ? 'demo-skills-error' : undefined"
        @invalid="refused = `${$event} wasn't added: three skills at most.`"
      />
      <span v-if="refused" id="demo-skills-error" class="text-sm text-danger-subtle-foreground">{{
        refused
      }}</span>
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-required">Keywords</Label>
      <TagsInput
        id="demo-required"
        :model-value="[]"
        invalid
        placeholder="Add at least one keyword"
      />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-imported">Imported tags</Label>
      <TagsInput id="demo-imported" :model-value="['q3', 'renewal']" readonly />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <Label for="demo-locked">Owners (locked)</Label>
      <TagsInput id="demo-locked" :model-value="['finance', 'legal']" disabled />
    </div>
    <div class="flex flex-col gap-gap-sm">
      <TagsInput :model-value="['small']" size="sm" aria-label="Small" />
      <TagsInput :model-value="['medium']" aria-label="Medium" />
      <TagsInput :model-value="['large']" size="lg" aria-label="Large" />
    </div>
  </div>
</template>
