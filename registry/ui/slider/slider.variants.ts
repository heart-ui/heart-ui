import { cva, type VariantProps } from 'class-variance-authority'

// The root is as tall (or wide) as the thumb, so a press anywhere along it reaches the track;
// below 768 px it grows to the touch target of a control.
export const sliderVariants = cva(
  [
    'relative flex shrink-0 touch-none items-center select-none',
    'data-disabled:cursor-not-allowed data-disabled:opacity-50',
  ],
  {
    variants: {
      orientation: {
        horizontal: 'h-5 w-full max-md:h-control-md',
        vertical: 'h-40 w-5 flex-col justify-center max-md:w-control-md',
      },
    },
    defaultVariants: { orientation: 'horizontal' },
  },
)

// `muted` vanishes against a white page and a dark card, so the track is one step darker. The
// transparent outline and border show only when colours are forced, where backgrounds vanish. The
// track's outline takes no room; the fill needs a border, since the track clips an outline on it.
export const sliderTrackVariants = cva(
  'relative grow overflow-hidden rounded-full bg-muted-hover outline-1 outline-solid outline-transparent',
  {
    variants: {
      orientation: {
        horizontal: 'h-2 w-full',
        vertical: 'h-full w-2',
      },
    },
    defaultVariants: { orientation: 'horizontal' },
  },
)

export const sliderRangeVariants = cva(
  'absolute rounded-full border border-transparent bg-primary',
  {
    variants: {
      orientation: {
        horizontal: 'h-full',
        vertical: 'w-full',
      },
    },
    defaultVariants: { orientation: 'horizontal' },
  },
)

export const sliderThumbVariants = cva([
  'block size-5 rounded-full border-2 border-primary bg-background shadow-sm',
  'transition-colors duration-fast outline-hidden',
  'focus-visible:ring focus-visible:ring-ring focus-visible:ring-offset-focus focus-visible:ring-offset-background',
])

export type SliderVariants = VariantProps<typeof sliderVariants>
