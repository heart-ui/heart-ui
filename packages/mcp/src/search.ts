/** One entry of `registry.json`. */
export type IndexItem = {
  name: string
  type: string
  title?: string
  description?: string
  categories?: string[]
  meta?: { useWhen?: string; avoidWhen?: string; regions?: Record<string, string> }
}

export type Hit = { name: string; type: string; description: string; useWhen?: string }

const LIMIT = 10
const stopWords = new Set(
  'a an and as at by for in is it its of on one or the to use with'.split(' '),
)
// A query word scores the heaviest field it appears in (docs/agent-support.md, MCP server).
const weights = [
  ['name', 6],
  ['title', 4],
  ['categories', 3],
  ['useWhen', 3],
  ['description', 2],
  ['regions', 2],
  ['avoidWhen', 1],
] as const
type Field = (typeof weights)[number][0]
// Screens start from a layout (docs/layout-rules.md).
const LAYOUT_BOOST = 1.25

const reference = /\b[a-z0-9]+(?:-[a-z0-9]+)+\b/g

function words(text: string | undefined, names?: Set<string>): Set<string> {
  let lower = (text ?? '').toLowerCase()
  // `use list-filters` points at another item; its words aren't this item's.
  if (names) lower = lower.replace(reference, (word) => (names.has(word) ? ' ' : word))
  const found = new Set<string>()
  for (let word of lower.match(/[a-z0-9]+/g) ?? []) {
    if (stopWords.has(word)) continue
    if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) word = word.slice(0, -1)
    found.add(word)
  }
  return found
}

/** Ranks `items` for `query` by keyword score, best first, at most ten. */
export function search(
  items: IndexItem[],
  query: string,
  filter: { type?: string; category?: string } = {},
): Hit[] {
  const asked = [...words(query)]
  if (!asked.length) return []
  const names = new Set(items.map((item) => item.name))
  const scored: { item: IndexItem; score: number }[] = []
  for (const item of items) {
    if (filter.type !== undefined && item.type !== filter.type) continue
    if (filter.category !== undefined && !item.categories?.includes(filter.category)) continue
    const fields: Record<Field, Set<string>> = {
      name: words(item.name.replace(/-/g, ' ')),
      title: words(item.title, names),
      categories: words(item.categories?.join(' ')),
      useWhen: words(item.meta?.useWhen, names),
      description: words(item.description, names),
      regions: words(Object.values(item.meta?.regions ?? {}).join(' '), names),
      avoidWhen: words(item.meta?.avoidWhen, names),
    }
    let score = 0
    let matched = 0
    for (const word of asked) {
      const best = weights.find(([field]) => fields[field].has(word))
      if (!best) continue
      score += best[1]
      matched += 1
    }
    if (!score) continue
    score *= matched / asked.length
    if (item.categories?.includes('layout')) score *= LAYOUT_BOOST
    scored.push({ item, score })
  }
  return scored
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .slice(0, LIMIT)
    .map(({ item }) => ({
      name: item.name,
      type: item.type,
      description: item.description ?? '',
      ...(item.meta?.useWhen === undefined ? {} : { useWhen: item.meta.useWhen }),
    }))
}
