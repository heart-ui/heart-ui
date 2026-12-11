// Tailwind v4 theme namespaces and the utilities each makes (tailwindcss.com/docs/theme); longer
// prefixes first, so `ring-offset-width` isn't read as another namespace.
const namespaces: [prefix: string, utilities: string[]][] = [
  ['ring-offset-width', ['ring-offset']],
  ['color', ['bg', 'text', 'border', 'ring']],
  ['spacing', ['h', 'w', 'p', 'gap']],
  ['radius', ['rounded']],
  ['shadow', ['shadow']],
  ['font', ['font']],
  ['container', ['max-w']],
  ['ease', ['ease']],
]

const firstToken = (value: string) => /var\((--h-[a-z0-9-]+)/.exec(value)?.[1]

/** Each `--h-*` token theme.css maps, with the utilities that read it, as a Markdown table. */
export function tokenTable(css: string): string {
  const rows = new Map<string, string[]>()
  const add = (token: string | undefined, utilities: string[]) => {
    if (!token) return
    const known = rows.get(token) ?? []
    rows.set(token, [...known, ...utilities.filter((utility) => !known.includes(utility))])
  }
  const theme = /@theme\b[^{]*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? ''
  for (const [, name, value] of theme.matchAll(/^\s*--([a-z0-9-]+):\s*([^;]+);/gm)) {
    // `--default-*` settings and `--animate-*` keyframes make no utility named after a token.
    const namespace = namespaces.find(([prefix]) => name!.startsWith(`${prefix}-`))
    if (!namespace) continue
    const suffix = name!.slice(namespace[0].length + 1)
    add(
      firstToken(value!),
      namespace[1].map((utility) => `${utility}-${suffix}`),
    )
  }
  for (const [, name, body] of css.matchAll(/@utility\s+([a-z0-9-]+)\s*\{([^}]*)\}/g)) {
    add(firstToken(body!), [name!])
  }
  const lines = [...rows].map(
    ([token, utilities]) => `| \`${token}\` | ${utilities.map((u) => `\`${u}\``).join(', ')} |`,
  )
  return [
    '# Heart UI tokens',
    '',
    'Each semantic token and the Tailwind utilities that read it. A color token works with any',
    'color utility, a spacing token with any spacing or sizing utility; the table names the',
    'common ones. Style only through these: no raw colors, sizes or arbitrary values.',
    '',
    '| Token | Utilities |',
    '| --- | --- |',
    ...lines,
    '',
  ].join('\n')
}
