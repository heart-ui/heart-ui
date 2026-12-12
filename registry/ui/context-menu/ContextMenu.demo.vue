<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Icon } from '@/lib/icon'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '.'

const starred = ref(true)
const access = ref('team')
</script>

<template>
  <div class="p-4">
    <!-- The context menu is a shortcut: the row's own button opens the same actions. -->
    <ContextMenu>
      <ContextMenuTrigger
        class="flex w-80 max-w-full items-center gap-gap-md rounded-md border border-border p-3"
      >
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium">Q3 report.pdf</p>
          <p class="text-xs text-muted-foreground">PDF, edited yesterday</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" aria-label="More actions for Q3 report.pdf">
              <Icon name="more" class="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <template #leading><Icon name="add" class="size-4" /></template>
              Duplicate
              <template #trailing>D</template>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Rename
              <template #trailing>R</template>
            </DropdownMenuItem>
            <DropdownMenuItem disabled>Export (Business plan)</DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem>Marketing</DropdownMenuItem>
                <DropdownMenuItem>Engineering</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuCheckboxItem v-model="starred">Starred</DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup v-model="access">
              <DropdownMenuLabel>Access</DropdownMenuLabel>
              <DropdownMenuRadioItem value="private">Only me</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="team">Team</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="danger">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuLabel>Q3 report.pdf</ContextMenuLabel>
        <ContextMenuItem>
          <template #leading><Icon name="add" class="size-4" /></template>
          Duplicate
          <template #trailing>D</template>
        </ContextMenuItem>
        <ContextMenuItem>
          Rename
          <template #trailing>R</template>
        </ContextMenuItem>
        <ContextMenuItem disabled>Export (Business plan)</ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>Marketing</ContextMenuItem>
            <ContextMenuItem>Engineering</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuCheckboxItem v-model="starred">Starred</ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuRadioGroup v-model="access">
          <ContextMenuLabel>Access</ContextMenuLabel>
          <ContextMenuRadioItem value="private">Only me</ContextMenuRadioItem>
          <ContextMenuRadioItem value="team">Team</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
        <ContextMenuSeparator />
        <ContextMenuItem variant="danger">Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  </div>
</template>
