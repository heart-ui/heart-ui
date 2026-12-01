# User menu

The signed-in person's avatar, opening a menu of account pages and
sign out.

## Use when

A signed-in app needs one place for the person's account: put it in the
app shell's `topbar`, or in the sidebar's footer with `placement="sidebar"`.

## Avoid when

Actions on a record or a page: use `page-header`'s actions or a
`dropdown-menu`. Switching between workspaces or teams: a `select` or a
`combobox` in the sidebar header.

## Data

```ts
interface UserMenuUser {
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

interface UserMenuLink {
  label: string
  href: string
}

interface UserMenuProps {
  user: UserMenuUser
  /** Account pages, in order, above sign out. */
  links?: UserMenuLink[]
  /** `topbar`: the avatar alone. `sidebar`: a full-width row with the name and email. */
  placement?: 'topbar' | 'sidebar'
  /** The last item's text. Default "Sign out". */
  signOutLabel?: string
}
// Event: signOut() when the person chooses sign out.
// Slot: link({ link }) renders an account page's link in the menu, such as a RouterLink or
// NuxtLink. Without it, each link is a plain link.
```

## States

- `long`: a long name and email. In the sidebar row they are cut short
  with an ellipsis; in the menu they wrap. Nothing scrolls sideways.

The menu loads nothing itself: the app renders it once it knows who is
signed in.

## Responsive

- `topbar`, at every width: a round button holding the avatar,
  `control-md` tall. Its name is the person's name. The menu opens below
  it, aligned to its end.
- `sidebar`, 768 and 1280 px: a row as wide as the sidebar with the avatar,
  the name and the email; the menu opens above or below it, where it fits.
  A collapsed rail shows only the avatar, and the row keeps the name for
  screen readers.
- `sidebar`, 375 px: the row sits in the drawer's footer, at least
  `control-md` tall. Choosing a link or sign out closes the drawer; a
  link opened in a new tab leaves it open.
- In both placements the menu starts with the name and email, and the
  trigger is named by the name alone.
- The menu is never wider than the room beside its trigger.

## Built from

`avatar` for the picture, `button` for the trigger, `dropdown-menu` for
the menu and `icon` for the sidebar row's chevron. Inside a `sidebar` it
reads the sidebar's context, to close the drawer. Attributes go to the
trigger, except `id`: the menu is named by the trigger's own id.

## Usage

```vue
<UserMenu
  :user="{ name: 'Ada Lovelace', email: 'ada@analytical.example' }"
  :links="[
    { label: 'Profile', href: '/profile' },
    { label: 'Settings', href: '/settings' },
  ]"
  @sign-out="signOut"
/>
```

## Do

Pass router links through the `link` slot, so account pages stay in the
app.

```vue
<UserMenu :user="user" :links="links" placement="sidebar" @sign-out="signOut">
  <template #link="{ link }">
    <RouterLink :to="link.href">{{ link.label }}</RouterLink>
  </template>
</UserMenu>
```

## Do not

Don't put the person's name next to a topbar menu: the trigger already
carries it, and screen readers would read it twice. Use
`placement="sidebar"` where there is room for the name.
