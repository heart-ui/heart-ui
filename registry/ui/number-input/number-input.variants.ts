import { cva, type VariantProps } from 'class-variance-authority'

// The box matches `input`, with the step buttons flush against its trailing edge; it clips them
// to its corners.
export const numberInputVariants = cva(
  [
    'flex w-full items-stretch overflow-hidden rounded-input border bg-background text-foreground',
    'transition-colors duration-fast',
    // The ring follows the field's own focus (data-focused), as on `input`.
    'data-focused:ring data-focused:ring-ring data-focused:ring-offset-focus data-focused:ring-offset-background',
    'data-disabled:cursor-not-allowed data-disabled:opacity-50',
    'data-readonly:bg-muted',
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

export const numberInputButtonVariants = cva([
  'inline-flex aspect-square shrink-0 items-center justify-center border-s border-border-control',
  'text-muted-foreground transition-colors duration-fast outline-hidden',
  'not-disabled:hover:bg-muted not-disabled:hover:text-foreground',
  'disabled:cursor-not-allowed disabled:text-subtle-foreground',
])

export type NumberInputVariants = VariantProps<typeof numberInputVariants>
