import { readFile, realpath, stat } from 'node:fs/promises'
import { join, sep } from 'node:path'

/** The hosted registry: the R2 bucket's public host (docs/registry.md, Hosting). */
export const REGISTRY_HOST = 'https://registry.heart.tammai.me'

const TIMEOUT_MS = 30_000
const MAX_BYTES = 5 * 1024 * 1024

/** Where the registry's files come from; `read` gives undefined for a file that isn't there. */
export type Source = { label: string; read: (path: string) => Promise<string | undefined> }

/** A built registry folder, such as `dist/registry`. */
export function localSource(dir: string): Source {
  return {
    label: dir,
    read: async (path) => {
      let file: string
      let found: Awaited<ReturnType<typeof stat>>
      try {
        file = await realpath(join(dir, path))
        found = await stat(file)
      } catch (error) {
        if ((error as { code?: unknown }).code === 'ENOENT') return undefined
        throw new Error(`Can't read ${path} in ${dir}.`, { cause: error })
      }
      // The folder's own files only: a link in it must not hand the agent a file elsewhere.
      const root = await realpath(dir)
      if (!file.startsWith(root.endsWith(sep) ? root : root + sep)) {
        throw new Error(`Can't read ${path} in ${dir}: it leads out of the folder.`)
      }
      // A device or pipe would read forever; a folder isn't a registry file.
      if (!found.isFile()) throw new Error(`Can't read ${path} in ${dir}: it is not a file.`)
      if (found.size > MAX_BYTES) throw new Error(`${path} in ${dir} is larger than 5 MB.`)
      try {
        return await readFile(file, 'utf8')
      } catch (error) {
        throw new Error(`Can't read ${path} in ${dir}.`, { cause: error })
      }
    },
  }
}

class TooLarge extends Error {}

// Refuses more than MAX_BYTES, declared or streamed, so a hostile host can't exhaust memory.
async function readBody(response: Response): Promise<string> {
  if (Number(response.headers.get('content-length')) > MAX_BYTES) {
    await response.body?.cancel()
    throw new TooLarge()
  }
  if (!response.body) return ''
  const chunks: Uint8Array[] = []
  let size = 0
  for await (const chunk of response.body as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength
    if (size > MAX_BYTES) throw new TooLarge()
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

/** The hosted registry over https. */
export function hostedSource(fetch: typeof globalThis.fetch = globalThis.fetch): Source {
  const host = new URL(REGISTRY_HOST).host
  return {
    label: REGISTRY_HOST,
    read: async (path) => {
      let response: Response
      try {
        response = await fetch(`${REGISTRY_HOST}/${path}`, {
          redirect: 'error',
          signal: AbortSignal.timeout(TIMEOUT_MS),
        })
      } catch (error) {
        throw new Error(`Can't reach the Heart UI registry at ${host}.`, { cause: error })
      }
      if (response.status === 404) {
        await response.body?.cancel()
        return undefined
      }
      if (!response.ok) {
        await response.body?.cancel()
        throw new Error(`The Heart UI registry at ${host} answered ${response.status} for ${path}.`)
      }
      try {
        return await readBody(response)
      } catch (error) {
        if (error instanceof TooLarge) {
          throw new Error(`${path} from the Heart UI registry at ${host} is larger than 5 MB.`, {
            cause: error,
          })
        }
        throw new Error(`Can't read ${path} from the Heart UI registry at ${host}.`, {
          cause: error,
        })
      }
    },
  }
}
