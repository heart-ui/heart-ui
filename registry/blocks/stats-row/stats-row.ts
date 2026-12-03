/** One measure in the row: its label, its value and how it changed, as shown. */
export interface StatsRowStat {
  /** Unique within the row. */
  id: string
  label: string
  /** As shown, already formatted: "€48,210", "1,284", "2.3%". */
  value: string
  /** The change as shown, such as "+12.4%". */
  change?: string
  /** Whether the change is good news: it sets the badge's colour, its icon and the words read before it. */
  trend?: 'positive' | 'negative' | 'neutral'
  /** What the change compares with, such as "vs last month". */
  description?: string
}
