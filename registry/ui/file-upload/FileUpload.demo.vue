<script setup lang="ts">
import { ref } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Icon } from '@/lib/icon'
import { FileUpload, FileUploadItem, FileUploadList, type FileUploadRejection } from '.'

interface Chosen {
  id: string
  name: string
  size: string
}

const files = ref<Chosen[]>([
  { id: 'c1', name: 'signed-contract.pdf', size: '240 KB' },
  { id: 'c2', name: 'company-registration-certificate-2026.pdf', size: '1.1 MB' },
])
const rejected = ref<FileUploadRejection[]>([])
let next = 0

const size = (bytes: number) =>
  bytes < 1_000_000
    ? `${Math.max(1, Math.round(bytes / 1000))} KB`
    : `${(bytes / 1_000_000).toFixed(1)} MB`

function select(chosen: File[]) {
  rejected.value = []
  files.value = [
    ...files.value,
    ...chosen.map((file) => ({ id: `n${(next += 1)}`, name: file.name, size: size(file.size) })),
  ]
}

const why = ({ file, reason }: FileUploadRejection) =>
  reason === 'type'
    ? `${file.name} isn't a PDF.`
    : reason === 'size'
      ? `${file.name} is larger than 5 MB.`
      : `${file.name} wasn't added: one file at a time.`
</script>

<template>
  <div class="flex max-w-md flex-col gap-gap-md p-4">
    <FileUpload
      accept=".pdf"
      :max-size="5_000_000"
      multiple
      @select="select"
      @reject="rejected = $event"
    />
    <Alert v-if="rejected.length" variant="danger">
      <AlertTitle>Some files weren't added</AlertTitle>
      <AlertDescription>{{ rejected.map(why).join(' ') }}</AlertDescription>
    </Alert>
    <FileUploadList>
      <FileUploadItem v-for="file in files" :key="file.id" :name="file.name" :size="file.size">
        <template #actions="{ nameId }">
          <Button
            variant="ghost"
            class="w-control-md px-0"
            :aria-labelledby="`${file.id}-remove ${nameId}`"
            @click="files = files.filter((one) => one.id !== file.id)"
          >
            <Icon name="close" class="size-4" />
            <span :id="`${file.id}-remove`" class="sr-only">Remove</span>
          </Button>
        </template>
      </FileUploadItem>
    </FileUploadList>
  </div>
</template>
