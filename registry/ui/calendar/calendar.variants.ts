import { cva, type VariantProps } from 'class-variance-authority'

// A disabled calendar dims its days and buttons, not the root, so the month heading keeps its
// contrast. Its days aren't struck through, and its chosen day keeps an outline to stay visible.
export const calendarVariants = cva('group/calendar relative inline-flex flex-col')

// The chosen look applies to enabled days only, so a chosen disabled day still reads as disabled
// whatever order Tailwind writes the two rules in.
export const calendarDayVariants = cva([
  'relative inline-flex size-control-md items-center justify-center rounded-md text-sm text-foreground',
  'cursor-pointer transition-colors duration-fast outline-hidden select-none',
  'focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background',
  'data-outside-view:text-muted-foreground data-today:font-semibold',
  'not-data-disabled:hover:bg-muted',
  'not-data-disabled:data-selected:bg-primary not-data-disabled:data-selected:text-primary-foreground',
  'data-disabled:cursor-not-allowed data-disabled:text-muted-foreground data-disabled:line-through',
  'group-data-disabled/calendar:decoration-transparent',
  'group-data-disabled/calendar:data-selected:border group-data-disabled/calendar:data-selected:border-border-control group-data-disabled/calendar:data-selected:bg-muted',
])

export type CalendarVariants = VariantProps<typeof calendarVariants>
