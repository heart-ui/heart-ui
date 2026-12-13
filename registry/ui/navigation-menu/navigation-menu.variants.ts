import type { InjectionKey } from 'vue'

// A top-level link looks like a trigger, so the row reads as one set of controls.
export const navigationMenuControlClasses = [
  'inline-flex h-control-md items-center gap-1 rounded-md px-control-px-md text-sm text-muted-foreground outline-hidden',
  'transition-colors duration-fast not-disabled:hover:bg-muted not-disabled:hover:text-foreground',
  'state-open:bg-muted state-open:text-foreground',
  'focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background',
  'disabled:cursor-not-allowed disabled:text-disabled-foreground',
]

// Set by a panel, so a link inside it lays out as a block row.
export const navigationMenuPanelKey: InjectionKey<true> = Symbol('navigation-menu-panel')
