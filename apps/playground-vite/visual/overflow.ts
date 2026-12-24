/**
 * Each element whose box reaches past the viewport's left or right edge, as `tag[data-slot]`. In
 * right to left, overflow past the start edge can't be scrolled to, so `scrollWidth` misses it.
 * Self-contained: Playwright sends it to the page as source.
 */
export function sidewaysOverflow(): string[] {
  const width = document.documentElement.clientWidth
  const clips = (style: CSSStyleDeclaration) =>
    style.overflowX !== 'visible' || style.clipPath !== 'none'
  const clipped = (element: Element) => {
    for (let at = element.parentElement; at && at !== document.body; at = at.parentElement)
      if (clips(getComputedStyle(at))) return true
    return false
  }
  const name = (element: Element) => {
    const slot = element.getAttribute('data-slot')
    return `${element.localName}${slot ? `[data-slot="${slot}"]` : ''}`
  }
  return [...document.body.querySelectorAll('*')]
    .filter((element) => {
      const box = element.getBoundingClientRect()
      if (box.width === 0 || box.height === 0) return false
      // Half a pixel of slack: subpixel layout can round a box that ends at the edge past it.
      if (box.left > -0.5 && box.right < width + 0.5) return false
      const style = getComputedStyle(element)
      // Screen-reader text is clipped to nothing on purpose, wherever it sits.
      if (style.clipPath !== 'none' || style.visibility === 'hidden') return false
      return !clipped(element)
    })
    .map(name)
}
