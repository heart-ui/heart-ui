/** One page-level action: a button from 768 px, and past two actions a menu item below it. */
export interface PageHeaderAction {
  /** Sent back by `select`; unique among the header's actions. */
  id: string
  label: string
  /** The Button variant: one `primary` per view, `danger` only with a confirm-dialog. */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  disabled?: boolean
  loading?: boolean
}
