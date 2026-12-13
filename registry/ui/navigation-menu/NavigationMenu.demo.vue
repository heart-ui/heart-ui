<script setup lang="ts">
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '.'

const products = [
  { href: '#analytics', title: 'Analytics', description: 'Dashboards and reports' },
  { href: '#billing', title: 'Billing', description: 'Invoices and payment methods' },
  { href: '#integrations', title: 'Integrations', description: 'Connect the tools you use' },
]
const resources = [
  { href: '#docs', title: 'Documentation', description: 'Guides and API reference' },
  { href: '#changelog', title: 'Changelog', description: 'What changed each month' },
  { href: '#community', title: 'Community', description: 'Questions and answers' },
]
</script>

<template>
  <!-- Room below the menu, so an open panel stays inside the demo. -->
  <div class="min-h-80 p-4">
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink v-for="link in products" :key="link.href" :href="link.href">
              <span class="font-medium">{{ link.title }}</span>
              <span class="text-muted-foreground">{{ link.description }}</span>
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="resources">
          <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink v-for="link in resources" :key="link.href" :href="link.href">
              <span class="font-medium">{{ link.title }}</span>
              <span class="text-muted-foreground">{{ link.description }}</span>
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#pricing" active>Pricing</NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#blog">Blog</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  </div>
</template>
