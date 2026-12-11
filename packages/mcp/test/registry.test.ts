import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { hostedSource, localSource, REGISTRY_HOST } from '../src/registry.ts'

type Reply = Response | (() => never)

function fake(reply: (url: string) => Reply) {
  const seen: { url: string; init?: RequestInit }[] = []
  const fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input)
    seen.push({ url, init })
    const answer = reply(url)
    return typeof answer === 'function' ? answer() : answer
  }) as typeof globalThis.fetch
  return { fetch, seen }
}

describe('hosted registry', () => {
  it('AC-007 reads the hosted registry by path, with a timeout', async () => {
    const { fetch, seen } = fake(() => new Response('{"items":[]}'))
    const source = hostedSource(fetch)
    expect(REGISTRY_HOST).toBe('https://registry.heart.tammai.me')
    expect(await source.read('registry.json')).toBe('{"items":[]}')
    expect(seen[0]?.url).toBe('https://registry.heart.tammai.me/registry.json')
    expect(seen[0]?.init?.signal).toBeInstanceOf(AbortSignal)
  })

  it('AC-007 treats a 404 as not found', async () => {
    const { fetch } = fake(() => new Response('missing', { status: 404 }))
    expect(await hostedSource(fetch).read('docs/nothing.md')).toBeUndefined()
  })

  it.each([
    ['a failed status', () => new Response('down', { status: 503 })],
    [
      'an unreachable host',
      () => () => {
        throw new TypeError('fetch failed')
      },
    ],
    [
      'a declared body over 5 MiB',
      () => new Response('x', { headers: { 'content-length': String(6 * 1024 * 1024) } }),
    ],
    ['a streamed body over 5 MiB', () => new Response(new Uint8Array(5 * 1024 * 1024 + 1))],
  ])('AC-007 fails on %s, naming the host', async (_kind, reply) => {
    const { fetch } = fake(reply as () => Reply)
    await expect(hostedSource(fetch).read('registry.json')).rejects.toThrow(
      /registry\.heart\.tammai\.me/,
    )
  })
})

describe('local registry', () => {
  const dir = mkdtempSync(join(tmpdir(), 'heart-ui-mcp-local-'))
  afterAll(() => rmSync(dir, { recursive: true, force: true }))

  it('AC-007 reads a file in the folder and treats a missing one as not found', async () => {
    writeFileSync(join(dir, 'registry.json'), '{"items":[]}')
    expect(await localSource(dir).read('registry.json')).toBe('{"items":[]}')
    expect(await localSource(dir).read('docs/nothing.md')).toBeUndefined()
  })

  it.each([
    ['a folder', () => mkdirSync(join(dir, 'docs/folder.md'), { recursive: true })],
    [
      'a file over 5 MiB',
      () => writeFileSync(join(dir, 'docs/folder.md'), 'x'.repeat(5 * 1024 * 1024 + 1)),
    ],
  ])('AC-007 refuses %s', async (_kind, make) => {
    rmSync(join(dir, 'docs'), { recursive: true, force: true })
    mkdirSync(join(dir, 'docs'))
    make()
    await expect(localSource(dir).read('docs/folder.md')).rejects.toThrow(/docs\/folder\.md/)
  })

  it('AC-007 refuses a link that leads out of the folder', async () => {
    const outside = mkdtempSync(join(tmpdir(), 'heart-ui-mcp-outside-'))
    try {
      writeFileSync(join(outside, 'secret.md'), 'do-not-publish')
      rmSync(join(dir, 'docs'), { recursive: true, force: true })
      mkdirSync(join(dir, 'docs'))
      symlinkSync(join(outside, 'secret.md'), join(dir, 'docs/linked.md'))
      await expect(localSource(dir).read('docs/linked.md')).rejects.toThrow(/docs\/linked\.md/)
    } finally {
      rmSync(outside, { recursive: true, force: true })
    }
  })
})
