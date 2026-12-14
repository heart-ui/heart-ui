import { cva, type VariantProps } from 'class-variance-authority'
import type { DateRange } from 'reka-ui'

// The box matches `input` and `date-picker`, with the calendar button flush against its trailing edge.
export const dateRangePickerVariants = cva(
  [
    'relative flex w-full items-stretch rounded-input border bg-background text-foreground',
    'transition-colors duration-fast',
    // The ring follows a focused part (data-focused), not the button.
    'data-focused:ring data-focused:ring-ring data-focused:ring-offset-focus data-focused:ring-offset-background',
    'data-disabled:cursor-not-allowed data-disabled:opacity-50',
  ],
  {
    variants: {
      size: {
        sm: 'h-control-sm ps-control-px-sm text-sm',
        md: 'h-control-md ps-control-px-md text-sm',
        lg: 'h-control-lg ps-control-px-lg text-base',
      },
      invalid: {
        true: 'border-danger',
        false: 'border-border-control not-data-disabled:hover:border-muted-foreground',
      },
    },
    defaultVariants: { size: 'md', invalid: false },
  },
)

export const dateRangePickerTriggerVariants = cva([
  'ms-auto inline-flex aspect-square shrink-0 self-stretch items-center justify-center rounded-e-input',
  'border-s border-border-control text-muted-foreground transition-colors duration-fast',
  'outline-hidden focus-visible:ring focus-visible:ring-ring',
  'focus-visible:ring-offset-focus focus-visible:ring-offset-background',
  'not-disabled:hover:bg-muted not-disabled:hover:text-foreground',
  'disabled:cursor-not-allowed',
])

// A day as `calendar`'s. The range's ends are primary; the days between, chosen or highlighted while
// picking, join into one primary-subtle band. Each look is scoped so that no two of them, nor the
// disabled look, ever apply to the same day, whatever order Tailwind writes them in.
export const dateRangePickerDayVariants = cva([
  'relative inline-flex size-control-md items-center justify-center rounded-md text-sm text-foreground',
  'cursor-pointer transition-colors duration-fast outline-hidden select-none',
  'focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background',
  'data-outside-view:text-muted-foreground data-today:font-semibold',
  'data-disabled:cursor-not-allowed data-disabled:text-muted-foreground data-disabled:line-through',
  'not-data-disabled:not-data-selected:not-data-highlighted:hover:bg-muted',
  // Between the ends.
  'not-data-disabled:not-data-selection-start:not-data-selection-end:data-selected:rounded-none',
  'not-data-disabled:not-data-selection-start:not-data-selection-end:data-selected:bg-primary-subtle',
  'not-data-disabled:not-data-selection-start:not-data-selection-end:data-selected:text-primary-subtle-foreground',
  'not-data-disabled:not-data-selection-start:not-data-highlighted-start:not-data-highlighted-end:data-highlighted:rounded-none',
  'not-data-disabled:not-data-selection-start:not-data-highlighted-start:not-data-highlighted-end:data-highlighted:bg-primary-subtle',
  'not-data-disabled:not-data-selection-start:not-data-highlighted-start:not-data-highlighted-end:data-highlighted:text-primary-subtle-foreground',
  // The ends, squared on the side that joins the band.
  'not-data-disabled:data-selection-start:bg-primary not-data-disabled:data-selection-start:text-primary-foreground',
  'not-data-disabled:data-selection-end:bg-primary not-data-disabled:data-selection-end:text-primary-foreground',
  'not-data-disabled:data-highlighted-start:bg-primary not-data-disabled:data-highlighted-start:text-primary-foreground',
  'not-data-disabled:data-highlighted-end:bg-primary not-data-disabled:data-highlighted-end:text-primary-foreground',
  // A chosen end joins a band only once both are chosen; while picking, the highlight draws it.
  'group-data-complete/range:data-selection-start:not-data-selection-end:rounded-e-none',
  'group-data-complete/range:data-selection-end:not-data-selection-start:rounded-s-none',
  'data-highlighted-start:not-data-highlighted-end:rounded-e-none data-highlighted-end:not-data-highlighted-start:rounded-s-none',
])

export type DateRangePickerVariants = VariantProps<typeof dateRangePickerVariants>

/** A range offered as a button beside the calendar. */
export interface DateRangePreset {
  label: string
  value: DateRange
}
