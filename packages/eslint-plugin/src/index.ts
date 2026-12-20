import type { ESLint } from 'eslint'
import noPhysicalDirection from './rules/no-physical-direction'
import noRawValues from './rules/no-raw-values'
import noRekaOutsideUi from './rules/no-reka-outside-ui'

const plugin = {
  meta: { name: '@heart-ui/eslint-plugin', version: '0.0.0' },
  rules: {
    'no-physical-direction': noPhysicalDirection,
    'no-raw-values': noRawValues,
    'no-reka-outside-ui': noRekaOutsideUi,
  },
} satisfies ESLint.Plugin

export default plugin
