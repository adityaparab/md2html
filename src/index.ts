import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module.js';
import {
  DEFAULT_IGNORES,
  type MarkdownServerOptions,
  type ResolvedOptions,
} from './options.js';

export type { MarkdownServerOptions } from './options.js';
export type { FileNode, Heading, SearchMatch } from './markdown.service.js';

/** Create an initialized NestJS app. Call app.listen() to start and app.close() to stop. */
export async function createMarkdownServer(
  options: MarkdownServerOptions = {},
) {
  const root = await realpath(path.resolve(options.root ?? process.cwd()));
  if (!(await stat(root)).isDirectory())
    throw new Error(`Not a directory: ${root}`);
  const resolved: ResolvedOptions = {
    root,
    port: options.port ?? 3000,
    host: options.host ?? '0.0.0.0',
    ignore: options.ignore ?? DEFAULT_IGNORES,
  };
  if (
    !Number.isInteger(resolved.port) ||
    resolved.port < 0 ||
    resolved.port > 65535
  ) {
    throw new Error('Port must be an integer between 0 and 65535.');
  }
  const app = await NestFactory.create<NestExpressApplication>(
    AppModule.register(resolved),
    { logger: false, abortOnError: false },
  );
  app.disable('x-powered-by');
  app.use((_request: Request, response: Response, next: NextFunction) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('Cache-Control', 'no-cache');
    response.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: http: data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
    );
    next();
  });
  app.useStaticAssets(fileURLToPath(new URL('./public/', import.meta.url)), {
    dotfiles: 'deny',
  });
  await app.init();
  return app;
}

/** Start a server on all IPv4 interfaces by default. Stop it with await app.close(). */
export async function serve(options: MarkdownServerOptions = {}) {
  const app = await createMarkdownServer(options);
  try {
    await app.listen(options.port ?? 3000, options.host ?? '0.0.0.0');
  } catch (error) {
    await app.close();
    throw error;
  }
  return app;
}
