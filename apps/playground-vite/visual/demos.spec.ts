import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { generateTheme, type Knobs } from '@heart-ui/theme'
import { expect, test } from '@playwright/test'
import {
  baselineName,
  demoFiles,
  demoStates,
  registryDir,
  visualThemes,
  visualWidths,
} from '../../demo-files'

// A theme missing from presets.css would render as the default, so each test first checks
// that the page holds this theme's primary.
const primary500 = (theme: string) => {
  const knobs = JSON.parse(
    readFileSync(join(registryDir, 'themes', `${theme}.json`), 'utf8'),
  ) as Knobs
  return /--h-raw-primary-500: ([^;]+);/.exec(generateTheme(knobs))![1]!
}

const datedDemos = new Set(['calendar'])
// Charts draw after mount and animate by timer, which `animations: 'disabled'` doesn't stop;
// reduced motion sets their duration to zero.
const chartDemos = new Set(['chart', 'chart-card'])

for (const { kind, name } of demoFiles()) {
  for (const state of demoStates(kind, name)) {
    for (const theme of visualThemes(kind)) {
      for (const mode of ['light', 'dark'] as const) {
        for (const width of visualWidths[kind]) {
          const title = [`${kind}/${name}`, ...(kind === 'ui' ? [] : [state]), theme, mode, width]
          test(title.join(' '), async ({ page }) => {
            await page.setViewportSize({ width, height: 800 })
            // A demo that shows today (a calendar's mark, the month it opens on) must not change
            // its baseline from day to day. Only those get the fixed clock: it shifts when a
            // dialog's field takes focus, so other demos keep the real one.
            if (datedDemos.has(name)) await page.clock.setFixedTime(new Date('2026-12-14T10:00:00'))
            if (chartDemos.has(name)) await page.emulateMedia({ reducedMotion: 'reduce' })
            const response = await page.goto(
              `/demo/${name}?theme=${theme}&mode=${mode}&state=${state}`,
            )
            expect(response?.status()).toBe(200)
            await page.waitForLoadState('networkidle')
            // A blocked host or a missing demo must never become a baseline.
            await expect(page.locator('#app > *').first()).toBeVisible()
            await expect(page.getByText(/No demo at|Blocked request/)).toHaveCount(0)
            // `networkidle` doesn't cover image decoding (data URIs): wait until every avatar
            // image has loaded or failed, and every loaded one is shown (Reka swaps it in).
            await page.waitForFunction(() =>
              [...document.querySelectorAll<HTMLImageElement>('[data-slot="avatar-image"]')].every(
                (image) =>
                  image.complete &&
                  (image.naturalWidth === 0) === (getComputedStyle(image).display === 'none'),
              ),
            )
            // Every chart shown has drawn its axes or slices.
            await page.waitForFunction(() =>
              [...document.querySelectorAll('[data-slot="chart-plot"]')].every(
                (plot) => plot.querySelectorAll('svg path').length > 2,
              ),
            )
            if (kind !== 'ui') {
              // The state switch shows which state the demo took from ?state=. A modal open on
              // load hides the page from the accessibility tree, the switch included, so only
              // then is a hidden switch accepted. Reka sets no aria-modal; a modal dialog or
              // drawer is the one with an overlay, which a popover's role="dialog" lacks.
              const includeHidden =
                (await page
                  .locator('[data-slot="dialog-overlay"], [data-slot="drawer-overlay"]')
                  .count()) > 0
              await expect(
                page
                  .getByRole('group', { name: 'Demo state', includeHidden })
                  .getByRole('button', { pressed: true, includeHidden }),
              ).toHaveText(state)
            }
            // The build minifies the value, so the browser resolves both sides to one color.
            const [shown, expected] = await page.evaluate((value) => {
              const resolve = (color: string) => {
                const probe = document.body.appendChild(document.createElement('i'))
                probe.style.color = color
                const resolved = getComputedStyle(probe).color
                probe.remove()
                return resolved
              }
              return [resolve('var(--h-raw-primary-500)'), resolve(value)]
            }, primary500(theme))
            expect(shown, theme).toBe(expected)
            // Under parallel load, a full-page capture that reaches past the viewport sometimes
            // paints a chart's SVG blank. A viewport as tall as the page keeps it in view.
            if ((await page.locator('[data-slot="chart-plot"]').count()) > 0) {
              const height = await page.evaluate(() => document.documentElement.scrollHeight)
              if (height > 800) await page.setViewportSize({ width, height })
            }
            await expect(page).toHaveScreenshot(
              baselineName({ kind, name, state, theme, mode, width }),
              { fullPage: true, animations: 'disabled' },
            )
          })
        }
      }
    }
  }
}
