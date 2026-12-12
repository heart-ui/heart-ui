import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Icon } from '../registry/lib/icon'

const render = (name: string) =>
  renderToString(createSSRApp({ render: () => h(Icon, { name } as never) }))

describe('Icon', () => {
  it('AC-002 renders a known name as its SVG', async () => {
    expect(await render('search')).toContain('<svg')
  })

  it('AC-002 renders nothing for a name not in its set, without throwing', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const html = await render('calendar')
      expect(html).not.toContain('<svg')
    } finally {
      warn.mockRestore()
    }
  })
})
