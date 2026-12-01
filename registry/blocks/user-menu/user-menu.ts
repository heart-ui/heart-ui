/** The signed-in person. */
export interface UserMenuUser {
  name: string
  email?: string
  /** The picture; without it, or while it loads or when it fails, the initials show. */
  avatarUrl?: string
  /**
   * One or two letters. Default: the first letter or digit of the name's first and last words;
   * a bracketed note after the name, such as pronouns, is left out.
   */
  initials?: string
}

/** One account page in the menu. */
export interface UserMenuLink {
  label: string
  href: string
}
