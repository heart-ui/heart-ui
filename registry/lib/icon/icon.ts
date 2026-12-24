import { Icon as IconifyIcon } from '@iconify/vue'
import type { ClassValue } from 'clsx'
import { defineComponent, h, warn, type PropType } from 'vue'
import { cn } from '@/lib/utils/utils'
import { fluent, type IconName } from './sets/fluent'

/**
 * Renders an internal icon name: add, arrow-down, arrow-sort, arrow-up, check, check-sm,
 * chevron-down, chevron-left, chevron-right, chevron-up, close, document, error, folder, home, info,
 * minus, minus-sm, money, more, options, people, receipt, search, settings, spinner or
 * warning. Decorative: the control holding it supplies the accessible name. A name outside the set
 * renders nothing.
 */
export const Icon = defineComponent({
  name: 'HIcon',
  props: {
    name: { type: String as PropType<IconName>, required: true },
    // Any ClassValue, `false` included: cn() drops what it doesn't need.
    class: { type: null as unknown as PropType<ClassValue>, default: undefined },
  },
  setup(props) {
    return () => {
      // Templates aren't type-checked by every build, so an unknown name must not break the page.
      const icon = Object.hasOwn(fluent, props.name) ? fluent[props.name] : undefined
      if (!icon) {
        // Vue's warn() is dropped from production builds.
        warn(`Icon: "${props.name}" is not in the icon set.`)
        return null
      }
      const { body, width, height } = icon
      return h(IconifyIcon, {
        icon: { body, width, height },
        // The data is bundled, so render on the server too instead of waiting for mount.
        ssr: true,
        'aria-hidden': 'true',
        class: cn('shrink-0', props.class),
      })
    }
  },
})
