/** The person the card shows. */
export interface ProfileSummaryPerson {
  name: string
  /** One line under the name, such as a role or a team. */
  subtitle?: string
  /** The picture; without it, or while it loads or when it fails, the initials show. */
  avatarUrl?: string
  /**
   * One or two letters. Default: the first letter or digit of the name's first and last words;
   * a bracketed note after the name, such as pronouns, is left out.
   */
  initials?: string
}

/** One labelled value under the name. */
export interface ProfileSummaryField {
  /** Unique among the fields. */
  id: string
  label: string
  value: string
}
