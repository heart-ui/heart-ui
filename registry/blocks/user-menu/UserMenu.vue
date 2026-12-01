<script setup lang="ts">
import type { ClassValue } from 'clsx'
import { computed, inject, useAttrs } from 'vue'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { sidebarKey } from '@/components/ui/sidebar/context'
import { Icon } from '@/lib/icon'
import { cn } from '@/lib/utils/utils'
import type { UserMenuLink, UserMenuUser } from './user-menu'

interface UserMenuProps {
  user: UserMenuUser
  /** Account pages, in order, above sign out. */
  links?: UserMenuLink[]
  /** `topbar`: the avatar alone. `sidebar`: a full-width row with the name and email. */
  placement?: 'topbar' | 'sidebar'
  /** The last item's text. */
  signOutLabel?: string
  class?: ClassValue
}

// The root renders no element of its own, so attributes go to the trigger, the one in-flow element.
// All but `id`: Reka names the menu by its own trigger id, which a caller's would replace.
defineOptions({ name: 'HUserMenu', inheritAttrs: false })
const attrs = useAttrs()
// Not computed: the attrs object isn't reactive, so it is read on each render.
const triggerAttrs = () =>
  Object.fromEntries(Object.entries(attrs).filter(([name]) => name !== 'id'))

const props = withDefaults(defineProps<UserMenuProps>(), {
  links: () => [],
  placement: 'topbar',
  signOutLabel: 'Sign out',
  class: undefined,
})
const emit = defineEmits<{ signOut: [] }>()
const slots = defineSlots<{
  /** An account page's link, such as a RouterLink, in the menu. */
  link?(props: { link: UserMenuLink }): unknown
}>()

// The first letter or digit of the first and last words that hold one, leaving out a bracketed
// note after the name, such as pronouns. A letter is its whole grapheme, accents and all, composed
// after upper-casing; upper-cased without the runtime's locale, so the server and the browser
// agree; a letter that upper-cases to two ('ß' to 'SS') keeps the first.
const graphemes = (text: string) =>
  [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map(
    ({ segment }) => segment,
  )
const initials = computed(() => {
  if (props.user.initials) return props.user.initials
  const words = props.user.name
    .trim()
    .normalize('NFC')
    .replace(/\s[([{][^)\]}]*[)\]}]/gu, ' ')
    .split(/\s+/)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+/u, ''))
    .filter(Boolean)
  const first = (word?: string) =>
    word ? graphemes(graphemes(word)[0]!.toUpperCase().normalize('NFC'))[0]! : ''
  return first(words[0]) + (words.length > 1 ? first(words.at(-1)) : '')
})
const sidebar = computed(() => props.placement === 'sidebar')
// A long name or email wraps inside the menu, which never grows past the room beside its trigger.
// An inline style, as dropdown-menu.md advises for its height cap: a class would be an arbitrary value.
const contentStyle = { maxWidth: 'var(--reka-dropdown-menu-content-available-width)' }

// In the sidebar's drawer below 768 px, choosing an item closes the drawer, as a SidebarItem does;
// a page opened elsewhere (a modified or non-primary click, or a link with its own target) leaves
// it. Reka's select event doesn't
// carry the click, so a capture listener, which runs first, reads it.
const sidebarContext = inject(sidebarKey, undefined)
let elsewhere = false
const clicked = (event: MouseEvent) => {
  const target = (event.target as Element | null)?.closest('a')?.target ?? ''
  elsewhere =
    event.button !== 0 ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey ||
    !['', '_self'].includes(target)
}
const chose = () => {
  if (sidebarContext?.drawer && !elsewhere) sidebarContext.close()
  elsewhere = false
}
function signOut() {
  chose()
  emit('signOut')
}
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button
        v-bind="triggerAttrs()"
        variant="ghost"
        data-slot="user-menu-trigger"
        :class="
          cn(
            sidebar
              ? [
                  'h-auto min-h-control-md w-full min-w-0 justify-start px-control-px-sm py-1 text-start',
                  'group-state-closed/sidebar:justify-center-safe group-state-closed/sidebar:px-0',
                  // Button wraps its content in one span; it fills the row so the text can truncate.
                  '*:w-full *:min-w-0 group-state-closed/sidebar:*:justify-center-safe',
                ]
              : 'size-control-md rounded-full p-0',
            props.class,
          )
        "
      >
        <Avatar aria-hidden="true" :size="sidebar ? 'sm' : 'md'">
          <AvatarImage v-if="props.user.avatarUrl" :src="props.user.avatarUrl" alt="" />
          <AvatarFallback>{{ initials }}</AvatarFallback>
        </Avatar>
        <span v-if="!sidebar" class="sr-only">{{ props.user.name }}</span>
        <template v-else>
          <span class="flex min-w-0 flex-1 flex-col group-state-closed/sidebar:sr-only">
            <span class="truncate">{{ props.user.name }}</span>
            <!-- The trigger is named by the name alone; the menu's header carries the email. -->
            <span
              v-if="props.user.email"
              aria-hidden="true"
              class="truncate text-xs font-normal text-muted-foreground"
            >
              {{ props.user.email }}
            </span>
          </span>
          <Icon
            name="chevron-up"
            aria-hidden="true"
            class="size-4 shrink-0 text-muted-foreground group-state-closed/sidebar:hidden"
          />
        </template>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent :align="sidebar ? 'start' : 'end'" :style="contentStyle">
      <!-- In both placements: a collapsed rail shows only the avatar. -->
      <DropdownMenuLabel class="flex flex-col ps-control-px-sm wrap-anywhere">
        <span class="text-sm text-foreground">{{ props.user.name }}</span>
        <span v-if="props.user.email" class="font-normal">{{ props.user.email }}</span>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <template v-for="(link, at) in props.links" :key="at">
        <DropdownMenuItem
          v-if="slots.link"
          as-child
          class="ps-control-px-sm wrap-anywhere"
          @click.capture="clicked"
          @select="chose"
        >
          <slot name="link" :link="link" />
        </DropdownMenuItem>
        <DropdownMenuItem
          v-else
          as-child
          class="ps-control-px-sm wrap-anywhere"
          @click.capture="clicked"
          @select="chose"
        >
          <a :href="link.href">{{ link.label }}</a>
        </DropdownMenuItem>
      </template>
      <DropdownMenuSeparator v-if="props.links.length" />
      <DropdownMenuItem class="ps-control-px-sm" @select="signOut">
        {{ props.signOutLabel }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
