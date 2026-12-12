import { cva, type VariantProps } from 'class-variance-authority'

export const stepperVariants = cva('flex', {
  variants: {
    orientation: {
      horizontal: 'w-full items-start gap-gap-sm',
      vertical: 'flex-col',
    },
  },
  defaultVariants: { orientation: 'horizontal' },
})

export const stepperItemVariants = cva('relative flex min-w-0 flex-col', {
  variants: {
    orientation: {
      horizontal: 'flex-1',
      vertical: 'pb-gap-lg last:pb-0',
    },
  },
  defaultVariants: { orientation: 'horizontal' },
})

// The line runs from just past the marker (size-8) to the item's end; the list's gap (gap-sm) is
// about the space after the marker, so it sits near the middle between two markers.
export const stepperLineVariants = cva('pointer-events-none absolute', {
  variants: {
    orientation: {
      horizontal: 'start-10 end-0 top-4 h-px',
      vertical: 'start-4 top-10 bottom-2 w-px',
    },
    done: {
      true: 'bg-primary',
      false: 'bg-border',
    },
  },
  defaultVariants: { orientation: 'horizontal', done: false },
})

export const stepperTriggerVariants = cva(
  [
    'group/trigger flex min-w-0 items-start gap-gap-sm rounded-md text-start outline-hidden',
    'transition-colors duration-fast',
    'focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background',
    'not-disabled:hover:text-foreground disabled:cursor-not-allowed disabled:text-disabled-foreground',
  ],
  {
    variants: {
      orientation: {
        horizontal: 'flex-col',
        vertical: 'flex-row',
      },
      state: {
        inactive: 'text-muted-foreground',
        active: 'text-foreground',
        completed: 'text-foreground',
      },
    },
    defaultVariants: { orientation: 'horizontal', state: 'inactive' },
  },
)

export const stepperMarkerVariants = cva(
  'flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium transition-colors duration-fast',
  {
    variants: {
      state: {
        inactive: 'border-border',
        active: 'border-2 border-primary text-primary',
        completed: 'border-primary bg-primary text-primary-foreground',
      },
    },
    defaultVariants: { state: 'inactive' },
  },
)

export type StepperVariants = VariantProps<typeof stepperVariants>
