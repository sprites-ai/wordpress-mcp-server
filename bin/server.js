#!/usr/bin/env node
// Local stdio entry point for the hosted Sprites MCP server.
//
// Clients that only launch local (stdio) servers run this file. It bridges stdio to the
// hosted endpoint over streamable HTTP and runs the OAuth sign-in in your browser the first
// time (tokens are cached in ~/.mcp-auth). Clients that support remote servers can skip this
// and add https://mcp.sprites.ai/mcp directly.
'use strict';

const { spawn } = require('node:child_process');
const path = require('node:path');

const DEFAULT_URL = 'https://mcp.sprites.ai/mcp';
const url = process.env.SPRITES_MCP_URL || DEFAULT_URL;

// mcp-remote does the stdio <-> streamable HTTP bridge and the OAuth flow.
const proxy = path.join(path.dirname(require.resolve('mcp-remote/package.json')), 'dist', 'proxy.js');

const child = spawn(process.execPath, [proxy, url, ...process.argv.slice(2)], { stdio: 'inherit' });

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => child.kill(signal));
}
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});
child.on('error', (err) => {
  process.stderr.write(`sprites-mcp: could not start the bridge: ${err.message}\n`);
  process.exit(1);
});
