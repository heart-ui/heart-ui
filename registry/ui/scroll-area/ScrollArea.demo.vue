<script setup lang="ts">
import { ScrollArea } from '.'

const releases = [
  { version: '2.4.0', note: 'Saved views can be shared with a link.' },
  { version: '2.3.2', note: 'Exports keep the column order you set.' },
  { version: '2.3.1', note: 'Fixed totals on invoices with credits.' },
  { version: '2.3.0', note: 'Bulk edit for tags and owners.' },
  { version: '2.2.4', note: 'Faster search across archived projects.' },
  { version: '2.2.3', note: 'Calendar sync retries after a timeout.' },
  { version: '2.2.2', note: 'Clearer errors when an import fails.' },
  { version: '2.2.1', note: 'Two-step sign-in for every workspace.' },
  { version: '2.2.0', note: 'Comments support mentions.' },
  { version: '2.1.0', note: 'Dark mode follows the system setting.' },
] as const

const members = [
  'Ana Souza',
  'Bilal Khan',
  'Chen Wei',
  'Dara Okafor',
  'Elif Yilmaz',
  'Farah Haddad',
  'Goran Petrov',
  'Hana Sato',
  'Ivan Novak',
  'Jun Park',
] as const

const log = [
  '09:00:02 deploy started for web-frontend on production, commit 4f1c2ad, triggered by Ana Souza from the release dashboard after the change freeze lifted',
  '09:00:15 build cache restored from the previous release, 1,284 files unchanged and 37 rebuilt, including the shared design tokens and icon sprites',
  '09:01:40 tests passed: 412 unit, 96 browser, 18 end to end across three regions, with two retried after a timeout in the browser pool',
  '09:02:05 image pushed to the registry and signed with the release key',
  '09:02:31 canary at 5% in eu-west, error rate steady at 0.02% over five minutes',
  '09:07:44 canary promoted to 50% in eu-west and us-east, latency within budget',
  '09:12:10 rollout complete in every region, old instances drained in 3 minutes',
  '09:12:12 deploy finished, release notes published to the changelog',
] as const
</script>

<template>
  <div class="flex max-w-content-narrow flex-col gap-gap-lg p-4">
    <section class="flex flex-col gap-gap-sm">
      <h2 id="releases-heading" class="text-sm font-medium text-foreground">Release notes</h2>
      <ScrollArea class="h-48 rounded-md border border-border" aria-labelledby="releases-heading">
        <ul class="flex flex-col gap-gap-sm p-4 pe-gap-md text-sm">
          <li v-for="release in releases" :key="release.version" class="flex flex-col">
            <span class="font-medium text-foreground">{{ release.version }}</span>
            <span class="text-muted-foreground">{{ release.note }}</span>
          </li>
        </ul>
      </ScrollArea>
    </section>
    <section class="flex flex-col gap-gap-sm">
      <h2 id="members-heading" class="text-sm font-medium text-foreground">Team members</h2>
      <ScrollArea
        orientation="horizontal"
        class="rounded-md border border-border"
        aria-labelledby="members-heading"
      >
        <ul class="flex w-max gap-gap-sm p-4 pb-gap-md text-sm">
          <li
            v-for="member in members"
            :key="member"
            class="rounded-md bg-muted px-control-px-md py-1 whitespace-nowrap text-foreground"
          >
            {{ member }}
          </li>
        </ul>
      </ScrollArea>
    </section>
    <section class="flex flex-col gap-gap-sm">
      <h2 id="log-heading" class="text-sm font-medium text-foreground">Deploy log</h2>
      <ScrollArea
        orientation="both"
        class="max-h-40 rounded-md border border-border"
        aria-labelledby="log-heading"
      >
        <ol class="flex w-max flex-col gap-1 p-4 pe-gap-md pb-gap-md font-mono text-xs">
          <li v-for="line in log" :key="line" class="whitespace-nowrap text-muted-foreground">
            {{ line }}
          </li>
        </ol>
      </ScrollArea>
    </section>
  </div>
</template>
