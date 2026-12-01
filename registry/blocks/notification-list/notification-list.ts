/** One notification in the list. */
export interface NotificationListItem {
  /** Unique within the list. */
  id: string
  title: string
  description?: string
  /** When it happened, as shown: "5 min ago", "Yesterday". */
  time: string
  /** The same moment for machines, such as an ISO 8601 date: `<time datetime>`. */
  datetime?: string
  /** The page the notification is about; without it the row is plain text. */
  href?: string
  read?: boolean
}
