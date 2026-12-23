---
type: gotcha
title: CLI gotchas
description: parseArgs, fetch redirects, tsconfig paths, symlink-safe edits, write order, test caches, e2e installs.
---

# CLI gotchas

- **`parseArgs` with `strict: false` takes the next argument as a string option's value, even an option.** `--theme --yes` sets `theme` to `--yes`. `packages/cli/src/cli.ts` treats a separate value that starts with `-` as missing; `--theme=-x` still works because the token's `inlineValue` is true.
- **`fetch` follows redirects and reports only the last URL.** Checking `response.url` lets a chain https → http → https through. The registry client fetches with `redirect: 'manual'` and checks every `Location` hop.
- **`fetch` refuses a URL with `user:pass@`.** It throws a `TypeError`, the same type as a network failure, so it looks like "check your connection". Refuse credentials when the URL is configured, not when it's fetched.
- **tsconfig `paths` follows tsc, not a key merge.** A child's `paths` replaces the inherited one whole. Inherited patterns resolve against the final `baseUrl` (else the folder of the config that set `paths`), and `${configDir}` is the folder of the config being read. Only `prefix/*` patterns name a folder.
- **`.git` can be a file.** In a worktree or submodule it is a file pointing to the git dir, so a "repo root" check must accept both.
- **`rename` over a path replaces a symlink; `realpath` and write beside the target to keep it.** Then check the target is inside the project, or a cloned repo's `AGENTS.md -> ~/.bashrc` gets edited. `packages/cli/src/fs.ts` has `editFile` (keeps the link and mode) and `writeNewFile` (`link` refuses an existing path, unlike `rename`).
- **A file that marks "set up" goes last.** `init` writes `heart-ui.json` after every other file and edit, and rolls back on failure. Written first, a failed run blocks every re-run.
- **Prettier rewrites fixture CSS and JSON.** `@import "tailwindcss";` becomes single-quoted, so assert against the fixture as formatted.
- **Give each test its own registry cache.** A shared cache lets one test's item stand in for another's when the client falls back to the cache on an invalid answer.
- **"Did the user edit it?" is a question for the lock, not the registry.** Compare the file with the hash `heart-ui.lock.json` recorded (LF-normalised); comparing with the latest registry copy calls every untouched but outdated file "yours".
- **A bare `registryDependencies` name means the default registry.** The shadcn CLI reads it that way, and its docs advise full names (`@acme/x`) for anything else.
- **Run the install inside the write's rollback.** Writes then install, with the install as `writeSteps`'s `after` step: a failed install undoes the files and the lock, and the message must then say so rather than offer a command that finishes half the job.
- **A test that serves HTTP in-process must spawn its children async.** `spawnSync` blocks the event loop, so the server never answers and the CLI reports "Could not reach". `tests/cli-e2e.test.ts` uses an async `run()`.
- **Items need `typescript` in the user's project.** Their props extend Reka's `PrimitiveProps`, which Vue's SFC compiler resolves through TypeScript; without it `vite build` fails with "Failed to resolve extends base type". Vue TS starters ship it.
- **pnpm offline needs cached metadata; `prefer-offline` doesn't.** A frozen workspace install leaves none, so a template install uses `prefer-offline` and its own committed lockfile. Don't set `XDG_CACHE_HOME` for pnpm: it moves pnpm's metadata cache too.
- **Sign the bytes you send.** `createHash().update(string)` hashes UTF-8, so a body turned into a latin1 string hashes differently from the Buffer `fetch` sends; SigV4's payload hash then mismatches on the first non-ASCII byte. `scripts/registry-publish.ts` signs the Buffer itself.
- **A script's "am I the entry point" check compares real paths.** `process.argv[1]` keeps a symlinked path and `import.meta.url` resolves it, so the plain comparison silently skips `main()` and exits 0. `registry-build.ts` and `registry-publish.ts` use `realpathSync` on both.
- **AWS's published SigV4 vector can't be committed here.** The secret guard refuses its example keys; prove signing at the first real publish instead (docs/questions.md, P1-18).
- **CLI source runs under Node's type stripping.** `node packages/cli/src/index.ts` (and `cli.test.ts`) needs explicit `.ts` import extensions, also in shared files it imports from other packages, and no TypeScript-only runtime syntax: a constructor parameter property fails with `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`.
- **`@babel/parser` clones state at each TypeScript `<` lookahead.** With `errorRecovery` its error list, and with comment attachment its comment stack, are copied every time, so crafted input goes quadratic. `packages/cli/src/audit/raw.ts` parses without either. Don't parse a lexer's comment-blanked copy instead: a URL in JSX text or a regex after `return` reads as a comment.
- **Prettier turns a `\u202e` escape in a string into the raw invisible character.** Build control and bidi characters in tests with `String.fromCharCode`, and assert with `includes`, not a regex (`no-control-regex`).
- **Agents read an item's metadata as well as its page.** The MCP's `search_items` returns `meta.useWhen` and `avoidWhen`, and `get_item` returns the `.md` page with the metadata after it. Guidance only in `<name>.md` loses to a metadata line that says otherwise (P3-25: `settings`' `regions.default` still read "capped at content-narrow"). Change both, and bump `meta.version` with a `heart-ui` changeset, since the published JSON changes.
- **A rule for agents can overreach.** "A control that shows text is named by it: no `aria-label`" fixed one spec and broke another, whose agent left a `role="status"` region unnamed; it held once it named buttons and links and said a region takes a label. Check a new rule against the other specs' must-include roles before a full run.
