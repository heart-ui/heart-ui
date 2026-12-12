import { cva, type VariantProps } from 'class-variance-authority'

// The box matches `input`, its start padding included, so a field's text lines up with an input's
// above it; it grows in height as tags wrap; a refused tag (data-refused) shows the
// danger border until the text changes.
export const tagsInputVariants = cva(
  [
    'flex w-full flex-wrap items-center gap-1 rounded-input border bg-background py-1 text-foreground',
    'transition-colors duration-fast',
    'data-focused:ring data-focused:ring-ring data-focused:ring-offset-focus data-focused:ring-offset-background',
    'data-disabled:cursor-not-allowed data-disabled:opacity-50',
    'data-refused:border-danger',
    // Read-only shows as on `input`; its tags turn `background` to stand out from the muted box.
    'data-readonly:bg-muted',
  ],
  {
    variants: {
      size: {
        sm: 'min-h-control-sm px-control-px-sm text-sm',
        md: 'min-h-control-md px-control-px-md text-sm',
        lg: 'min-h-control-lg px-control-px-lg text-base',
      },
      invalid: {
        true: 'border-danger',
        false:
          'border-border-control not-data-disabled:not-data-refused:hover:border-muted-foreground',
      },
    },
    defaultVariants: { size: 'md', invalid: false },
  },
)

// The tag the arrow keys chose (data-state="active") carries the focus ring, since focus stays in
// the text input.
export const tagsInputTagVariants = cva(
  [
    'inline-flex max-w-full items-center gap-0.5 rounded-sm bg-muted ps-2 text-foreground',
    'in-data-readonly:bg-background in-data-readonly:pe-2',
    'data-[state=active]:ring data-[state=active]:ring-ring',
  ],
  {
    variants: {
      size: {
        sm: 'h-5 text-xs',
        md: 'h-6 text-sm',
        lg: 'h-7 text-sm',
      },
    },
    defaultVariants: { size: 'md' },
  },
)

export type TagsInputVariants = VariantProps<typeof tagsInputVariants>
