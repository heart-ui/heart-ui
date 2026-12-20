import { fileURLToPath } from 'node:url'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig, mergeConfig, type Plugin } from 'vitest/config'
import playground from '../../apps/playground-vite/vite.config.ts'

const chart = fileURLToPath(new URL('../../registry/ui/chart/', import.meta.url))

// The registry's demos run unchanged: the chart's default adapter module resolves to one that
// exports this package's adapter under the default's name.
const echartsByDefault: Plugin = {
  name: 'echarts-by-default',
  enforce: 'pre',
  resolveId(source, importer) {
    if (source === './chart-unovis' && importer?.startsWith(chart))
      return fileURLToPath(new URL('./test/default-adapter.ts', import.meta.url))
  },
}

export default mergeConfig(
  playground,
  defineConfig({
    plugins: [echartsByDefault],
    // Found only once a test imports them, they would make Vite reload the run midway.
    optimizeDeps: {
      include: ['echarts/core', 'echarts/charts', 'echarts/components', 'echarts/renderers'],
    },
    test: {
      name: 'chart-echarts',
      include: ['test/**/*.browser.test.ts'],
      browser: {
        enabled: true,
        headless: true,
        provider: playwright(),
        instances: [{ browser: 'chromium' }],
      },
    },
  }),
)
