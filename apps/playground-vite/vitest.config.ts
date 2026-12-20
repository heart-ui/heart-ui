import { playwright } from '@vitest/browser-playwright'
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: 'registry',
            // `pnpm check:item <name>` narrows the demo tests to that item.
            provide: { item: process.env.HEART_UI_ITEM ?? '' },
            // The harness's own tests, and each item's browser test (conventions, Item anatomy).
            include: [
              'test/**/*.browser.test.ts',
              '../../registry/{ui,blocks,layouts}/*/*.test.ts',
            ],
            browser: {
              enabled: true,
              headless: true,
              provider: playwright(),
              instances: [{ browser: 'chromium' }],
            },
          },
        },
        // The ECharts adapter's tests render the registry's chart demos through it; a path filter
        // for an item matches none of its files.
        '../../packages/chart-echarts/vitest.config.ts',
      ],
    },
  }),
)
