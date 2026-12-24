import { afterEach, describe, expect, it } from 'vitest'
import { sidewaysOverflow } from '../visual/overflow'

const page = (html: string) => {
  document.documentElement.dir = 'rtl'
  document.body.innerHTML = html
}
afterEach(() => {
  document.body.innerHTML = ''
  document.documentElement.removeAttribute('dir')
})

describe('sidewaysOverflow', () => {
  it('names an element pushed past the start edge, which scrollWidth misses in right to left', () => {
    page(
      '<div data-slot="probe" style="position: absolute; inset-inline-start: -100px; inline-size: 200px; block-size: 10px"></div>',
    )
    expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth)
    expect(sidewaysOverflow()).toEqual(['div[data-slot="probe"]'])
  })

  it('names an element pushed past the end edge', () => {
    page(
      '<p style="position: absolute; inset-inline-end: -100px; inline-size: 200px; block-size: 10px"></p>',
    )
    expect(sidewaysOverflow()).toEqual(['p'])
  })

  it('accepts an element inside the page, one an ancestor clips, and screen-reader text', () => {
    page(
      [
        '<div style="inline-size: 200px; block-size: 10px"></div>',
        '<div style="overflow: hidden; inline-size: 100px"><div style="margin-inline-start: -300px; inline-size: 600px; block-size: 10px"></div></div>',
        '<span style="position: absolute; inset-inline-start: -1px; inline-size: 1px; block-size: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%)">Close</span>',
      ].join(''),
    )
    expect(sidewaysOverflow()).toEqual([])
  })
})
