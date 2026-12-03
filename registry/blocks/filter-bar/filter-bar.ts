/** One choice in a filter. */
export interface FilterBarOption {
  /** Unique within its filter, and never '' (the select refuses it; "Any" is built in). */
  value: string
  label: string
}

/** One filter in the bar: a single-choice select. */
export interface FilterBarFilter {
  /** Unique within the bar: the key in `values`. */
  id: string
  /** The filter's visible label, which names its select. */
  label: string
  options: FilterBarOption[]
}
