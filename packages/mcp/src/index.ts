#!/usr/bin/env node
import { resolve } from 'node:path'
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio'
import { hostedSource, localSource } from './registry.ts'
import { createServer } from './server.ts'

const args = process.argv.slice(2)
const usage = 'Usage: heart-ui-mcp [--registry <dir>]\n'
if (args.length && !(args.length === 2 && args[0] === '--registry' && args[1])) {
  process.stderr.write(usage)
  process.exit(2)
}
const source = args[1] ? localSource(resolve(args[1])) : hostedSource()
// stdout carries the protocol; the project is the folder the agent starts the server in.
await createServer(source, process.cwd()).connect(new StdioServerTransport())
