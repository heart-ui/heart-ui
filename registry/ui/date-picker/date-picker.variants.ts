import { cva, type VariantProps } from 'class-variance-authority'

// The box matches `input`, with the calendar button flush against its trailing edge.
export const datePickerVariants = cva(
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

export const datePickerTriggerVariants = cva([
  'ms-auto inline-flex aspect-square shrink-0 self-stretch items-center justify-center rounded-e-input',
  'border-s border-border-control text-muted-foreground transition-colors duration-fast',
  'outline-hidden focus-visible:ring focus-visible:ring-ring',
  'focus-visible:ring-offset-focus focus-visible:ring-offset-background',
  'not-disabled:hover:bg-muted not-disabled:hover:text-foreground',
  'disabled:cursor-not-allowed',
])

export type DatePickerVariants = VariantProps<typeof datePickerVariants>
