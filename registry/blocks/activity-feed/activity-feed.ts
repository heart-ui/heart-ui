/** One event in the feed. */
export interface ActivityFeedEvent {
  /** Unique within the feed. */
  id: string
  /** What happened, as a whole sentence: "Upgraded to the team plan". */
  summary: string
  /** Who did it, as shown: "Ada Lovelace". */
  actor?: string
  /** More on what happened, such as a comment's first line. */
  description?: string
  /** When it happened, as shown: "5 min ago", "Mar 3". */
  time: string
  /** The same moment for machines, such as an ISO 8601 date; with it the time is a `<time>`. */
  datetime?: string
}
