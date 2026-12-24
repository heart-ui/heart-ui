# Questions

Gaps and conflicts found while building. Format in
[tasks/README.md](../tasks/README.md#questions). Newest first.

- 2026-12-13 P3-12: the catalog row for `date-range-picker` names Reka
  DateRangePicker, no parts, `size`, `invalid` and optional `presets`,
  but not the presets' shape, how a range is submitted, how the halves
  are named, or how many months show. Chose: Reka's field, trigger and
  root for the typed range, our `PopoverContent` holding one month built
  from Reka's `RangeCalendar` parts with `calendar`'s day look (our
  `calendar` is single-date and out of scope); `presets` as `{ label,
  value }[]`, shown as ghost buttons in a group named by `presetsLabel`,
  the current one `aria-pressed`; each half a group named by
  `startLabel` (`Start date`) and `endLabel` (`End date`) holding
  `dayLabel`, `monthLabel` and `yearLabel` parts, an `aria-hidden` dash
  between; the calendar emits only a complete range and closes; `name`
  submits one `YYYY-MM-DD/YYYY-MM-DD` value (an ISO 8601 interval of
  Gregorian days), empty until both ends are set, so `required` blocks a
  half range; a typed range is invalid when an end is outside the
  limits, a day in it is disabled, or it ends before it starts. Proposal:
  a shared range calendar if a third date item needs one. Why: text
  enters by prop, a half range isn't a value anyone chose, and one
  standard value keeps `required` simple. Decided by the agent
  (delegated).

- 2026-12-13 P3-11: the catalog row for `date-picker` names Reka
  DatePicker, `popover` and `calendar`, no parts, `size` and `invalid`,
  but not the props, the segment names, what choosing the chosen day does
  or the trigger's icon. Chose: Reka's field, trigger and root for the
  typed date, our `PopoverContent` holding our `Calendar` (not Reka's
  calendar grid); props `min`, `max`, `isDateDisabled`, `disabled`,
  `name`, `required`, `v-model:open` and `triggerLabel` (`Open
  calendar`), `dayLabel`, `monthLabel`, `yearLabel`, plus the calendar's
  three labels; the era shown as text (Reka can't edit it); dates only,
  submitted as their Gregorian day; choosing the chosen day keeps it and closes;
  a typed date outside the limits is emitted and marked invalid;
  `chevron-down` for the button, since the icon set has no calendar
  glyph. Proposal: a calendar icon in its own task. Why: text enters by
  prop, the catalog names `popover` and `calendar`, and an item can't
  rely on a newer `icon`. Decided by the agent (delegated).

- 2026-12-13 P3-10: the catalog row for `calendar` names Reka Calendar,
  no parts, "Single date" and the locale from Reka's config provider, but
  not the value's type, the props, or how the month buttons and the
  calendar are named. Reka's `DateValue` comes from `@internationalized/date`,
  which reka-ui installs but a project can't import unless it names it.
  Chose: `v-model`, `min` and `max` are `DateValue`, and
  `@internationalized/date@3.12.4` is a pinned root devDependency and a
  calendar item dependency (the owner approved the dependency on
  2026-12-13); props `isDateDisabled`, `disabled`, `calendarLabel`
  (`Calendar`), `previousLabel` (`Previous month`) and `nextLabel` (`Next
  month`); the grid always shows six weeks; our own month buttons with
  `aria-disabled` replace Reka's, which say "Previous page" in English and
  turn `disabled` at an end. Why: text enters by prop, focus must not fall
  to the page, and the date pickers need `DateValue` for non-Gregorian
  calendars. Decided by the agent (delegated), the dependency by the owner.

- 2026-12-12 P3-05: the catalog row for `stepper` names Reka Stepper,
  parts Item, Trigger, Title, Description, and `orientation`, but not
  how the steps are announced or how a done step is told apart. Reka
  2.11 names its root "progress" and renders a live region that says
  "Step N of M" in English, with no option to change either (2.12 adds
  `announce`). Chose: the caller names the group with `aria-label`;
  Reka's region is hidden on mount and ours says `stepLabel` (`Step
  {step} of {total}`); a done step's title ends with an `sr-only`
  `completedLabel`; the trigger has `aria-current="step"`; the steps are
  an `ol`; the marker and the line between steps are drawn by the
  trigger and the item, not exposed as parts. Proposal: bump `reka-ui`
  to 2.12 in its own task and pass `announce` instead of hiding Reka's
  region. Why: text enters by prop, and the catalog names four parts.
  Decided by the agent (delegated).

- 2026-12-12 P3-02: the catalog row for `slider` names Reka Slider, no
  parts, and "Single value or range", but not the value's shape, how the
  thumbs are named, form submission or what ends a change. Chose:
  `v-model` is a number or a pair; `min`, `max`, `step`, `orientation`,
  `disabled`, `name` and `class`, plus `startLabel` and `endLabel`
  (`Minimum`, `Maximum`) for a range's thumbs, one past the soft limit
  of eight; a `commit` event when a drag or key change ends; a single
  slider's `aria-label`, `aria-labelledby` and `aria-describedby` on its
  thumb, a range's on a `group` root; hidden inputs per value under
  `name`; `max - min` documented as a multiple of `step`, since Reka
  rounds `End` and the track's end to the last step below an off-step
  `max`; below 768 px the slider's root is `control-md` tall (wide, when
  vertical) so a press anywhere along it is a full touch target, while
  the thumb stays `size-5`, a pattern `switch` and `checkbox` could follow.
  Joining `form`'s `FormField` is left for later. Why: Reka names a
  range's thumbs in English, a form needs `name`, and the thumb is the
  control a screen reader focuses. Decided by the agent (delegated).

- 2026-12-12 P3-01: the catalog row for `scroll-area` names Reka
  ScrollArea, no parts, and `orientation`, but not its values, when the
  bars show, where attributes go or whether the viewport is a tab stop.
  Chose: `orientation` `vertical` (default), `horizontal` or `both`; bars
  shown whenever the content overflows (Reka `type="auto"`, not exposed);
  `class` on the outer box, other attributes on the viewport, which a
  caller's `aria-label` or `aria-labelledby` makes a `region`; the
  viewport is a tab stop only while it overflows in a direction it
  scrolls, overriding Reka's fixed `tabindex="0"`. Why: no parts rules out
  shadcn-vue's `ScrollBar` part, a wide and tall panel needs both, a bar
  hidden until hover hides that there is more, and `table`'s container
  already follows the same tab-stop and naming rules. Decided by the agent
  (delegated).

- 2026-11-27 P2-13: the catalog row for `pagination` names Reka
  Pagination, no parts, and `total`, `pageSize`, `v-model:page`, but not the
  range shown, the accessible names or what happens at either end. Chose:
  one `Pagination` component; first and last page, one page either side of
  the current one, gaps between (Reka `showEdges`, `siblingCount` 1);
  `navLabel`, `previousLabel`, `nextLabel` and `pageLabel` (`Page {page}`)
  replace Reka's English names; previous and next stay focusable with
  `aria-disabled` at the ends; buttons use the `button` variants. Why: the
  `*Label` rule, nine buttons fit 375 px, and a button disabled under focus
  drops focus to the page. The gap glyph `…` is a fixed, `aria-hidden`
  literal like the chevron icons, not text a reader hears, so it has no
  prop. Decided by the agent (delegated).

- 2026-11-26 P2-12: the catalog row for `breadcrumb` names the parts and
  a `nav` with an ordered list, but not its name, the separator or how
  links meet a router. Chose: `navLabel` (default `Breadcrumb`) names the
  `nav`; `BreadcrumbSeparator` is a presentational, `aria-hidden` `li` with
  a chevron that follows Reka's `ConfigProvider` direction (a slot replaces
  it); `BreadcrumbLink` is Reka `Primitive` (`a` by default, `asChild` for
  `RouterLink`); `BreadcrumbPage` is a `span` with `aria-current="page"`;
  the list wraps. Why: the `*Label` rule, the APG breadcrumb pattern, and
  the dropdown menu's way of following direction. Decided by the agent
  (delegated).

- 2026-11-26 P2-11: the catalog row for `accordion` names the parts and
  `type`, but no defaults, no heading element and no animation. Chose:
  `type` `single` and `collapsible` `true` by default (a second click
  closes the open item), plus `disabled`, `defaultValue` and `v-model`;
  `AccordionTrigger` renders Reka's `h3` header with a turning
  `chevron-down`; the content animates its height from a keyframe in a
  private `@layer heart-accordion`, timed by `--h-duration-normal` (0 ms
  under reduced motion). Why: matches what people expect from an FAQ,
  keeps to three parts as the catalog lists, and needs no token or
  `theme.css` change. Decided by the agent (delegated).

- 2026-11-26 P2-10: the catalog row for `popover` names the parts and
  Content `side` and `align`, but no defaults, root props, size or close
  button. Chose: `Popover` with `v-model:open` and `modal` (default
  `false`); `PopoverContent` `side` `bottom` and `align` `center` by
  default, `w-72` on `surface-raised`, capped at Reka's available width and
  height so it fits a 375 px screen and scrolls; no built-in close button,
  since `PopoverClose` is its own part. The content is always named by its
  trigger: Reka sets `aria-labelledby` after a caller's attributes. Why:
  matches `tooltip` and `dropdown-menu` and Reka's defaults, with no token
  change. Decided by the agent (delegated).

- 2026-11-23 P2-09: the catalog row for `progress` names `size` and
  indeterminate when the value is `null`, but not the track heights, the
  Reka props to expose, Reka's synthetic `getValueLabel`, or the
  indeterminate animation. Chose: expose `modelValue` (`number | null`,
  default `null`), `max` (`number`, default `100`), `size` (`sm`/`md`/`lg`
  as `h-1`/`h-2`/`h-3`), and `class`; suppress Reka's default
  `getValueLabel` so determinate bars do not emit a synthetic
  `aria-label="50%"` and callers always name the bar via `aria-label` or
  `aria-labelledby`; fill determinately with logical `inline-size` and
  animate indeterminate with a self-contained `@keyframes` on
  `margin-inline-start` under `prefers-reduced-motion: no-preference`,
  resting centered (`w-2/5`) when motion is reduced. Why: keeps the API
  minimal, works identically in LTR and RTL without `:dir()`, and needs no
  edit to shared `theme.css` on `heart-ui add`. Decided by the agent
  (delegated).

- 2026-11-22 P2-08: the catalog row for `alert` names the four variants
  but no default, no icons and no element for the title. Chose: `info` by
  default; a decorative status icon per variant from the published `icon`
  helper (`info`, `check`, `warning`, `error`), so adding alert needs no
  `icon` update, which the CLI can't do yet; title and description as
  `div`s, since the heading level depends on the page. Why: `info` is the
  mildest; status shouldn't rest on colour alone; a `div` never breaks the
  outline. Decided by the agent (delegated).

- 2026-11-22 P2-06: the catalog row for `avatar` names only `size`;
  Reka's Avatar also has the image's `alt`, `referrerPolicy`,
  `crossOrigin`, a loading-status event and the fallback's `delayMs`, and
  no avatar size token exists. Chose: `AvatarImage` takes `src` and `alt`,
  both required (`alt=""` makes the image `role="presentation"`);
  `AvatarFallback` takes `delayMs`; the rest stay unexposed. Sizes are the
  control heights (`size-control-sm`/`md`/`lg`). Why: a required `alt`
  makes the accessible name a decision at each call site; `delayMs` avoids a
  flash of initials on fast loads; an avatar in a row of controls lines up
  with them. Decided by the agent (delegated).

- 2026-11-20 P2-05: the catalog row for `separator` names only
  `orientation`; Reka's Separator also takes `decorative`, and nothing
  says which default to pick. Chose: expose `decorative`, default `true`
  (`role="none"`), as shadcn does. Why: most rules are visual and an
  announced "separator" for each is noise; a rule between groups readers
  should hear apart opts in with `:decorative="false"`. Decided by the
  agent (delegated).

- 2026-11-19 P2-03: which `meta` fields must blocks and layouts have
  (left open by P0-08)? Chose: every field that applies to them. Blocks need
  `useWhen`, `avoidWhen`, `data` and `states`, and layouts also need
  `regions`. Why: the block-spec template fills each of them, and agents,
  demos and the visual runner read them. Also chosen:
  - Demo states are `default` plus `meta.states`, passed by `?state=` and
    shown by `DemoStates`.
  - Block and layout baselines are named
    `<kind>-<name>-<state>-<theme>-<mode>-<width>.png`.
  - `placeholder-block` is a fixture with no `item.json`, and its 150
    baselines are listed for approval.
  - P2-01's 128 preset baselines were approved when the maintainer merged
    PR #1.
  Decided by the agent (delegated).
- 2026-11-19 P2-01: the four new presets add 128 visual baselines
  (`ui-<item>-<graphite|forest|sunset|violet>-<light|dark>-1024.png`), made
  with `pnpm test:visual --update`; the default baselines are unchanged.
  They need the maintainer's approval. Also: the P0-07 answer is now done.
  Each theme is scoped under `[data-heart-theme="<name>"]` by
  `generateTheme(knobs, { scoped: true })`, and `@heart-ui/theme/presets.css`
  (generated, pinned) is loaded by both playgrounds. Scoped dark mode
  follows `.dark` or `data-theme="dark"` on the scope, inside it, or on an
  ancestor; themes don't nest (one `data-heart-theme` per page), since an
  inner scope's descendants also match the outer one's selectors. Decided by
  the agent (delegated).
- 2026-11-19 alpha dry run (P1-20, P1-21): two release blockers. (1) The
  CLI depends on `@heart-ui/theme` at run time, and installing it fails while
  that package is unpublished. Chose: publish `@heart-ui/theme` with the CLI
  rather than bundle it. Why: it matches the spec's `@heart-ui` scope and the
  changesets config, and the CLI doesn't change. Decided by the agent
  (delegated). (2) `npm install -D typescript` now gets TypeScript 7, which
  Vue's SFC compiler can't load, so a Nuxt app built from the docs failed.
  Chose: the docs install `typescript@6`, and a test ties that to the e2e
  templates' pin. Needs the maintainer: P0-01 (scope, GitHub org, domain), a
  public remote for provenance, and the runbook in
  docs/sdlc/changes/2026-11-19-s-alpha-release-dry-run.md.
- 2026-11-19 P1-18: how does the publish reach R2 without a new dependency?
  Chose: R2's S3 API with SigV4 signing on `node:crypto`, conditional
  `If-None-Match: *` writes for versions. The release workflow is drafted in
  docs/sdlc/changes/2026-11-19-m-p1-18-registry-publish.md, not committed:
  CI changes need the maintainer's go-ahead. Needs the maintainer: create the
  bucket and the `release` environment's secrets, approve the workflow, and
  run the first real publish. At that publish, check: R2 accepts the
  signature (AWS's published test vector can't be committed: the secret
  guard refuses its example keys); a second run prints `skip` for every
  version; a PUT of changed bytes to a versioned key with
  `If-None-Match: *` answers 412.
  Also for the workflow: publish only from the newest release tag (a tag
  pushed later for an older line would put older items back as the latest).
- 2026-11-19 P1-17: how does the end-to-end test install packages without
  a published registry? Chose: real `pnpm install` and `pnpm add` with
  `prefer-offline`, so packages come from the pnpm store and only missing
  metadata is fetched; `pnpm check` therefore needs the network. Why: a
  frozen workspace install leaves no metadata for a fully offline install,
  and skipping installs would not test `init` and `add`. Decided by the
  agent (delegated).
- 2026-11-19 P1-17: the end-to-end build found that items need `typescript`
  in the user's project: their props extend Reka's `PrimitiveProps`, which
  Vue's SFC compiler resolves through TypeScript. Vue TS starters
  (`create-vue`, `create-vite` vue-ts, Nuxt) ship it, so the templates add it.
  Open for a later task: should `init` check for `typescript` and say so?
- 2026-11-19 P1-16: where is a registry's index? Upstream shadcn defines no
  index URL for a namespace. Chose: `registry.json` beside the `r/` folder of
  the item template, as registry.md's hosting layout puts it, read for
  `@heart-ui` only. Why: the documented layout; listing a third-party
  registry can come with a flag when one is wanted. Decided by the agent
  (delegated).
- 2026-11-19 P1-15: calls in `add`, decided by the agent (delegated). (1)
  Which registry holds an unscoped `registryDependencies` name in a
  third-party item? Chose: the default registry, `@heart-ui`, as the shadcn
  CLI reads a bare name; a third-party item names its own helpers in full
  (`@acme/x`). Why: the shadcn namespace docs leave it open and advise full
  names; matching the CLI keeps shadcn-style items working. (2) What does `add` do with
  a dependency the user edited? Chose: keep it, leave it unlocked, and say
  so. Why: editing copied source is the point, and `update` brings changes
  in. (3) The lock hash is base64 SHA-256 with the `sha256-` prefix, as in
  Subresource Integrity, matching registry.md's example.
- 2026-11-18 P1-14: calls in `init`, decided by the agent (delegated). (1)
  registry.md's config example names `heart-ui.css`, the command table
  `theme.css` and `tokens.css`. Chose: `theme.css` and `tokens.css` side by
  side under `<@ folder>/assets/css/`, with `css` holding the `theme.css`
  path. Why: the table is the command's contract, and `theme.css` imports
  `./tokens.css`. (2) The registry's host is not settled. Chose: one
  constant, `https://registry.heart-ui.dev/r/{name}.json`, for P1-18 to
  confirm or change. (3) Where do `theme.css` and `tokens.css` come from?
  Chose: the CLI depends on `@heart-ui/theme` (its `theme.css` and
  `generateTheme`), and bundles the preset knob files. Why: the registry
  build skips `registry/themes`, and the `theme` command needs
  `generateTheme` anyway. Proposed in the pull request. (4) The build test
  needs `vite`, `@tailwindcss/vite` and `tailwindcss` as CLI
  devDependencies, pinned as in the Vite playground. (5) `init` does not
  add a missing `@` alias; it stops and names the `tsconfig.json` entry.
  (6) For the publish tasks (P1-18, P1-20): `heart-ui` now depends on
  `@heart-ui/theme`, which is still `private`. The theme package has to be
  published first, from an `@heart-ui` npm scope the project owns, or the
  CLI must bundle it. Otherwise installing the CLI fails, or anyone holding
  the scope could publish that package (security review S5).
- 2026-11-18 P1-13: calls in the CLI core, decided by the agent
  (delegated). (1) Where does a namespace's index live? Upstream shadcn
  defines no index URL for a namespace. Chose: leave index fetching to
  P1-16 (`list`), which can settle it. (2) How are Nuxt aliases found
  without running `nuxt.config`? Chose: Nuxt 4's documented defaults: `@`
  and `~` to `app/` (the root when there is no `app/`), `@@` and `~~` to the
  root. Why: loading the config runs user code. A project that moves
  `srcDir` or adds aliases in `nuxt.config` is not seen. (3) Usage mistakes
  exit 2, command failures 1. Why: `diff` uses exit 1 for "updates exist".
  (4) The item cache lives in `$XDG_CACHE_HOME/heart-ui`, else
  `~/.cache/heart-ui`; pinned versions are served from it, unpinned items
  only when offline. Why: `/r/<name>@<version>.json` is immutable
  (Hosting); an unpinned item must not go stale while online. (5) Unknown
  top-level keys in `heart-ui.json` are an error. Why: a misspelt key would
  otherwise be ignored silently.
  (6) Which parent folders count when looking for a lock file or a hoisted
  Tailwind? Chose: the project's folder up to the nearest folder holding
  `.git`, `pnpm-workspace.yaml` or a `package.json` with `workspaces`; with
  no such folder, only the project's own. Why: a stray lock file in a home
  folder says nothing about the project. (7) Registry URLs must be https
  (http only on loopback, for a local registry build). Why: items are source
  copied into the user's project. A home folder kept in git never counts as
  a workspace root.
- 2026-11-15 Working mode for phases 1–4. The maintainer (2026-11-15):
  "you build all planned tasks by yourself, when done i will do only 1
  review round with you." So, until that review: a task whose dependencies
  are in `review` is ready (the rule asks for `done`); the phase gates
  (P1-21, P2-56, P3-28) and the human sign-offs inside tasks (baseline
  approval, "human decides", "human reviews each fix") wait for that one
  round; tasks with `Owner: human` (releases, credentials, the accessibility
  audit) are skipped and listed for it. The agent still never marks a task
  `done`, and still records each call it makes here.
- 2026-11-15 P1-12: calls in `toast`, decided by the agent. (1) One
  module-level Reka `createToastManager()` sits behind `toast()`; `Toaster`
  passes it to `ToastProvider`. A toast added before `Toaster` mounts waits;
  one added during server rendering is dropped (Reka queues only in the
  browser). (2) Swipe to dismiss is off, and toasts sit in a plain column in
  the bottom-end corner, the newest at the bottom, scrolling once they fill
  the screen: Reka's swipe and stacked pile move toasts through its CSS
  variables, which only arbitrary-value classes can read, and those are
  banned. Reka's `limit` is not used: it hides the newest of toasts added in
  one tick, and hidden toasts time out unseen. (3) Reka closes every open
  toast on an Escape pressed anywhere on the page (one meant for a dialog,
  say). With focus in the toast list, `Toaster` cancels the key and closes
  only the focused toast and moves focus to the list; elsewhere it leaves Reka's behaviour, because cancelling the
  key would keep a native dialog or popover open. (4) `Toaster` times toasts itself: Reka's pause bookkeeping loses track
  (its keyboard close marks timers running while other toasts are paused,
  and it stops listening once the list empties), so Reka gets no timeout
  and each toast counts down in `ToastList`, paused while the list holds
  focus or the pointer or the window is in the background. A ticket for
  Reka upstream. (5) Warning and danger
  toasts announce at once, the rest politely. (6) Not built: `toast.promise`
  and toasts anchored to an element, which the catalog doesn't ask for.
- 2026-11-15 P1-11: calls in `badge`, decided by the agent. Each status
  variant uses its `-subtle` pair (`primary` its `primary-subtle`, `neutral`
  `muted`), not the solid fill: a badge is a label, and the subtle pairs are
  checked text pairs. `size` is `sm | md`, as the catalog row names.
- 2026-11-15 P1-10: calls in `card`, decided by the agent. (1) The card
  declares a component token, `--h-card-radius` (falling back to
  `--h-radius-lg`), mapped in `theme.css` as `rounded-card`, as `button`,
  `input` and `dialog` did; it adds a token and changes none. (2) `Card` and
  `CardTitle` take `as` (a `div` and an `h3` by default) so a card can be a
  `section` or `article` and its title fit the page outline. (3) `outline`
  is a border on no fill. Gap for a theme task: in light mode the page
  `background`, `surface` and `surface-raised` are all the same white, so
  with the `shadow: none` knob the two variants still look alike; only a
  raised surface distinct from the page would separate them. (4) In dark mode `border` equals `surface-raised`, so the
  default card's border disappears into its fill; the fill still stands
  out from the page, so this is left for a theme task to weigh.
- 2026-11-15 P1-09: calls in `tabs`, decided by the agent. (1) `variant`
  and `orientation` are `Tabs` props that reach the list and triggers by
  `provide`/`inject`. (2) The active tab is styled with Tailwind's
  `aria-selected:` (Reka marks it `aria-selected="true"`), so no theme
  variant was added. (3) Not built: `TabsIndicator` and manual activation,
  which the catalog row doesn't list. (4) Reka writes `dir="ltr"` on the tabs
  root and on the list's focus group whenever no app direction is set (and
  its `ConfigProvider` defaults to `ltr`), forcing an RTL page's tabs left to
  right. `Tabs` and `TabsList` render their own elements (`as-child`) and
  write no `dir` unless `Tabs` gets one, so layout and arrow keys follow the
  page; an explicit `dir` on `Tabs` sets both. (5) Line tabs draw the rule on each tab (2px, `border`
  token) rather than one rule under the list, so wrapped rows keep it.
- 2026-11-15 P1-08: calls in `tooltip`, decided by the agent. (1) No
  tooltip token exists, so the tooltip inverts the page: `bg-foreground`
  with `text-background`, a checked text pair in both modes. (2) Its
  open-state axe check runs on the tooltip itself: like every portalled
  overlay it sits outside the page's landmarks, which axe's `region` rule
  flags on the whole page. (3) The provider sets Reka's
  `ignoreNonKeyboardFocus`: otherwise a menu or dialog returning focus to
  the trigger after a click opens the tooltip. (4) Gap: the visual baseline
  shows no open tooltip, since an open one on load trips the every-demo axe
  check (the runner limit noted at P1-06).
- 2026-11-15 P1-07: calls in `dropdown-menu`, decided by the agent. (1) A
  danger item reads `danger-subtle-foreground` (and `danger-subtle` when
  highlighted), not `text-danger`: status fills aren't text (P0-05). (2) The
  sub trigger's chevron follows Reka's menu direction (its root context),
  which also drives the arrow keys; Reka defaults to LTR, so an RTL app sets
  `dir` on Reka's `ConfigProvider`. (3) The demo starts closed and the
  menu's own test opens it (and a submenu) for axe, as for `select`. (4) Not
  built: `DropdownMenuGroup`, `Arrow` and `Filter`, which the catalog row
  doesn't list. (5) The spec gained a `DropdownMenuTrigger` `disabled` row
  during the build: Reka's trigger has the prop, and the docs check requires
  every typed prop in the spec. (6) Gap for a theme task: the resting danger
  item puts `danger-subtle-foreground` on `surface-raised`, a pair the theme
  generator doesn't check (it checks it on `danger-subtle`); axe passes it in
  the default theme. (7) A long menu is capped with Reka's
  `--reka-dropdown-menu-content-available-height` in a style binding (an
  arbitrary-value class is banned) and scrolls. (8) The 4 between trigger and
  menu is Reka's `side-offset`, a number in pixels its API takes; no spacing
  token maps to it, and a caller's value wins.
- 2026-11-15 P1-06: calls in `select`, decided by the agent. (1) `size`,
  `invalid` and `placeholder` are `SelectTrigger` props (what they style);
  the root holds `v-model`, `v-model:open`, `disabled`, `name`, `required`.
  (2) The list uses Reka's `item-aligned` position: `popper` needs Reka's
  `--reka-select-*` variables in arbitrary-value classes, which `registry/`
  bans. (3) The trigger renders its own hidden native `select` for forms,
  as the other controls do: Reka's can't take focus when validation fails.
  It lists every registered option (so autofill works) and lies over the
  trigger in a positioned box, which is `display: contents` when the select
  has no `name`, so unnamed selects keep their layout. Reka always gets
  `null` rather than `undefined`, or it keeps its own value and shows a
  choice the parent rejected. (4) An open list hides the page
  (the modal listbox pattern, so axe on the whole page flags the hidden,
  focusable triggers), so the demo starts closed: the every-demo axe check
  sees the page, and the select's own test opens the list and checks it on
  its own, after its fade-in. Gap: the visual baseline shows no open list,
  since the runner can't click (as for the dialog, P0-12); a runner hook
  that opens a demo's list before the screenshot would close it.
- 2026-11-15 P1-05: calls in `switch`, decided by the agent. (1) A new lib
  item `form-control` holds what `checkbox`, `radio-group` and `switch`
  share: handing focus from the hidden form input to the control and firing
  `input`/`change` on user changes. Reka, given an `id`, copies the text of
  any `[for=id]` label (hidden marks included) into a stale `aria-label`;
  `switch` passes the caller's `aria-label` to override it,
  and `checkbox` and `radio-group` (Reka builds an unescaped selector)
  renders its own button with `as-child`, so Reka never gets the `id`. (2)
  The switch thumb slides with `margin-inline-start`, so it follows the
  element's own direction. Tailwind's `rtl:` also matches an LTR switch
  inside an RTL page, and a `:dir(rtl)` variant is rewritten by the
  production build into `:lang(…)` (a test checks the built CSS). (3) The
  switch thumb carries a transparent border and the radio dot is drawn by a
  border in its own colour: when Windows forces colours, backgrounds drop
  and borders take the system text colour, so both stay visible. (4) Hover uses
  `muted-foreground` (off) and `primary-hover` (on), and the thumb
  `shadow-sm`, as other controls do. (5) Items stay at 0.1.0 while they
  change before the first registry publish (P1-18); versions start moving
  from that publish on. The exception was `icon`, already part of P0.
- 2026-11-15 P1-04: two calls in `radio-group`, decided by the agent. (1)
  `orientation` sets the layout only. The ARIA radio group pattern moves
  with all four arrow keys, and Reka narrows them to one axis when given an
  orientation, so Reka gets none; as a result the group has no
  `aria-orientation` (optional for a radio group). (2) Each item renders a
  native radio input under its radio for forms, instead of Reka's: Reka's
  input submits the field with an empty value (`plan=`) when nothing is
  chosen and sits at the corner of a far ancestor, where the browser's
  validation bubble then points. `required` needs `name`, as it does for
  Reka, and is only announced with one. The hidden inputs of `checkbox` and
  `radio-group` hand focus to the visible control (form validation focuses
  them) and fire `input` and `change` on the form, as native controls do.
- 2026-11-15 P1-03: three calls in `checkbox`, decided by the agent. (1) A
  disabled checkbox dims only its box; the label text turns
  `muted-foreground` instead of half opacity, which failed axe contrast in
  light mode. Disabled text is exempt from WCAG 1.4.3, but readable is
  better and keeps axe at zero. (2) `theme.css` gains `state-checked`,
  `state-unchecked` and `state-indeterminate` variants, like `state-open`
  (P0-12), for Reka's `data-state` without arbitrary variants. (3) The
  `icon` item gains `check-sm` and `minus-sm` (12px filled Fluent glyphs; a
  20px regular stroke is too thin drawn at 10–14px in a 14–20px box) and
  moves to 0.2.0, so projects that installed 0.1.0 see the change. Like
  `state-open`, the new variants live in the shared `theme.css`, which
  `heart-ui add` won't update in an existing project: `checkbox` depends on
  the per-item `css` field the CLI task builds (P0-10 answer). (4) The
  checkbox renders its own hidden native input for forms, so indeterminate
  submits nothing and fails `required`, as a native checkbox does. Reka also
  reads a name from a Reka `Field` wrapper; `form` (P2-19) must pass the
  name through `Checkbox`, not a Reka `Field`.
- 2026-11-15 P1-02: tokens.md has horizontal control padding
  (`control-px-*`) but no vertical one, and control padding must use
  tokens. Chose (delegated to the agent): the textarea uses
  `py-control-px-sm` (0.5rem) at every size, and shares `input`'s radius
  (`rounded-input`) instead of a new token. Why: at default density, 0.5rem
  is within a pixel of `input`'s text inset at `md` and `lg`, and one empty
  line is 2px taller than an input (its border); at `sm` it is 6px taller.
  Other densities scale padding and control heights differently, so the gap
  grows a little (compact `md`: 4px). `size` sets padding and text; the
  height comes from `rows` or the content. A `control-py-*` token would
  need a task that adds tokens.
  **Decided (agent, delegated by the maintainer, 2026-11-15):** keep it; no
  new token. Revisit only if a later multi-line control (a combobox list, a
  tag input) needs to line up exactly with an `input`.
- 2026-11-15 P1-01: the label's required marker needs a glyph, but the
  Fluent set has no asterisk icon, and user-facing text must enter by prop.
  Chose (delegated to the agent): an `aria-hidden` `*` after the text, in
  `muted-foreground`; screen readers hear the `requiredLabel` prop (default
  `required`) instead. Why: the `*` is a symbol no one reads, and the
  words a screen reader speaks still enter by a `*Label` prop. Not
  `text-danger`: status fills aren't used as text (P0-05 below).
  Open for the maintainer (review r1): with `required` on the control too,
  as the spec advises, screen readers say "required" twice ("Email
  required, edit text, required"). The catalog row asks for the hidden
  text, so it stays; the alternative is no hidden text, relying on the
  control's own `required`.
  **Decided (agent, delegated by the maintainer, 2026-11-15):** keep the
  hidden text and the `*`. The hidden text still tells a screen reader user
  a field is required when the control lacks `required` (a custom control,
  a form that validates in script); one extra word is the smaller cost.
- 2026-11-14 P0-13: no doc names the tool that reads a component's types
  for the API table. Chose (delegated to the agent): `vue-component-meta`
  3.3.14, a dev dependency of `apps/docs`. Why: it is the Vue language
  tools' own extractor, the same release as `vue-tsc`, so the table reads
  types exactly as the typecheck does. `apps/docs` also pins `vite` 5.4.21,
  the version VitePress 1.6.4 bundles, so `@tailwindcss/vite` binds to it
  and not to the playground's Vite 8.
  **Answered (maintainer, 2026-11-15):** approved.
- 2026-11-14 P0-13: an item's Markdown already has hand-written Props,
  Slots and Events tables, and the task asks for an API table generated
  from the types. Chose (delegated to the agent): the docs page keeps the
  Markdown as written and adds a generated `## API` section before
  `## Props`. Why: the hand-written tables carry notes the types don't, and
  agents read the same Markdown raw. Revisit at the P0-14 review: either
  drop the hand-written tables or keep both.
  **Answered (maintainer, 2026-11-14):** keep the hand-written tables as the
  spec; the docs page shows one merged table per section (types and defaults
  from the code, notes from the spec), and the build fails when they
  disagree. Moved into
  [conventions.md, Docs site](conventions.md#docs-site).
- 2026-11-14 P0-13: an item's Markdown links to repo docs
  (`../../../docs/layout-rules.md`), which the docs site doesn't publish
  yet, and VitePress fails the build on a dead link. Chose (delegated to
  the agent): links to another item's Markdown become that item's page;
  other relative links become their plain text. Why: P2's agent-docs task
  publishes `layout-rules.md` and `tokens.md`; it can turn those links back
  on.
  **Answered (maintainer, 2026-11-14):** publish `layout-rules.md` and
  `tokens.md` now as `/guide/` pages and link to them; other repo docs stay
  plain text. Moved into [conventions.md, Docs site](conventions.md#docs-site).
- 2026-11-14 P0-13: the live preview runs in an `iframe` of a bare
  `/demo/<name>` page, answering the P0-12 entry below. VitePress's base
  styles are unlayered and override Tailwind's layered utilities, so demo
  pages reset every property to the layered value (`all: revert-layer`).

- 2026-11-14 P0-12: no doc names the enter and exit animations for overlays,
  or how to style Reka's `data-state` without arbitrary variants
  (`data-[state=open]:`). Chose (delegated to the agent): `theme.css` adds
  `animate-fade-in`, `-fade-out`, `-pop-in` and `-pop-out`, timed by
  `--tre-duration-normal` (0 ms under reduced motion), and the custom
  variants `state-open` and `state-closed`. Why: no animation package is
  named, and every later Reka part with `data-state` (popover, select,
  tooltip, drawer) reuses them. Like `--radius-dialog`, they move into
  `item.json`'s `css` field with the CLI task.
- 2026-11-14 P0-12: the visual runner can't click, so a dialog demo that
  starts closed records only its trigger buttons. Chose (delegated to the
  agent): the dialog demo opens its main dialog on load. Why: Definition
  of done 3 and 4 need the open dialog under axe and in the baseline, and
  the runner has no hook for a click before the screenshot. P0-13 should
  make sure the docs page's live preview doesn't open a modal over the page
  (for example, render the preview in an iframe).

- 2026-11-12 P0-04: the task says `theme` "sets the theme file", but no
  theme file exists before P0-05, and `data-theme="dark"` already means dark
  mode in tokens.md. Chose: `theme` sets `data-tre-theme="<name>"` on
  `<html>` (default `default`, only `[a-z0-9-]+` accepted); P0-05 loads the
  theme's CSS by that attribute. Why: keeps `data-theme` for dark mode.
- 2026-11-12 P0-04: where does "the placeholder demo" live? Chose:
  `registry/ui/placeholder/Placeholder.demo.vue`, an item, with
  `/demo/<name>` named by the item folder. Why: P0-07 and P0-09 check it as
  an item (`check:item placeholder`).

- 2026-11-13 P0-10: a component token (`--tre-button-radius`) must fall
  back to its semantic token, but `registry/` bans arbitrary values such as
  `rounded-(--tre-button-radius)`. Decided by the agent (maintainer
  delegated decisions): `theme.css` maps each component token as a theme
  key with its fallback (`--radius-button: var(--tre-button-radius,
  var(--tre-radius-md))`), used as `rounded-button`. `cn()` learns each
  new key (`registry/lib/utils`).
- 2026-11-13 P0-10: the button spec said the spinner replaces the
  `leading` slot, and also that the width doesn't change when `loading`
  toggles; a leading icon of another size, or an empty slot, broke the
  second. Decided by the agent: the spinner always sits over the content,
  which turns transparent but stays in place and in the accessibility tree.
  The spec now says so.
- 2026-11-13 P0-10: tokens.md has `primary-hover` and `primary-active` but
  no hover or pressed tokens for `danger` or `muted` (secondary). Decided
  by the agent for now: `danger` darkens with an opaque `brightness-95` and
  `-90` filter (never a translucent fill), and secondary has no separate
  pressed color. Answered 2026-11-13 by the maintainer: add
  `danger-hover`, `danger-active` and `muted-active`, following primary's
  steps (light 700/800, dark 300/200; muted-active neutral-300 light,
  neutral-600 dark).
- 2026-11-13 P0-10: a component token's mapping lives in the shared
  `theme.css` and the `utils` item's `cn()` config, which `heart-ui add`
  won't update in a project that already has them. Answered 2026-11-13 by
  the maintainer: each item carries its mapping in `item.json`'s `css`
  field (`@theme inline { --radius-button: … }`) and `heart-ui add` merges it
  into the user's `theme.css`; `cn()` recognises component utilities by
  pattern (any `rounded-<word>`) instead of a hand-kept list. Built in the
  CLI task.
- 2026-11-13 P0-10: conventions name the file `Button.vue`, but
  eslint-plugin-vue's `multi-word-component-names` rejects single-word
  names. Decided by the agent: keep the rule and give each component a
  `Trev`-prefixed name with `defineOptions` (`TrevButton`), as `Icon` does.
  **Answered (maintainer, 2026-11-15):** the prefix is `H` (`HButton`), and
  every `tre` name becomes Heart UI's: tokens `--h-*`, `data-heart-theme`,
  keyframes `heart-*`.
- 2026-11-13 P0-10: registry items aren't npm packages, but the definition
  of done asks for a changeset. Decided by the agent: an empty changeset
  (no package bump) whose summary describes the item.

- 2026-11-12 P0-07: the visual runner walks every theme in
  `registry/themes/`, but the playgrounds load only the default theme's
  `tokens.css`, so a second theme would render as the default. Decided by
  the agent (maintainer delegated decisions): keep one theme's CSS until
  the first preset theme lands; that task scopes each theme under
  `[data-tre-theme="<name>"]` and loads them all in the playgrounds.
  **Answered (maintainer, 2026-11-15):** ok.
- 2026-11-12 P0-07: visual baselines need human approval, but the
  maintainer reviews only the final product. Decided by the agent: generate
  the baselines with `pnpm test:visual --update` and flag them in the
  summary. Answered 2026-11-13: the maintainer approved the placeholder and
  button baselines (light and dark) and marked P0-05 to P0-10 done.
  Answered 2026-11-15: the maintainer approved the input and dialog
  baselines (light and dark) and marked P0-11 to P0-14 done. Later the same
  day: approved the label and textarea baselines (light and dark).
- 2026-11-12 P0-05: tokens.md says `primary` is "any CSS color", but no doc
  names a color library. Answered by the maintainer: add `culori` (4.0.2)
  and parse with it; translucent colors are rejected. `@types/culori`
  (4.0.1, devDependency) approved by the maintainer too. The OKLCH math,
  clamping and contrast stay hand-written.
- 2026-11-12 P0-05: tokens.md names the `shadow` knob values but not the
  shadows. Chose: `soft` is a wide, faint blur, `crisp` a tight, darker
  one, all `oklch(0 0 0 / a)`. Why: closest to common UI kits; revisit with
  the visual baselines.
- 2026-11-12 P0-05: Tailwind v4 has no theme namespace for durations or
  z-index (tailwindcss.com/docs/theme, 2026-11-12). Chose: `@utility`
  classes in `theme.css`: `duration-fast|normal|slow` and
  `z-sticky|overlay|modal|popover|toast|tooltip`. Why: arbitrary values are
  banned in `registry/`.
- 2026-11-12 P0-05: tokens.md's semantic table named steps that fail its
  own contrast rule (every scale shares the table's lightness, so a 500
  step on neutral-950 is about 4.2:1 for any hue); the generator moved 11
  tokens for the default theme. Answered by the maintainer: change the
  table to passing steps. Light `border-control` 500; dark
  `muted-foreground` 300, `subtle-foreground` 400, `border-control` 500,
  `primary` / `-hover` / `-active` 400 / 300 / 200, `ring` primary-500 (its
  own step, no longer shared with `primary-hover`), each status 400. The
  default theme now needs no moves (tested). The moves stay for custom
  knobs: a background that moves takes `primary-hover`, `primary-active`
  and `ring` with it. `disabled-foreground` isn't checked (WCAG 1.4.3).
- 2026-11-12 P0-05: status colors (`danger`, `warning`, ...) are fills;
  tokens.md pairs only their `-foreground` and `-subtle-foreground`. Chose:
  don't check `text-danger` on page backgrounds. Decided by the agent
  (maintainer delegated decisions): components don't use status fills as
  text. The first component that needs error or status text (input, P0-11)
  adds `<s>-text` tokens checked on `background` and `surface`, in a task
  that says to add tokens.
  **Answered (maintainer, 2026-11-15):** ok.
- 2026-11-12 P0-05: the playgrounds set `data-tre-theme` from `?theme=`,
  but `tokens.css` is scoped to `:root` and only the default theme exists.
  Chose: leave per-theme scoping to the first preset theme and the P0-07
  visual runner. Why: tokens.md defines `:root` output; scoping changes
  the file shape for every theme.

- 2026-11-12 P0-06: tokens.md bans the `dark:` variant but does not mention
  CSS `light-dark()` or `color-mix()`. Chose: `no-raw-values` reports
  `light-dark()` as a dark variant (it styles each mode separately, which
  tokens own) and allows `color-mix()` when its colors are all tokens
  (`color-mix(in oklab, var(--tre-primary) 50%, transparent)`). Why: same
  intent as the `dark:` ban; token-only mixes are how translucent overlays
  are written.

- 2026-11-12 P0-06: tokens.md's lint rule section lists five kinds of raw
  value, but constitution II and CLAUDE.md also ban pixel and rem literals
  and say the plugin enforces it. Chose: `no-raw-values` also reports `px`
  and `rem` literals. Why: the constitution is the stricter source; numeric
  spacing utilities (`p-4`) stay allowed.
- 2026-11-12 P0-08: registry.md lists which `meta` fields apply to each
  kind but not which are required. Chose: only `version` is required; a
  field that doesn't apply to the kind fails. Why: no doc says `tier` or
  `useWhen` is mandatory; the first component and block tasks should
  decide, and the build then requires them per kind.
  **Answered (maintainer, 2026-11-15):** ok.
- 2026-11-12 P0-08: item files imported each other by relative path,
  which breaks once the CLI writes `ui` and `lib` under different aliases.
  Decided by the agent (P0-10 review): registry code imports shared code as
  `@/lib/...`, the `lib` alias registry.md names, mapped to `registry/lib`
  in the repo's tsconfig and Vite configs; the registry build rejects a
  relative import that leaves its item.
- 2026-11-12 P0-08: no doc limits item names. Chose: lowercase letters,
  digits, `-` and `_`, starting with a letter or digit. Why: the name is
  both a file name (`r/<name>.json`) and a URL segment, and two names that
  differ only in case would overwrite each other on macOS. P2-03 plans a
  `blocks/_fixtures` folder of sample data, which this rule and the fixture
  rule both reject; P2-03 should add an exemption (for example, skip
  folders starting with `_`).
- 2026-11-12 P0-08: `@iconify/vue` loads icon data from the Iconify API at
  runtime, so SSR output and visual baselines depend on the network. Chose:
  keep the online loader for now. Why: the task names Iconify only; P0-07
  should decide on bundled data (`@iconify-json/fluent` with
  `addCollection`) when it builds the SSR and visual tests.
  **Answered (maintainer, 2026-11-15):** bundle the icon data.
- 2026-11-12 P0-08: is a folder without `item.json` an error? Chose: a
  folder under `ui/`, `blocks/` or `layouts/` holding only demos
  (`*.demo.vue`), tests (`*.test.ts`), docs (`*.md`) and dotfiles is a
  fixture and is skipped (the P0-04 placeholder); dot-folders are ignored;
  any other folder without `item.json`, and any file sitting directly under
  a kind folder, fails the build. Why: fixtures stay out of the shipped
  registry, and a forgotten `item.json` still fails.
- 2026-11-12 P0-08: validating against the upstream JSON schema needs a
  validator, which no doc names. Chose: `ajv` 8.20.0 (the schemas are
  draft-07). Why: the standard JSON Schema validator for Node. Proposed in
  the pull request.
  **Answered (maintainer, 2026-11-15):** approved.

- 2026-11-12 P0-03: conventions name ESLint with eslint-plugin-vue and
  Prettier, but not the packages that make them work together. Chose: add
  `typescript-eslint` (parser for `.ts` and `<script lang="ts">`),
  `@eslint/js` (core recommended rules) and `eslint-config-prettier` (turns
  off rules that clash with Prettier), approved by the maintainer. Why: the
  setup eslint-plugin-vue's user guide prescribes; TypeScript can't be
  linted without a TS parser.
- 2026-11-12 P0-03: "newest stable release" (TypeScript 7.0.2) conflicts
  with `vue-tsc`, which conventions require. `vue-tsc` 3.3.14 fails on TS 7
  (it has no JS compiler API) and `typescript-eslint` 8.72.2 accepts only
  `<6.1.0`. Chose: pin TypeScript 6.0.3, approved by the maintainer. Why:
  newest release that `vue-tsc` and `typescript-eslint` support; revisit
  when both support TS 7.

- 2026-11-20 P2-04: `audit` needs to parse `.vue` files, but no doc names a
  parser for the CLI. Chose: a small in-house SFC, template and script
  scanner in `packages/cli/src/audit/scan.ts`; A2 imports `findProblems`
  from `packages/eslint-plugin/src/raw-values.ts` by relative path, bundled
  into the CLI by tsdown. Why: CLAUDE.md forbids an unnamed dependency,
  and one shared detector keeps A2 equal to `no-raw-values`.
  Decided by the agent (delegated).
  **Revised in review (2026-11-20):** A2 needs a real JS/TS tree to read
  strings the way the lint rule does; a hand-written walk kept diverging
  and was super-linear on crafted input. Chose: `@babel/parser` 8.1.2
  (ESTree plugin) as a dependency of `heart-ui`, for scripts and template
  expressions; templates keep the in-house scanner. **Approved by the
  maintainer** at the review cap (2026-11-20).
- 2026-11-20 P2-04: the checklist doesn't define "data region" (A5) or
  "view" (A4) for a static check. Chose: the definitions in
  `docs/sdlc/changes/2026-11-20-m-p2-04-audit.md` (Decisions): a region is
  a `v-for` over data (not a number, array literal, `const` array, or a
  loop of controls) or a table, and the file must show loading, error and
  empty; a dialog's content is its own view and only one branch of a
  `v-if` chain counts. Why: closest to layout-rules.md that a file can
  prove without rendering; axe and the benchmark's render cover the rest.
  Decided by the agent (delegated).

- 2026-11-20 (agent-first proposal): which parts of the proposal join the
  plan? Chose, with the maintainer: an always-loaded API index in
  `AGENTS.md`, a generated skill, a committed `<name>.api.json` snapshot
  per item and type-checked spec examples (P2-57 to P2-59, and P2-50
  widened). Kept as they are: the `heart-ui` CLI, Vite support, unprefixed
  component names, the MCP server (P2-49) and the benchmark gates (80% at
  beta, 90% at 1.0). Specs stay in `<name>.md`: the docs build already
  checks their API tables against the code with `vue-component-meta`, which
  covers the proposal's typed `defineSpec` files. **Answered (maintainer,
  2026-11-20):** adopt items 1 to 3 only.

- 2026-11-20 P2-57: the task says the registry build writes the API
  snapshots, but the build never writes into `registry/`, and extracting in
  every build added 2.2 s to each run. Chose: `pnpm registry:api` writes
  and checks them; the `registry:build` package script runs
  `registry:api --check` first, so `pnpm check` and `check:item` fail on a
  stale snapshot, while the build script itself only checks that each
  snapshot exists. Why: same guarantee without slowing the many test
  builds. Decided by the agent (delegated).

- 2026-11-20 P2-57: `lib/icon` exports a component (`Icon`, a
  `defineComponent` in `icon.ts`), but snapshots cover only `.vue`
  components re-exported as `default as X`, the docs build's rule. Chose:
  leave `icon` without a snapshot for now and record it; extend the
  extraction to named `.ts` component exports when a second such item
  appears. Why: one item, and its API is a single `name` prop. Decided by
  the agent (delegated).

- 2026-11-20 P2-58: `strictTemplates` reports `id`, `aria-label` and
  `@click` on every registry component, though Vue passes them to the
  root element and the specs rely on that. Chose: keep `strictTemplates`
  for spec examples, and blank out before checking only what falls
  through: global HTML attributes, `aria-*`, `data-*` and element events
  on any component, form attributes and events only on one that renders a
  native field, never field state (`value`, `checked`). Any other unknown
  prop or event fails. Why: the task's made-up prop still fails, and the
  conventions' fallthrough attributes don't. Decided by the agent
  (delegated).

- 2026-11-26 Themes: every preset's light-mode primary read as too dark
  (the maintainer asked for more vibrant colours). Step 600 sits at
  lightness 0.446, where the gamut cuts chroma, and carried white text at
  7 to 8.5:1, far past the 4.5:1 needed. Chose: light `primary` at step
  500, hover 600, active 700; the focus ring moves to 800 so it stays off
  the fill and its states and still reaches 3:1 on white. Forest's chroma
  drops from 0.15 to 0.12 so white text on its 500 passes with no moves.
  Added a sixth preset, `rose` (hue 5). Decided by the maintainer
  (step 500, rose) and the agent (ring step, forest chroma).
  The maintainer then asked for `graphite` to be near black, which no
  primary knob can reach while the fill is a fixed step. Chose: a primary
  with chroma 0.04 or less (the neutral knob's range) maps the fill to 900
  in light mode and 50 in dark, hover and pressed one and two steps in,
  ring 500. Why: shadcn's neutral theme works the same way, and it needs
  no new knob. Decided by the agent.

- 2026-11-27 P2-14: the catalog row says `table` "scrolls inside its own
  container" but not where `class` and attributes go, nor how keyboard
  users reach a scrolling table. Chose: `Table` renders a container `div`
  that takes `class` and attributes (the root element, per the API rules,
  so a height set there scrolls the rows), and the container gets
  `tabindex="0"`, and `role="region"` named by the caption, only while the
  table overflows it. `TableHead` declares `scope`, since spec examples
  may only pass global attributes through, and renders `scope="col"`
  inside `TableHeader`. Why: axe's `scrollable-region-focusable` needs a
  scrolling region to be reachable, and a tab stop on every table that
  fits is noise. Decided by the agent (delegated).

- 2026-11-27 P2-15: the catalog row gives `drawer` a `side` (start, end,
  bottom) and a content `size`, but not which part takes `side`, what
  `size` means on the bottom, or how the slide follows the text direction.
  Chose: `side` (default `end`) and `size` are `DrawerContent` props, as
  `dialog` keeps its look props on the content; `size` caps a side
  drawer's width (24, 32, 48 rem, as `dialog`) and a bottom drawer's
  height (a third, a half, three quarters of the window). A side panel
  slides by animating `inset-inline-start` or `-end` from -100% inside a
  layer as wide as the panel, since `translate` is physical and `:dir()`
  and `rtl:` are ruled out; the keyframes live in `DrawerContent.vue`'s
  private layer, as `accordion`'s do, so `@heart-ui/theme` is unchanged.
  Why: closest to `dialog` and shadcn's sheet, and correct in right-to-left
  text. Decided by the agent (delegated).

- 2026-11-28 P2-16: the catalog row gives `combobox` the parts Input,
  Content, Item, Group, Empty and a `filter` prop, but no group heading
  part, no word on what the field shows for the chosen value, and nothing
  on `required` or clearing. Chose: `ComboboxGroup` takes a `heading` prop
  (no Label part); the field shows the chosen item's text, which items
  register by rendering hidden in place while the list is closed, and
  `ComboboxInput`'s `displayValue` overrides it for async lists;
  `ComboboxInput`'s `v-model` is the typed text; `name` submits the value
  through Reka's hidden field. `required`, a clear button and multiple
  choice are left out until a task asks for them. Why: closest to `select`,
  and Reka shows the raw value by default. Decided by the agent
  (delegated).

- 2026-11-28 P2-17: the catalog row gives `empty-state` the props `title`
  and `description` and the slots `icon` and `actions`, but not the title's
  element, whether it has a live role, or how the icon is framed. Chose: the
  title is a `div` (as `alert`), no live role, and the `icon` slot sits in a
  muted circle hidden from screen readers; `title` is required and
  `description` optional. Why: the heading level depends on the page, the
  state shows on load rather than as news, and one icon look across
  screens. Decided by the agent (delegated).

- 2026-11-28 P2-18: the catalog row gives `sidebar` Reka Collapsible, the
  parts Header, Content, Group, Item, Footer, Trigger and
  `v-model:collapsed`, and says it becomes a drawer below 768 px, but not
  what opens that drawer, how a group is named, or what a collapsed item
  shows. Chose: `Sidebar` is a `CollapsibleRoot` rendered as a `nav` named
  by `navLabel`; below 768 px CSS hides it and the same slot renders in a
  start `drawer` opened by a second model, `v-model:open`, which the
  page's own menu button sets (no provider part); the drawer closes on an
  item click and when the window grows past the breakpoint.
  `SidebarTrigger` works only inside `Sidebar`. `SidebarGroup` takes a
  `heading` prop, as `combobox`; collapsed, headings and item text are
  visually hidden and only each item's `leading` icon shows; an `asChild`
  item's own content is clipped to the rail instead. No tooltip on
  collapsed items. Why: SSR-safe with no hydration mismatch, closest to
  `drawer`, `breadcrumb` and `combobox`, and nothing beyond the catalog
  row. Decided by the agent (delegated).

- 2026-11-28 P2-20: the layout catalog gives `app-shell` the regions
  `sidebar`, `topbar` and `default`, but not whether the shell or the page
  renders the `Sidebar`, what opens it below 768 px, which states the shell
  renders, or who owns `main` (the galleries already wrap every demo in
  one). Chose: `AppShell` renders the `Sidebar` (its slot takes the
  sidebar's parts), passes `v-model:collapsed`, `navLabel` and `closeLabel`
  through and owns the drawer's open state behind a topbar `Menu` button
  (visible text, since `icon` 0.2.0 has no menu icon); it renders the
  page's only `main`, so galleries and the test harness wrap layout demos
  in a `div`; `meta.states` is `long` only, since empty, loading and error
  belong to the blocks in `default`. Why: one shell owns navigation and
  landmarks for every screen (layout-rules.md, Page structure), and a
  nested `main` fails axe. Decided by the agent (delegated).

- 2026-11-28 P2-20 (open, for a later task): `init` maps the `layouts`
  alias to `@/layouts`, which in a Nuxt project is `app/layouts`, the
  folder Nuxt scans for its own page layouts. `app-shell` is the first item
  installed there, so Nuxt may register `app-shell/AppShell.vue` (and its
  `index.ts`) as nested layouts. Not changed here: it is the CLI's alias
  decision (P1-14, P2-50). Options: point Nuxt's `layouts` alias at
  `@/components/layouts`, or keep it and document wrapping `AppShell` in
  `layouts/default.vue`. Raised by the P2-20 code review.

- 2026-11-28 P2-21: the layout catalog gives `list-filters` the regions
  `header`, `filters`, `data` and `pagination`, but not what the layout
  renders itself or which states it lists. Chose: `ListFilters` only
  arranges named slots (filters `gap-md` above the data, pagination on the
  trailing side, the header `section-gap` above), drops a region with no
  content, renders no landmark (it goes in `app-shell`'s `main`), and takes
  `loading` to set `aria-busy` on the data region; `meta.states` lists all
  four, which its demo's data region renders. Why: the list rules in
  layout-rules.md are about arrangement, and the blocks that fill the
  regions are their own tasks. Decided by the agent (delegated).

- 2026-11-28 P2-21: layout-rules.md paginates past 50 rows, but the demo
  fixtures hold 36 customers. Chose: the `default` demo state pages them
  10 at a time, so the pagination region shows in the gallery and its
  screenshots; `long` shows all 36 unpaged. Why: a larger fixture would
  change every block demo that uses it. The demo comment says the real
  rule. Raised by the P2-21 code review. Decided by the agent (delegated).

- 2026-11-28 P2-22: the layout catalog gives `list-detail` the regions
  `header`, `list` and `detail`, and the responsive rules say it shows one
  pane at a time below 768 px, but not how a page picks the pane or goes
  back. Chose: `v-model:open` (a record is open) picks the pane below
  768 px; the layout renders a Back button (`backLabel`) above the detail
  that sets it to false, and moves focus to the pane that appears. From
  768 px the list takes a third of the row (Tailwind's grid thirds, no new
  token). Why: the page owns its records and selection; the layout owns
  the arrangement and the way back. Decided by the agent (delegated).

- 2026-11-29 P2-23: the layout catalog gives `dashboard` the regions
  `header`, `stats`, `main` and `aside`, and the docs name only one
  breakpoint (768 px). Chose: `Dashboard` arranges named slots; main and
  the aside sit side by side from Tailwind's `lg` (1024 px), main two
  thirds and the aside the trailing third, and stack below it; no
  `loading` prop, since a dashboard has several data regions. Why: beside
  the 16rem sidebar a third of a 768 px window is too narrow for an
  activity feed or a chart. Worth a line in layout-rules.md (Responsive)
  if it holds. Decided by the agent (delegated).

- 2026-11-29 P2-19: the form decision record (P2-02) plans a field context
  of our own that each control reads, but Reka UI 2.11.0 (pinned) ships
  `Field` and `Form` primitives (marked Alpha) whose `Checkbox` and
  `Select` already read a `FieldRoot`. Chose: `FormField` renders Reka's
  `FieldRoot` (no `name`, so Reka's hidden inputs stay off) with `invalid`
  from our errors, and `FormLabel`, `FormDescription` and `FormMessage`
  render `FieldLabel`, `FieldDescription` and `FieldError`; `input`,
  `textarea` and `combobox` join the field through
  `injectFieldRootContext`. The Standard Schema layer stays ours, since
  Reka's `Form` has no schema support and submits raw values. The field
  hears blur, input and change from native events bubbling to it rather
  than an event bus. Why: Constitution I (ids and ARIA come from Reka).
  The user chose it when asked.
  Open: `switch` and `radio-group` don't join a Reka field in 2.11 (Reka
  v3 adds it); they bind the slot's `field` until then. `checkbox` joins
  but has no invalid look. The demo validates with `validate`, not a
  schema library, since adding valibot or zod as a dev dependency needs
  approval (proposed in the PR).

- 2026-11-29 P2-24: the layout catalog says a `steps` prop turns
  `form-page` into a wizard, but `stepper` is Phase 3 (P3-05) and no doc
  says who owns the current step or where the form element goes. Chose:
  `steps` (titles) and a 1-based `step` that the page owns; the layout
  draws a non-interactive ordered list (`aria-current="step"`, named by
  `stepsLabel`) and moves focus to the current step when `step` changes.
  The layout renders no `form`: the page wraps `FormPage` in `Form`, so
  the footer's submit button belongs to it. `meta.states` leaves out
  `empty`, since a create form's blank fields are its normal view.
  Decided by the agent (delegated).

- 2026-11-30 P2-25: the layout catalog names `settings`' regions but not
  whether `nav` is a landmark, what it holds, or when it sits beside the
  options. Chose: the nav region is a `nav` landmark named by `navLabel`
  (default `Settings`) that takes the page's topic links (no `tabs`, no
  topics prop); it sits beside the options from 1024 px, as `dashboard`'s
  aside, and the options are capped at `content-narrow`. `meta.states`
  leaves out `empty`, as `form-page`. The demo's sidebar marks Settings
  with the `check` icon, since the icon set has no gear yet.
  Decided by the agent (delegated).

- 2026-11-30 P2-26: the layout catalog names `detail-page`'s regions but
  not how they sit or what the summary holds. Chose: the same arrangement
  as `dashboard` (summary full width under the header; main two thirds
  beside the aside from 1024 px), no props but `class`, and all four
  states, since a record's related data can be empty. The demo is one
  customer with their orders and activity. Decided by the agent
  (delegated).

- 2026-11-30 P2-27: the layout catalog names `auth`'s regions but not its
  width, landmarks or states, and `content-narrow` (48 rem) is the only
  narrow width token. Chose: `Auth` is the whole signed-out screen and
  renders its own landmarks (`brand` a `header`, `default` the page's
  `main`, `footer` a `footer`), in one column centered both ways and
  capped at `max-w-sm` (24 rem, as `dialog`'s `sm` size), since a
  two-field form at 48 rem reads as stretched. `meta.states` is `error`
  and `long`: a sign-in form has no empty view and loads nothing.
  Decided by the agent (delegated).

- 2026-11-30 P2-27: layout-rules.md asks for one `page-header` per
  screen, but a signed-out screen's title belongs to its form's card.
  Chose: in `auth` the card's title is the page's `h1` (the job
  `sign-in-card` takes over), and the screen has no `page-header`.
  Decided by the agent (delegated).

- 2026-11-30 P2-27: the item anatomy lists one `<Name>.test.ts`, but the
  `auth` demo carries behaviour of its own (a status per demo state, link
  touch targets) that review asked to test. Chose: a second browser file,
  `Auth.demo.test.ts`, beside `Auth.test.ts`, which tests the layout.
  Decided by the agent (delegated).

- 2026-12-01 P2-28: blocks were to be screenshotted in all six preset
  themes (Definition of done 4, Recipe B), which PR #34 had left open for
  them. **Answered (maintainer, 2026-12-01):** default theme only, as
  layouts: their components' baselines cover the other themes.

- 2026-12-01 P2-28: layout-rules.md says `page-header` actions "collapse
  into a menu past two" below 768 px, but not which stay, nor how a block
  takes actions it must render twice. Chose: actions are data
  (`{ id, label, variant, disabled, loading }[]` and `select(id)`); past
  two, the `primary` action (else the last) stays a button and the rest go
  into a "More actions" menu (`moreLabel`) just before it; CSS picks the
  copy, so SSR markup is the same at every width. Why: a slot of Buttons
  can't be turned into menu items, and the page's primary action stays one
  tap away. Decided by the agent (delegated).

- 2026-12-01 P2-28: Recipe B asks each block's demo to pass `heart-ui
  audit`, whose A1 wants a layout at the root. Chose: a block demo is the
  block in the region of a layout it fits (`page-header` in `detail-page`'s
  `header`), and `tests/layout-audit.test.ts` audits every block demo with
  an `item.json`. Why: the audit checks screens, and the demo then shows
  where the block goes. Decided by the agent (delegated).

- 2026-12-01 P2-28: Recipe B asks each block demo for a switch between
  `empty`, `loading`, `error` and `long`, but `page-header` holds no data
  region. Chose: `meta.states` is `long` only, so the demo switches between
  its normal view and `long`; a page still loading its record passes the
  title it has. Why: the item.json `states` field lists only the states an
  item renders (registry.md, Item metadata). Raised by the P2-28 code
  review. Decided by the agent (delegated).

- 2026-12-01 P2-29: the block catalog names `breadcrumb-bar` but no rule
  says when a trail folds. Chose: from 768 px up to four items show, past
  four the first, a "More pages" menu, the parent and the current page;
  below 768 px past two only the menu, the parent and the current page.
  Router links come through a `link` slot. Why: the root and the parent are
  the links people use most, and the menu keeps every level reachable, as
  `page-header`'s menu keeps every action. Decided by the agent (delegated).

- 2026-12-01 P2-29: when focus falls back to `breadcrumb-bar`'s current
  page after a pointer user's menu closes, the page shows no ring (the ring
  is `focus-visible` only, as on every link). Chose: keep it. Why: WCAG
  2.4.7 asks for a visible indicator for keyboard focus, which it shows;
  a ring after a pointer action would differ from every other control.
  Decided by the agent (delegated).

- 2026-12-01 P2-30: the block catalog names `user-menu` for the `topbar`
  and the `sidebar` but says nothing of how it differs between them.
  Chose: a `placement` prop: `topbar` shows the avatar alone, named by the
  person's name, and the menu starts with the name and email; `sidebar`
  is a full-width row with the name and email, avatar only in a collapsed
  rail; the menu starts with the name and email in both. Why: the layout
  differs by region, and the topbar has no room for a name. Decided by
  the agent (delegated).

- 2026-12-01 P2-30: galleries wrap every block demo in a `main`, but a
  block that fits the `topbar` or `sidebar` needs `app-shell`, which
  renders its own `main`. Chose: `demoWrapper()` in `apps/gallery-rules.ts`
  wraps a block demo that renders `<AppShell>` in a `div`, as a layout's.
  Why: one `main` per page (axe), and the demo shows the block where it
  goes. Decided by the agent (delegated).

- 2026-12-01 P2-30: `user-menu` caps its menu's width at the room beside
  the trigger, but a `max-w-(--reka-…)` class is an arbitrary value the
  lint forbids, and the sdlc UI rule forbids inline `style=`. Chose: an
  inline `style` holding only Reka's CSS variable, as `dropdown-menu.md`
  advises for its height cap. Why: no token can name a width measured at
  run time. Decided by the agent (delegated).

- 2026-12-01 P2-31: layout-rules says empty states name the next action,
  but an empty notification list has none to take. Chose: `notification-list`
  shows only "No notifications" (`emptyLabel`) in its `empty-state`.
  Why: inventing an action (a settings link) would be filler the block
  can't know. Decided by the agent (delegated).
- 2026-12-03 P2-32: audit A5 requires a block demo's screen to handle
  loading and error in its data region, but `filter-bar` renders neither
  (its `meta.states` is `long` only), so the demo can't show them.
  Chose: the demo's data region handles `pending` and `failed` page state,
  as a real list screen does, both false in the demo. Why: the demo is a
  screen the audit judges; adding states the block doesn't render to its
  `meta.states` would mislead agents. Decided by the agent (delegated).
  Answer (owner, 2026-12-03): add an optional `meta.demoStates` that the
  gallery and the visual, axe and SSR runners read; `filter-bar`'s demo
  offers loading and error through it. Moved into
  [registry.md](registry.md#item-metadata).

- 2026-12-03 P2-36: the `avatar` change record (P2-06) names
  `activity-feed` among the blocks that need a person's picture, but the
  block catalog row and layout-rules say nothing of avatars, and an
  event's actor may be a system or an integration with no picture.
  Chose: the first `activity-feed` shows the actor as text only, with no
  `avatar` dependency; an optional picture field can be added later
  without breaking the API. Why: closest to the reference blocks
  (`notification-list` has no avatars), and it keeps the item to what the
  catalog asks. Decided by the agent (delegated).

- 2026-12-03 P2-37: the block catalog and layout-rules say only that
  `form-section` groups related fields "with a heading"; nothing says
  whether it is framed, or what it is to screen readers. Chose: a `card`
  that is a `group` named by its title and described by its description,
  with an optional footer for the section's own actions. Why: closest to
  the reference blocks (`chart-card`, `activity-feed` are cards) and to the
  `settings` demo, which already groups its fields in cards; a group names
  the section as focus enters a field, like a fieldset, without adding a
  landmark per section. Decided by the agent (delegated).

- 2026-12-07 P2-38: the block catalog says `inline-edit-row` fits a
  record's `summary`, and `form-section`'s `avoidWhen` sends "one field
  edited in place on a summary" to it, but `detail-page.md` says "Don't
  put the record's editable fields in the summary: editing goes to
  `form-page`, or a `drawer`". Chose: the block keeps the catalog's
  `default` and `summary`; its demo is `settings`, which has no such
  rule, and `detail-page.md` is left as it is until answered. Why: the
  catalog is the item list agents match against, and the settings demo
  shows the block without taking a side. Decided by the agent
  (delegated).

- 2026-12-07 P2-39: no `alert-dialog` component exists in `registry/ui/`,
  and blocks import `reka-ui` only through it, so `confirm-dialog` can't
  use Reka's AlertDialog. Chose: build it from `dialog`, passing
  `role="alertdialog"` through `DialogContent`'s attributes (Reka applies
  them after its own `role="dialog"`) and blocking a click outside. Why:
  no task names an `alert-dialog` component, and the result has the same
  role, focus trap and dismiss rules. Decided by the agent (delegated).

- 2026-12-07 P2-39: `confirm-dialog` has nine props counting `class` and
  the `open` model, one over the conventions' soft limit of eight. Chose:
  keep them. Why: three are `*Label` defaults the hard rules require for
  any text the block shows (`confirmLabel`, `cancelLabel`,
  `confirmErrorLabel`), and splitting a one-question dialog into parts
  would only move them; `inline-edit-row` made the same call. Decided by
  the agent (delegated).
- 2026-12-07 P2-39: row actions menus had no "more" icon, so the demo used
  `chevron-down` while `breadcrumb-bar` draws three dots. Chose: the `icon`
  item gains `more` (Fluent `more-horizontal-20-regular`) and moves to
  0.3.0. Why: horizontal matches `breadcrumb-bar`'s dots. Only the demo uses
  it, since `heart-ui add` keeps an installed `icon` 0.2.0. Decided by the
  user.

2026-12-07 P2-41: The block catalog names `file-upload-panel` (Forms,
  `default`) and says it uses a native file input until P3-09, but gives no
  API. Chose: a presentational card: `files` in (name, size as shown,
  status, progress, error), `select`, `reject`, `remove` and `retry` out;
  `accept`, `multiple` and `maxSize` with `reject` reasons `type` and
  `size`, the names of the `file-upload` row, so P3-09 swaps the input
  without changing the block's API. The native input is hidden and opened
  by a "Choose files" button; no drag and drop until P3-09. Each file's
  retry and remove stay inline on its row rather than in a trailing menu
  (layout-rules, Actions), as in `notification-list`: two short actions.
  Remove isn't confirmed: a file is chosen again in a moment. Why: the
  page owns storage, and the native input's own text can't come from a
  prop.

2026-12-10 P2-42: The block catalog names `first-run-state` (States, any
  data region) and `empty-state` exists, but no API is given for the block.
  Chose: built on `empty-state` with `title` and `description` both
  required (a first-use state says what the region is for), slots `icon`,
  `actions` and `help`; `help` is one line under the actions for a link to
  the docs, kept out of `actions` so it never reads as a second button. The
  title stays text, not a heading, as in `empty-state`. Why: the
  ui-ontology empty-state pattern lists the first-use structure as icon,
  heading, a line on what the area is for, one primary action and an
  optional link to docs. Decided by the agent (delegated).

2026-12-10 P2-43: The block catalog names `skeleton-page` (States,
  `default`) but gives no API, and layout-rules asks for "skeletons that
  match the final layout". Chose: a `variant` prop (`list`, `detail`,
  `dashboard`, `form`) mirroring `list-filters`, `detail-page`,
  `dashboard` and `form-page` under a page-header shape, with no counts
  or toggles per region; screen readers hear `loadingLabel` from a status
  that mounts empty and fills after a frame, with no `aria-busy` above it.
  `settings`, `list-detail` and `auth` get no shape. Why: the ui-ontology
  loading-skeleton pattern asks to reserve the final dimensions, and a
  page with its own shape still builds it from `skeleton`. Decided by the
  agent (delegated).

2026-12-10 P2-44: The block catalog names `error-state` (States, any
  data region) but gives no API, and a block the page removes on retry
  can't keep focus. Chose: a `danger` alert with a required `title`, an
  optional `description` and an outline "Try again" button (`retryLabel`)
  that emits `retry`; when the block is removed while focus is inside it,
  focus moves to its parent element, focusable with `tabindex="-1"` only
  until focus leaves it. Why: the shape and default label match the
  alert-and-retry errors in `activity-feed`, `stats-row`, `chart-card` and
  `notification-list`, and the region is the one element sure to stay.
  Decided by the agent (delegated).

2026-12-10 P2-45: The block catalog names `no-results-state` (States,
  any data region) but gives no API. Chose: built on `empty-state`, a
  required `title`, an optional `description` and an outline "Clear
  search and filters" button (`clearLabel`, named apart from
  `filter-bar`'s "Clear filters") that emits `clear`; a status says the
  title, filled after a painted frame; when clearing removes it, focus
  moves to its parent, as in `error-state`, whose hand-off it copies.
  Why: `filter-bar.md` and `list-filters.md` already describe this state
  and its button, and each registry item is copied on its own. Decided by
  the agent (delegated).

2026-12-10 P2-46: The block catalog names `sign-in-card` (Account,
  `default` of `auth`) but gives no API. Chose: a card titled at
  `headingLevel` (default 1, the page's heading in `auth`) holding Email
  (`autocomplete="username"`) and Password (`current-password`) fields
  and a full-width primary button; the page's `@submit` handler is a
  prop, awaited as `confirm-dialog`'s `@confirm` is: a non-empty string
  it returns shows in a `danger` alert above the fields, a rejection
  shows `submitErrorLabel`; an `error` prop shows a message before any
  submit; email has `v-model:email`, the password none. Why: the `auth`
  demo's shape, one awaited-handler contract across blocks, and the
  fewest places a password can leak. Approved by the maintainer as the
  plan (high risk), 2026-12-10.

2026-12-10 P2-47: The block catalog names `profile-summary` (Account,
  `summary` and `aside`) but gives no API, and the layout rules' breakpoints
  are the window's, while this one block is wide in `summary` and narrow in
  `aside` at the same window size. Chose: a card with an avatar, the name
  at `headingLevel` (default 2), a `subtitle`, `fields` as a description
  list with a `value` slot, an `actions` slot, and `stats-row`'s
  `loading`/`error`/`retry` shape. The fields' columns use Tailwind's
  container queries (`@container` on the card's content, which wraps the
  fields, and `@sm:` and `@3xl:`), the registry's first use of them; they
  are core Tailwind classes, not raw values. The container is not the card
  itself: containment would collapse a card its parent sizes by content. The initials rule is copied from `user-menu`, since a block
  can't import another. Why: closest to `stats-row` and `user-menu`, and
  the only way one block reads well in both regions.

2026-12-10 P2-48: agent-support.md says each item's `<name>.md` is
  published and `llms.txt` gives every item a URL, but the three `lib`
  items (`utils`, `icon`, `form-control`) have no `<name>.md`. Chose: no
  doc for them, and their `llms.txt` line links their item JSON
  (`/r/<name>.json`). The published `layout-rules.md` and `tokens.md` come
  from the repository's `docs/` whatever `--registry` is, as written; their
  links to other repository files don't resolve on the registry host. Why:
  "no hand-written copies", and the item JSON is what the CLI installs.

2026-12-11 P2-49: agent-support.md scores search over name, description,
  categories, `useWhen` and `avoidWhen`, and P2-49 requires "table with
  filters" to rank `list-filters` first, but `list-filters` says "table"
  only in its `data` region. With those five fields, `table-toolbar` wins
  on "table" in its name. Chose: score a layout's `regions` and the title
  too, take each word's heaviest field rather than summing them, weigh a
  layout by 1.25, and ignore hyphenated references to other items. The
  weights are in agent-support.md. Why: regions say what a layout holds;
  editing `list-filters`' text to suit the test would hide the gap.

2026-12-11 P2-51: the task says no benchmark spec "names a Heart UI
  component, block, or layout in its body", but fourteen item names are
  everyday words (`table`, `dialog`, `tabs`, `card`, `settings`,
  `dashboard`), and agent-support.md's own spec list uses them. Chose: a
  body names an item when it holds a hyphenated item name, an item name in
  backticks, a component tag, a multi-word PascalCase identifier, or
  "Heart UI"; plain words for what users see are allowed. Why: a product
  spec can't describe a table of invoices without the word, and the check
  is that the spec doesn't hand over the answer.

2026-12-11 P2-51: agent-support.md says `mustInclude` is "checked by role
  and accessible name" but not how a name matches, whether several
  matches pass, at what width, or whether the agent sees the frontmatter.
  Tabs carry counts ("Unread 35"), per-row buttons repeat, and a phone
  width hides a pane. Chose: at 1280 px, at load, before any
  interaction, at least one visible match, the name equal to the given
  one or starting with it at a word boundary, ignoring case; the agent gets the body only. Written into
  agent-support.md for P2-52. Why: exact matching fails counts, substring
  matching lets "Read" pass on "Unread", and the frontmatter lists the
  accepted layouts.

2026-12-11 P2-52: audit's A1 ("uses a Heart UI layout as the root")
  applies to every `.vue` file it is given. A screen an agent splits into
  its own components (`src/parts/Toolbar.vue`) fails A1 on each part,
  though the screen itself has a layout. Chose: the benchmark audits every
  file of the screen outside the item folders, as written ("heart-ui audit
  reports no failures"), so a split screen fails today. Why: auditing only
  `App.vue` would let raw values in the parts through. P2-53 may treat it
  as a tool gap: A1 could skip components that no route or entry renders.

2026-12-11 P2-54: the task asks for "guides for building a screen, using
  Heart UI with coding agents, and the MCP server", but the site's `guide/`
  folder is generated from `docs/` (the maintainers' specs) and
  git-ignored. Chose: the three are hand-written site pages in
  `apps/docs/start/`, building a screen in Get started and the other two
  in a Coding agents group. Why: `start/` is where the site's own pages
  for users already live, and `docs/` stays the maintainers' source.
  Blocks and layouts specs follow block-spec.md (Regions, Data), not the
  component Props, Slots and Events tables, so on their pages a table the
  spec has is merged and checked, and one it leaves out is not an error.

2026-12-11 P2-53: the content layouts render no landmark and leave the
  page's `main` to `app-shell`, but audit A1 accepts a content layout at a
  screen's root, so a screen without the shell (most benchmark agents
  built one) has no `main` and fails axe. Chose: a content layout renders
  the page's `main` when no `app-shell` (or layout rendering one) is
  around it, through an injection key in the `landmark` lib item, and a `div` inside it as
  before. Why: A1 can't tell a Vite `App.vue` from a Nuxt page under the
  shell in one file, and the layout can, on the server too; an `as` prop
  would ask every caller to know the rule. Decided by the agent
  (delegated).

2026-12-11 P2-53: `Icon` threw on a name outside its 15-name set, and
  `vite build` doesn't type-check templates, so one guessed name (seven
  benchmark screens) blanked the page. Chose: render nothing, warn in
  development, and list the names in the doc comment; no icons added.
  Why: the icon is decorative, and adding the names agents guessed only
  moves the next guess. Decided by the agent (delegated).

2026-12-11 P2-53: the split-file gap logged under P2-52 failed all three
  specs of benchmark run 3 (a chart or a calendar in its own component
  got A1 and A5). Chose: a `.vue` file that another file named in the
  same audit imports is a part, and A1 and A5 pass for it. Review then
  showed `main.ts` or a router naming a screen made it a part, and a
  cycle made every file one. Chose: a part is reachable, through static
  value imports of named `.vue` files, from a named `.vue` file no named
  `.vue` file imports; `@/` and `~/` resolve under `src/`, `app/` or the
  root. Why: only the named set shows what renders what; scripts render
  nothing; a file nobody imports may be a screen, so it keeps both
  checks. Decided by the agent (delegated).

2026-12-11 P2-53: outside `app-shell`, `FormPage` now renders the page's
  `main`, and form-page.md puts it inside a `Form`. A `Form` with a name
  (`aria-label`) is a `form` landmark, and a `main` may not sit in one.
  Chose: form-page.md says to leave that `Form` unnamed outside the
  shell. Why: an unnamed `form` is a valid parent of `main`, and moving
  the landmark out of the layout would undo the fix. Decided by the
  agent (delegated).

- 2026-12-12 P3-03: the catalog row for `number-input` names Reka
  NumberField, no parts, and `size`, `invalid`, `min`, `max`, `step`,
  `formatOptions`, but not the buttons' names, how it submits, or its
  wheel and form-field behaviour. Chose: `disabled`, `decreaseLabel` and
  `increaseLabel` (`Decrease`, `Increase`) and `class` besides the row's
  six, two past the soft limit of eight; `name` and `readonly` as native
  attributes, `name` submitting the raw number through a hidden input;
  Reka's English `aria-roledescription` removed unless the caller sets
  one; wheel changes off; a step by a button or key fires `input` and
  `change` on the field; it joins `form`'s `FormField` as `input` does.
  Why: Reka names the buttons in English, the visible field holds
  formatted text, and a page scrolled over a focused field would change
  its value. Decided by the agent (delegated).

- 2026-12-12 P3-04: the catalog row for `tags-input` names Reka
  TagsInput, no parts, and `size`, `invalid`, but not the value's shape,
  when a tag is added, how the remove buttons are named, or how it
  submits. Chose: `v-model` is `string[]`; `disabled`, `max` and
  `removeLabel` (`Remove`, read before the tag's text) and `class`
  besides the row's two; Enter, a comma, a paste and leaving the field
  add trimmed text, blank text adds nothing, a duplicate or a tag past
  `max` is refused and emits `invalid`; `name` renders a hidden input per tag; a person's add
  or remove fires `input` and `change` on the text field; it joins
  `form`'s `FormField` as `input` does. Why: Reka names a remove button
  by the tag's text alone, and its hidden input fires form events for
  the page's changes too. Decided by the agent (delegated).

- 2026-12-12 P3-04 review: Reka marks the tag chosen by the arrow keys
  with `data-state="active"`, and `theme.css` has `state-*` variants for
  open, closed, checked, unchecked and indeterminate only. Chose: style
  it with `data-[state=active]:`, the one arbitrary variant in
  `registry/ui`, and leave `theme.css` alone. Why: projects that
  installed an older `theme.css` keep the ring. Decided by the user.

- 2026-12-13 P3-07: `tree` indents each item by its level, which is
  open-ended, and no utility class holds a depth without an arbitrary
  value (`ps-[…]`) or a CSS-variable class, both refused by lint. Chose:
  an inline `padding-inline-start` of
  `calc((level - 1) * var(--h-gap-lg) + var(--h-control-px-sm))`, token
  variables only, as `dropdown-menu` binds Reka's height variable inline.
  Why: the sdlc UI rule forbids inline `style=`, but the conventions
  don't, and the reference parts already bind token variables inline.
  Decided by the agent (delegated).

- 2026-12-13 P3-07 review: the `tree` spec said a disabled row uses
  `disabled-foreground` but not how a chosen row that is also disabled
  looks (a disabled tree with a value, or a chosen item later
  disabled). Chose: no chosen fill and `disabled-foreground` text, with
  the check kept, and the multiple tree's checkbox mark at half opacity,
  filled when chosen. Why: closest to `checkbox`, whose disabled box
  keeps its checked fill at `opacity-50`. Decided by the agent
  (delegated).

2026-12-13 P3-09: The catalog row for `file-upload` names `accept`,
  `multiple`, `maxSize` and a `reject` reason, but not what happens when
  several files are dropped with `multiple` off (the picker can't choose
  two then, but a drop can carry them). Chose: the first file that fits is
  taken and the rest are rejected with a new reason, `'count'`;
  `file-upload-panel`'s `FileUploadPanelRejection` widens to match, and
  the panel moves to 0.2.0 with a `dropLabel` prop. The panel's own empty
  line test now measures against the drop zone's edge, since "Choose
  files" sits centred in the zone. Why: every rejection carries a reason,
  as the catalog asks, and nothing dropped is lost silently.

- 2026-12-14 P3-13: the catalog says `command`'s Dialog part "opens the
  palette in a `dialog`", but `DialogContent` pads its body (`p-6`) and
  has no prop to turn that off, so the palette would sit as a card inside
  a padded dialog. Chose: `CommandDialog` uses `Dialog` and
  `DialogContent` with `show-close` off and the body's padding removed by
  `*:p-0` on the content, which leans on the body being the content's
  only direct child. Why: it reuses the dialog's own fixes (description,
  exit layer, focus) instead of copying Reka's Dialog parts. Proposal: a
  `DialogContent` prop for an unpadded body. Also: a listbox may hold only
  options and groups, so while nothing shows, `CommandList` drops its
  `listbox` role and the empty message sits in a plain element. Decided
  by the agent (delegated).
  Review round 1: the highlighted item used `muted`, as `combobox` and
  `dropdown-menu` do, but in dark mode `muted` and `surface-raised` are
  both neutral-800, so the highlight vanished. Chose: `muted-hover` for
  the command item only. Why: a token change is outside this task; the
  same gap in `combobox` and `dropdown-menu` is a ticket. Proposal: a dark
  `muted` that differs from `surface-raised`.

- 2026-12-14 P3-14: the catalog says `data-table` is built on
  `@tanstack/vue-table`; its current major is 9, whose API differs from
  the v8 most examples show (`useTable` with a `tableFeatures` registry,
  row models as feature slots). Chose: 9.3.1, registering only sorting,
  selection, visibility and pagination. Also: `DataTable` has ten props
  past `class`, over the soft limit of eight; each is the table's own
  (data, columns, key, server mode, its total, page size, selection,
  density and two checkbox names), so no part split reads better.
  `selected` keeps the caller's keys (numbers stay numbers) rather than
  TanStack's string ids, so `table-toolbar` binds to the same list. And:
  `scripts/api-snapshot.ts` prints a union's members in the type
  checker's internal order, so `DataTable`'s `scope="row"` reprinted
  `table`'s `TableHead` `scope` as `'row' | 'col' | …` (same type; the
  breaking-change guard passes). Proposal: keep declaration order in the
  snapshot generator. Decided by the agent (delegated).
  Review round 1: `docs/tokens.md` names `primary-subtle` for selected
  rows, but in `graphite` dark `primary-950` equals `neutral-950`, the
  background, so the fill vanished (light `primary-50` is near white too).
  Chose: `muted-hover` for the selected row, which stands apart from the
  background in every preset and mode, and a step past the `muted` of a
  neutral badge on the row (tests measure the background and the badge in
  all twelve), as `command` chose for its highlight; the
  checked checkbox stays the cue that isn't colour. Why: a token change is
  outside this task. Proposal: the generator keeps dark `primary-subtle`
  apart from `background` for low-chroma primaries; `tree` uses the same
  pair. Also: sort buttons in column headers are `sm`, raised to
  `control-md` below 768 px, as `layout-rules.md` asks of touch targets.
  Review round 3: no neutral step avoids every clash. On a selected row a
  `secondary` button's hover and a `ghost` button's press match the fill,
  and in light mode the divider between two selected rows (`border`, also
  neutral-200) disappears. Accepted; the spec says so. Proposal: a named
  "selected item" fill in tokens.md that differs from `background`, every
  `muted` step and, in light mode, `border`.

- 2026-12-20 P3-15: the task asks for a `ChartAdapter` interface but not
  its shape, and Unovis documents no SSR or accessibility support. Chose:
  an adapter is `{ name, component }`, a Vue component taking
  `ChartRenderProps` (data, index, marks with each series' color as a
  number from 1 to 6, the tooltip, the two formats). The container draws
  the plot and a visually hidden table of the values only after mount, a
  `figure` named by `label` with the plot `aria-hidden`. Why: a component
  fits Unovis's Vue parts and an ECharts adapter alike, and a color
  number suits a canvas engine that resolves the token itself. Unovis
  draws into the DOM, and the marks register after the container renders.
  Also: Unovis's own CSS variables (axes, grid, tooltip, crosshair,
  donut) are set from tokens in an inline `style` on the adapter's root,
  for both `--vis-*` and `--vis-dark-*`, since it also reads
  `html[data-theme="dark"]`. Conventions allow no `<style>` block or
  arbitrary property here, and every value is a token variable (`--h-*`,
  or Tailwind's `--text-xs` and `--text-sm` for the type scale). And: the
  marks and `ChartTooltip` render no element (`render: () => null`), so
  the marks take no `class`, against the rule that every component
  accepts one. Proposal: a line in conventions.md for parts that only
  configure their parent. Decided by the agent (delegated).

- 2026-12-20 P3-16: the task names the package and the docs page but not
  how the package reaches the adapter contract, where the guide lives, or
  how "the demos render through either adapter" is tested. Chose: the
  package repeats `ChartRenderProps` by shape (`src/types.ts`), since the
  chart item is copied into each project at a path the package can't
  import; a type-checked test assigns the package's adapter to the item's
  `ChartAdapter`, so the two can't drift apart unnoticed. The guide is
  `docs/chart-adapters.md`, published at `/guide/chart-adapters`. The
  package's browser tests render the registry's own `chart` and
  `chart-card` demos unchanged, with its Vite config resolving the chart's
  default adapter module to the ECharts adapter, and they run as a project
  of `pnpm test:browser`. ECharts parses colors itself, so the adapter
  reads each token's computed value and converts it to `rgb()` through a
  canvas, and reads them again when `html`'s attributes change.

- 2026-12-20 P3-22: the task asks for right-to-left shots and a lint rule
  but not which themes, modes and states the shots cover, how a demo gets
  Reka's direction, or where the labels page lives. Chose: Tier 1 at 1024
  and every layout at its three widths, default theme, light, default
  state; a right-to-left gallery page wraps the demo in Reka's
  `ConfigProvider` (`registry/ui/_fixtures/DemoDirection.vue`, a support
  folder the registry build skips, now allowed under `ui/` too), as an app
  in right-to-left does; the rule is its own,
  `heart-ui/no-physical-direction`, reading the class contexts
  `no-raw-values` reads; `docs/labels.md` is generated by
  `pnpm docs:labels` and published at `/guide/labels`. The shots found
  one break, fixed here: `radio-group` wrote Reka's `dir="ltr"`, so its
  options ran left to right on a right-to-left page. Gap: Reka's arrow
  keys still need the `ConfigProvider` direction in an app; the docs say
  so for the dropdown and breadcrumb, not yet in one place. Decided by
  the agent (delegated).
  2026-12-24: now in one place, the guide `docs/right-to-left.md`
  (`/guide/right-to-left`): `dir="rtl"` on `html` and on Reka's
  `ConfigProvider`, and what runs left to right without the provider.

- 2026-12-21 P3-23: the task names `size-limit` and the demo bundle but
  not the plugin, the bundler, what counts as a component, or how budgets
  are kept. Chose: `@size-limit/file`, the plugin size-limit needs to
  measure a built file (Brotli, 1 kB = 1000 B); each demo built by the
  playground's Vite and `@vitejs/plugin-vue` in library mode, minified,
  with `vue` and `reka-ui` external, since esbuild can't compile `.vue`
  without a plugin the conventions don't name; a component is a
  `registry/ui` folder with a demo (46, `placeholder` included); budgets
  in `.size-limit.json`, written by `pnpm size:budgets` at the measured
  size plus 10%, rounded up to 0.1 kB. CSS isn't measured: the
  stylesheet is built once for the whole app. Decided by the agent
  (delegated).

- 2026-12-21 P3-25: "the beta result" isn't named. P2-53 ended on two
  consecutive full runs at 481430a, 95% (`2026-12-12-3.json`) and 100%
  (`2026-12-12-4.json`). Chose: the lower, 95% (19 of 20), since a single
  run varies by a spec and the beta was accepted on that pair. Run 1 here
  passed 18 of 20; the bar applies to the run after the fixes: the
  heading rule in `layout-rules.md` (09); the rule that a control showing
  text is named by it, in `layout-rules.md` and the agent rules `init`
  writes (11, and 16 and 18 before it); and what fits in `settings` (13).
  A probe showed `settings` inside `app-shell` fits three cards across
  only from 1280 px; the owner chose to say so in the docs and metadata
  (`settings` and `dashboard` 0.2.1) rather than widen the layout. The
  owner also chose which Claude login runs the benchmark sessions. Decided by the agent (delegated), with the owner's two calls.
