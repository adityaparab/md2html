import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { constants } from 'node:fs';
import { open, readdir, realpath } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import MarkdownIt, { type MarkdownIt as MarkdownParser } from 'markdown-it';
import taskLists from 'markdown-it-task-lists';
import hljs from 'highlight.js';
import { SERVER_OPTIONS, type ResolvedOptions } from './options.js';

export interface FileNode {
  name: string;
  path: string;
  type: 'directory' | 'file';
  children?: FileNode[];
}

export interface Heading {
  id: string;
  text: string;
  level: number;
}

export interface SearchMatch {
  path: string;
  name: string;
  title: string;
  matchType: 'title' | 'path' | 'heading' | 'content';
  headingId?: string;
  headingText?: string;
  snippet: string;
}

const IMAGE_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.bmp': 'image/bmp',
};
const MAX_MARKDOWN_BYTES = 10 * 1024 * 1024;

@Injectable()
export class MarkdownService {
  private readonly markdown: MarkdownParser;
  private pendingTree?: Promise<{
    root: FileNode;
    count: number;
    warnings: string[];
  }>;

  constructor(
    @Inject(SERVER_OPTIONS) private readonly options: ResolvedOptions,
  ) {
    this.markdown = new MarkdownIt({
      html: false,
      linkify: true,
      typographer: true,
      highlight: (code, language) =>
        language && hljs.getLanguage(language)
          ? hljs.highlight(code, { language, ignoreIllegals: true }).value
          : '',
    }).use(taskLists);

    const defaultLink = this.markdown.renderer.rules.link_open;
    this.markdown.renderer.rules.link_open = (
      tokens,
      index,
      opts,
      environment,
      self,
    ) => {
      const token = tokens[index];
      const href = String(token.attrGet('href') ?? '');
      const local = this.localReference(href, String(environment?.file ?? ''));
      if (local && /\.md$/i.test(local.file)) {
        token.attrSet(
          'href',
          `?file=${encodeURIComponent(local.file)}${local.hash}`,
        );
        token.attrSet('data-document', local.file);
      } else if (/^(https?:)?\/\//i.test(href)) {
        token.attrSet('target', '_blank');
        token.attrSet('rel', 'noopener noreferrer');
      }
      return defaultLink
        ? defaultLink(tokens, index, opts, environment, self)
        : self.renderToken(tokens, index, opts);
    };
    const defaultImage = this.markdown.renderer.rules.image!;
    this.markdown.renderer.rules.image = (
      tokens,
      index,
      opts,
      environment,
      self,
    ) => {
      const token = tokens[index];
      const local = this.localReference(
        String(token.attrGet('src') ?? ''),
        String(environment?.file ?? ''),
      );
      if (local)
        token.attrSet(
          'src',
          `/api/asset?path=${encodeURIComponent(local.file)}`,
        );
      token.attrSet('loading', 'lazy');
      return defaultImage(tokens, index, opts, environment, self);
    };
  }

  private localReference(reference: string, currentFile: string) {
    if (!reference || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference))
      return null;
    try {
      const url = new URL(reference, 'http://markdown.local/');
      const rawPath = decodeURIComponent(reference.split(/[?#]/)[0]);
      const file = path.posix.normalize(
        rawPath.startsWith('/')
          ? rawPath.slice(1)
          : path.posix.join(path.posix.dirname(currentFile), rawPath),
      );
      return { file, hash: url.hash };
    } catch {
      return null;
    }
  }

  /** Coalesce simultaneous refreshes, without keeping a stale filesystem cache. */
  getTree() {
    if (!this.pendingTree)
      this.pendingTree = this.scan().finally(() => {
        this.pendingTree = undefined;
      });
    return this.pendingTree;
  }

  private async scan() {
    let count = 0;
    const warnings: string[] = [];
    const visit = async (relativePath: string): Promise<FileNode> => {
      const node: FileNode = {
        name: relativePath
          ? path.posix.basename(relativePath)
          : path.basename(this.options.root) || this.options.root,
        path: relativePath,
        type: 'directory',
        children: [],
      };
      let entries;
      try {
        entries = await readdir(path.join(this.options.root, relativePath), {
          withFileTypes: true,
        });
      } catch {
        if (!relativePath)
          throw new NotFoundException(
            'The root directory is no longer available.',
          );
        warnings.push(relativePath);
        return node;
      }
      // Bound filesystem operations even for large repositories.
      for (const entry of entries) {
        if (entry.isSymbolicLink()) continue;
        const entryPath = path.posix.join(relativePath, entry.name);
        if (entry.isDirectory() && !this.options.ignore.includes(entry.name)) {
          const child = await visit(entryPath);
          if (child.children!.length) node.children!.push(child);
        } else if (entry.isFile() && /\.md$/i.test(entry.name)) {
          node.children!.push({
            name: entry.name,
            path: entryPath,
            type: 'file',
          });
          count++;
        }
      }
      node.children!.sort((a, b) => {
        if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
        return a.name.localeCompare(b.name, 'en', {
          numeric: true,
          sensitivity: 'base',
        });
      });
      return node;
    };
    return { root: await visit(''), count, warnings };
  }

  private async resolveFile(
    relativePath: string,
    allowed: (extension: string) => boolean,
  ) {
    if (
      typeof relativePath !== 'string' ||
      !relativePath ||
      relativePath.includes('\0') ||
      relativePath.includes('\\') ||
      path.isAbsolute(relativePath)
    ) {
      throw new BadRequestException(
        'Provide a file path relative to the root directory.',
      );
    }
    const normalized = path.posix.normalize(relativePath);
    if (
      normalized === '..' ||
      normalized.startsWith('../') ||
      normalized.split('/').some((part) => this.options.ignore.includes(part))
    ) {
      throw new NotFoundException('File not found.');
    }
    if (!allowed(path.extname(normalized).toLowerCase()))
      throw new NotFoundException('Unsupported file type.');
    const absolute = path.resolve(this.options.root, normalized);
    try {
      const resolved = await realpath(absolute);
      const relative = path.relative(this.options.root, resolved);
      if (
        !relative ||
        relative === '..' ||
        relative.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relative)
      )
        throw new Error('Outside root');
      // Match the scanner: symlink aliases must not expose ignored files or directories.
      if (resolved !== absolute) throw new Error('Symbolic link');
      return resolved;
    } catch {
      throw new NotFoundException('File not found.');
    }
  }

  private async readFile(
    relativePath: string,
    allowed: (extension: string) => boolean,
    maxBytes: number,
  ) {
    const absolute = await this.resolveFile(relativePath, allowed);
    let handle;
    try {
      handle = await open(
        absolute,
        constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0),
      );
      const info = await handle.stat();
      if (!info.isFile()) throw new NotFoundException('File not found.');
      if (info.size > maxBytes)
        throw new BadRequestException(
          `File exceeds the ${maxBytes / 1024 / 1024} MB limit.`,
        );
      const chunks: Buffer[] = [];
      let bytes = 0;
      for await (const chunk of handle.createReadStream({
        autoClose: false,
        highWaterMark: 64 * 1024,
      })) {
        bytes += (chunk as Buffer).length;
        if (bytes > maxBytes)
          throw new BadRequestException('File is too large.');
        chunks.push(chunk as Buffer);
      }
      return { buffer: Buffer.concat(chunks), info };
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      )
        throw error;
      throw new NotFoundException('File could not be read.');
    } finally {
      await handle?.close();
    }
  }

  async getDocument(file: string) {
    const { buffer, info } = await this.readFile(
      file,
      (ext) => ext === '.md',
      MAX_MARKDOWN_BYTES,
    );
    const source = buffer.toString('utf8');
    const environment = { file };
    const tokens = this.markdown.parse(source, environment);
    const headings: Heading[] = [];
    const usedIds = new Set<string>();
    for (let index = 0; index < tokens.length; index++) {
      const token = tokens[index];
      if (token.type !== 'heading_open') continue;
      const inline = tokens[index + 1];
      const text = (inline.children ?? [])
        .map((child) =>
          ['text', 'code_inline', 'image'].includes(child.type)
            ? child.content
            : '',
        )
        .join('');
      const id = this.slugifyHeading(text, usedIds);
      token.attrSet('id', id);
      headings.push({ id, text, level: Number(token.tag.slice(1)) });
    }
    const wordCount = source.trim() ? source.trim().split(/\s+/u).length : 0;
    return {
      path: file,
      name: path.posix.basename(file),
      title:
        headings.find((heading) => heading.level === 1)?.text ??
        path.posix.basename(file, path.posix.extname(file)),
      html: this.markdown.renderer.render(
        tokens,
        this.markdown.options,
        environment,
      ),
      headings,
      wordCount,
      readingMinutes: Math.max(1, Math.ceil(wordCount / 220)),
      updatedAt: info.mtime.toISOString(),
      revision: createHash('sha256').update(source).digest('hex'),
    };
  }

  async getAsset(file: string) {
    const { buffer } = await this.readFile(
      file,
      (ext) => ext in IMAGE_TYPES,
      25 * 1024 * 1024,
    );
    return {
      buffer,
      contentType: IMAGE_TYPES[path.extname(file).toLowerCase()],
    };
  }

  private slugifyHeading(text: string, usedIds: Set<string>) {
    const slug =
      text
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s_-]/gu, '')
        .trim()
        .replace(/\s/g, '-') || 'section';
    let id = slug;
    let suffix = 1;
    while (usedIds.has(id)) id = `${slug}-${suffix++}`;
    usedIds.add(id);
    return id;
  }

  async search(rawQuery: string) {
    const query = typeof rawQuery === 'string' ? rawQuery.trim() : '';
    if (!query) return { query: '', results: [] as SearchMatch[] };

    const needle = query.toLowerCase();
    const { root } = await this.getTree();
    const filePaths: string[] = [];
    const collect = (node: FileNode) => {
      if (node.type === 'file') filePaths.push(node.path);
      else node.children?.forEach(collect);
    };
    collect(root);

    const scored: Array<{ score: number; match: SearchMatch }> = [];
    const maxFilesToScan = 250;
    const maxFileBytes = 512 * 1024;

    for (const filePath of filePaths.slice(0, maxFilesToScan)) {
      const name = path.posix.basename(filePath);
      const fallbackTitle = path.posix.basename(
        filePath,
        path.posix.extname(filePath),
      );
      let source = '';
      try {
        const { buffer } = await this.readFile(
          filePath,
          (ext) => ext === '.md',
          maxFileBytes,
        );
        source = buffer.toString('utf8');
      } catch {
        // Fall back to path-only matching for very large or momentarily unreadable files.
        if (filePath.toLowerCase().includes(needle)) {
          scored.push({
            score: name.toLowerCase().includes(needle) ? 80 : 60,
            match: {
              path: filePath,
              name,
              title: fallbackTitle,
              matchType: 'path',
              snippet: filePath,
            },
          });
        }
        continue;
      }

      const lines = source.split(/\r?\n/);
      let docTitle = fallbackTitle;
      let inFence = false;
      const usedIds = new Set<string>();
      let currentHeading: { id: string; text: string } | undefined;
      let bestHeadingMatch: { id: string; text: string } | undefined;
      let firstContentMatch:
        { line: string; heading?: { id: string; text: string } } | undefined;

      for (const line of lines) {
        const trimmed = line.trim();
        if (/^(?:`{3,}|~{3,})/.test(trimmed)) {
          inFence = !inFence;
          continue;
        }
        if (!inFence) {
          const headingMatch = /^(#{1,6})\s+(.+?)\s*#*$/.exec(trimmed);
          if (headingMatch) {
            const plainHeading = headingMatch[2]
              .replace(/`([^`]+)`/g, '$1')
              .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
              .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
              .replace(/[*_~]+/g, '')
              .trim();
            const id = this.slugifyHeading(plainHeading, usedIds);
            if (headingMatch[1].length === 1 && docTitle === fallbackTitle) {
              docTitle = plainHeading || fallbackTitle;
            }
            currentHeading = { id, text: plainHeading };
            if (
              !bestHeadingMatch &&
              plainHeading.toLowerCase().includes(needle)
            ) {
              bestHeadingMatch = currentHeading;
            }
            continue;
          }
        }
        if (!firstContentMatch && line.toLowerCase().includes(needle)) {
          firstContentMatch = { line, heading: currentHeading };
        }
      }

      const lowerTitle = docTitle.toLowerCase();
      const lowerName = name.toLowerCase();
      const lowerPath = filePath.toLowerCase();

      if (lowerTitle.includes(needle) || lowerName.includes(needle)) {
        const exact = lowerTitle === needle || lowerName === needle;
        const starts =
          lowerTitle.startsWith(needle) || lowerName.startsWith(needle);
        scored.push({
          score: exact ? 120 : starts ? 105 : 95,
          match: {
            path: filePath,
            name,
            title: docTitle,
            matchType: 'title',
            snippet: firstContentMatch
              ? this.makeExcerpt(firstContentMatch.line, needle)
              : filePath,
          },
        });
      } else if (lowerPath.includes(needle)) {
        scored.push({
          score: 75,
          match: {
            path: filePath,
            name,
            title: docTitle,
            matchType: 'path',
            snippet: filePath,
          },
        });
      } else if (bestHeadingMatch) {
        scored.push({
          score: 85,
          match: {
            path: filePath,
            name,
            title: docTitle,
            matchType: 'heading',
            headingId: bestHeadingMatch.id,
            headingText: bestHeadingMatch.text,
            snippet: bestHeadingMatch.text,
          },
        });
      } else if (firstContentMatch) {
        scored.push({
          score: 50,
          match: {
            path: filePath,
            name,
            title: docTitle,
            matchType: 'content',
            headingId: firstContentMatch.heading?.id,
            headingText: firstContentMatch.heading?.text,
            snippet: this.makeExcerpt(firstContentMatch.line, needle),
          },
        });
      }
    }

    scored.sort(
      (a, b) =>
        b.score - a.score ||
        a.match.path.localeCompare(b.match.path, 'en', {
          numeric: true,
          sensitivity: 'base',
        }),
    );

    return {
      query,
      results: scored.slice(0, 25).map((entry) => entry.match),
    };
  }

  private makeExcerpt(line: string, needle: string) {
    const cleaned = line
      .replace(/^[\s>#*-]+/, '')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[*_~]+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const index = cleaned.toLowerCase().indexOf(needle);
    if (index < 0) return cleaned.slice(0, 120);
    const start = Math.max(0, index - 42);
    const end = Math.min(cleaned.length, index + needle.length + 68);
    return `${start > 0 ? '…' : ''}${cleaned.slice(start, end)}${end < cleaned.length ? '…' : ''}`;
  }
}
