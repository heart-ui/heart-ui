import { cva, type VariantProps } from 'class-variance-authority'

export const commandVariants = cva([
  'flex min-h-0 w-full flex-col overflow-hidden rounded-lg border border-border bg-surface-raised text-foreground shadow-md',
  // Focus stays in the field, whose own outline is hidden, so the palette shows it.
  'focus-within:ring focus-within:ring-ring focus-within:ring-offset-focus focus-within:ring-offset-background',
])

export const commandItemVariants = cva([
  'relative flex cursor-default items-center gap-gap-sm rounded-sm px-control-px-md py-1.5 text-sm outline-hidden select-none',
  // The highlight is scoped to enabled items, so a disabled one never looks active. `muted` equals
  // `surface-raised` in dark mode, so the fill is a step stronger.
  'not-data-disabled:data-highlighted:bg-muted-hover',
  'data-disabled:cursor-not-allowed data-disabled:text-disabled-foreground',
])

export type CommandVariants = VariantProps<typeof commandVariants>
