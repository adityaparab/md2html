#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { serve } from './index.js';
import { DEFAULT_IGNORES } from './options.js';

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      port: { type: 'string', short: 'p' },
      host: { type: 'string' },
      ignore: { type: 'string', multiple: true },
      all: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    },
  });
  if (values.help) {
    console.log(
      `\n  md2html — a beautiful home for your Markdown\n\n  Usage: md2html [directory] [options]\n\n  With no directory, browse the current working directory.\n\n  -p, --port <number>   Port to listen on (default: 3000; 0: random)\n      --host <address>  Bind address (default: 127.0.0.1)\n      --ignore <name>   Skip a directory name; can be repeated\n      --all             Include .git and node_modules\n  -h, --help            Show this help\n  -v, --version         Show the package version\n`,
    );
    return;
  }
  if (values.version) {
    const metadata = JSON.parse(
      await readFile(new URL('../package.json', import.meta.url), 'utf8'),
    ) as { version: string };
    console.log(metadata.version);
    return;
  }
  if (positionals.length > 1)
    throw new Error(
      'Expected at most one directory. Run md2html --help for usage.',
    );
  const portValue = values.port ?? process.env.PORT ?? '3000';
  if (!/^\d+$/.test(portValue))
    throw new Error('Port must be an integer between 0 and 65535.');
  const root = path.resolve(positionals[0] ?? process.cwd());
  const app = await serve({
    root,
    port: Number(portValue),
    host: values.host,
    ignore: [...(values.all ? [] : DEFAULT_IGNORES), ...(values.ignore ?? [])],
  });
  app.enableShutdownHooks();
  console.log(
    `\n  md2html\n  Your Markdown, beautifully readable.\n\n  Local   ${await app.getUrl()}\n  Folder  ${root}\n\n  Press Ctrl+C to stop.\n`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(
    `\n  md2html: ${message.includes('EADDRINUSE') ? 'That port is already in use. Choose another with --port <number>.' : message}\n`,
  );
  process.exitCode = 1;
});
