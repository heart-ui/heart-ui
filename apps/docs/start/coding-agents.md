# Using Heart UI with coding agents

Heart UI treats coding agents as users: Claude Code, Codex, Cursor, GitHub
Copilot and others. Every item is plain Vue source with a Markdown spec, so
an agent can read what it uses, and the same rules a person follows are
written where an agent finds them.

## What `init` sets up

`npx heart-ui init` writes three things for agents, next to the project
config:

- **`AGENTS.md`**, which most agents read on every request. It holds the
  rules for building UI here and an index of every item's import path,
  exports and props, using your project's import aliases. If `AGENTS.md`
  already exists, the Heart UI part is added once, after your own text.
- **The Heart UI skill**, at `.agents/skills/heart-ui/SKILL.md` (read by
  Codex, Cursor, GitHub Copilot, Gemini CLI and OpenCode) and
  `.claude/skills/heart-ui/SKILL.md` (read by Claude Code). It holds the
  screen workflow, the rules, and a table matching what a screen needs to
  the block or layout that does it. A skill already at either path is left
  as it is.
- **A pointer in `CLAUDE.md`**, if your project has one, so Claude Code reads
  `AGENTS.md` too.

Commit them with the project, so every agent and teammate gets the same
rules.

## The rules an agent follows

The same as [Building a screen](./building-a-screen):

1. Write a brief: the user, the one primary task, the content ranked by
   importance, the primary action.
2. Pick one layout and justify it against its "Use when".
3. Fill each region with blocks, and use bare components only where no block
   fits.
4. Build the empty, loading, error and long-content states.
5. Run `npx heart-ui audit <files>` and fix every finding.

And the hard rules: semantic token utilities only, no raw values, at most one
primary action per view, every interactive element named, imports from the
project's aliases and never from `reka-ui`.

## Give it the docs

An agent works best when it can search the catalog and read an item's spec
before using it. Two ways:

- **The [MCP server](./mcp-server)** gives the agent tools to search items,
  read their docs and source, get the `add` command, and audit a screen.
  This is the recommended setup.
- **Plain files.** Every item's spec is published as Markdown at
  `https://registry.heart.tammai.me/docs/<name>.md`, with the layout rules
  at `/docs/layout-rules.md` and the tokens at `/docs/tokens.md`.
  `https://registry.heart.tammai.me/llms.txt` lists every item with its
  description and link, and when to use each layout and block.

`npx heart-ui list` prints the catalog in the terminal, and `--json` prints
it for a script.

## Check its work

Ask the agent to run `npx heart-ui audit` on the files it wrote, or run it
yourself. The audit checks what reviews most often catch: a missing layout,
raw colours, bare HTML controls, two primary buttons, missing states, and
unnamed controls. [Building a screen](./building-a-screen#_5-check-it) lists
every check.

Heart UI measures how well agents do with a benchmark: 20 screen specs, each
built by an agent from the spec alone, then rendered at three widths,
audited and checked with axe.
