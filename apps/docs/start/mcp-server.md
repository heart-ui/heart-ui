# MCP server

`@heart-ui/mcp` is a [Model Context Protocol](https://modelcontextprotocol.io)
server that gives a coding agent the Heart UI catalog as tools. The agent
can search for the right layout or block, read its spec and source, get
the command that installs it, and audit the screen it built.

It runs on your machine over stdio and needs Node 22 or later. It reads the
hosted registry, `https://registry.heart.tammai.me`. Every tool only reads,
and `audit_screen` reads only files inside the folder the server runs in,
your project.

## Set it up

Every client runs the same command: `npx` with the arguments
`-y @heart-ui/mcp`. Start the agent from your project folder, so the server
runs there.

### Claude Code

```sh
claude mcp add --transport stdio --scope project heart-ui -- npx -y @heart-ui/mcp
```

`--scope project` writes the server to `.mcp.json` in your project, so
everyone who works on it gets it. Claude Code asks once before it starts a
project's server. `.mcp.json` then reads:

```json
{
  "mcpServers": {
    "heart-ui": {
      "command": "npx",
      "args": ["-y", "@heart-ui/mcp"]
    }
  }
}
```

### VS Code with GitHub Copilot

Add the server to `.mcp.json` at your workspace's root:

```json
{
  "mcpServers": {
    "heart-ui": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@heart-ui/mcp"]
    }
  }
}
```

### Codex

```sh
codex mcp add heart-ui -- npx -y @heart-ui/mcp
```

That writes it to `~/.codex/config.toml`. To keep it with the project,
write it to `.codex/config.toml` in a trusted project instead:

```toml
[mcp_servers.heart-ui]
command = "npx"
args = ["-y", "@heart-ui/mcp"]
```

### Other clients

Any client that runs stdio servers takes the same command and arguments.
See your client's docs for where its configuration lives.

## Tools

| Tool | Input | Returns |
| --- | --- | --- |
| `search_items` | `query`, optional `type` and `category` | Items ranked by how well they match: name, type, description, and when to use it |
| `get_item` | `name` | The item's Markdown spec, its metadata and its file list |
| `get_item_source` | `name` | Every file of the item, as `heart-ui add` would write it |
| `get_install_command` | `names` | The `heart-ui add` command that copies the items into the project |
| `get_layout_rules` | none | The [layout rules](/guide/layout-rules) |
| `get_tokens` | none | The semantic tokens and the Tailwind utilities that read them |
| `audit_screen` | `paths` | The screen checklist for those files, as `heart-ui audit --json` reports it |

Search scores the words of the query against each item's name, title,
categories, description, when to use and when to avoid it, and a layout's
regions. Layouts rank a little higher, since a screen starts from one.
Describe what the screen does ("watch revenue and orders at a glance"),
not the item's name.

## A mirror or a local build

To read a registry folder on disk instead of the hosted one, such as a
build of your own registry, pass its path:

```sh
npx -y @heart-ui/mcp --registry ./dist/registry
```
