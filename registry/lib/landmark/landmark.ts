import { inject, provide, type InjectionKey } from 'vue'

const pageMain: InjectionKey<true> = Symbol('heart-ui:page-main')

/** Marks the page's `main` as rendered: layouts inside this component render none of their own. */
export function providePageLandmark(): void {
  provide(pageMain, true)
}

/**
 * The root element of a content layout: the page's `main` when no layout around it renders one
 * (a screen without app-shell), else a `div`, so a page has exactly one `main`.
 */
export function usePageLandmark(): 'main' | 'div' {
  if (inject(pageMain, false)) return 'div'
  providePageLandmark()
  return 'main'
}
