<script setup lang="ts">
import { inject, ref } from 'vue'
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Icon } from '@/lib/icon'
import DemoStates from '../_fixtures/DemoStates.vue'
import { demoStateKey, type DemoState, type ProvidedDemoState } from '../_fixtures/demo-state'
import { customers } from '../_fixtures'
import { AppShell } from '../../layouts/app-shell'
import { UserMenu, type UserMenuLink, type UserMenuUser } from '.'

// The demo is a screen: the menu in the sidebar's footer, and in the topbar below 768 px, where
// the sidebar is a drawer. The state switch sits in the page, inside the shell's main, so the
// state is read here for the sidebar and topbar too.
const customer = customers[0]!
const collapsed = ref(false)
const signedOut = ref(false)
const provided = inject<ProvidedDemoState>(demoStateKey, { state: undefined, states: ['default'] })
const state = ref<DemoState>(provided.states.find((name) => name === provided.state) ?? 'default')
function pick(next: DemoState) {
  state.value = next
  signedOut.value = false
}

const user: UserMenuUser = { name: customer.name, email: customer.email }
const longUser: UserMenuUser = {
  name: `${customer.name} of ${customer.company} International Holdings`,
  email: `${customer.email.split('@')[0]}.billing-and-accounts@international-holdings.example`,
}
const links: UserMenuLink[] = [
  { label: 'Profile', href: '#profile' },
  { label: 'Account settings', href: '#settings' },
]
</script>

<template>
  <AppShell v-model:collapsed="collapsed">
    <template #sidebar>
      <SidebarHeader>
        <span class="truncate font-semibold">Acme</span>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup heading="Sales">
          <SidebarItem href="#orders" active>
            <template #leading><Icon name="receipt" class="size-4 shrink-0" /></template>
            Orders
          </SidebarItem>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <UserMenu
          :user="state === 'long' ? longUser : user"
          :links="links"
          placement="sidebar"
          @sign-out="signedOut = true"
        />
      </SidebarFooter>
    </template>
    <template #topbar>
      <span class="min-w-0 flex-1 truncate font-medium">Orders</span>
      <UserMenu
        class="md:hidden"
        :user="state === 'long' ? longUser : user"
        :links="links"
        @sign-out="signedOut = true"
      />
    </template>
    <DemoStates @change="pick" />
    <p role="status" class="text-sm">{{ signedOut ? 'You chose sign out.' : '' }}</p>
  </AppShell>
</template>
