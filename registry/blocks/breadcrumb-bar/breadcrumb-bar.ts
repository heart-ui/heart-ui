/** One page in the trail; the last item is the current page. */
export interface BreadcrumbBarItem {
  label: string
  /** The page's address; an ancestor without one renders as text. The current page ignores it. */
  href?: string
}
