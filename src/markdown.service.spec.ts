import 'reflect-metadata';
import {
  mkdtemp,
  mkdir,
  realpath,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { MarkdownService } from './markdown.service.js';

describe('Markdown workspace', () => {
  let root: string;
  let outside: string;
  let service: MarkdownService;

  beforeEach(async () => {
    root = await realpath(await mkdtemp(path.join(tmpdir(), 'md2html-unit-')));
    outside = await realpath(
      await mkdtemp(path.join(tmpdir(), 'md2html-outside-')),
    );
    service = new MarkdownService({
      root,
      port: 0,
      host: '127.0.0.1',
      ignore: ['.git', 'node_modules'],
    });
  });
  afterEach(async () => {
    await Promise.all([
      rm(root, { recursive: true, force: true }),
      rm(outside, { recursive: true, force: true }),
    ]);
  });

  it('discovers Markdown recursively, retains the root, prunes empty folders, and ignores dependency directories and symlinks', async () => {
    await Promise.all(
      ['docs/deep', 'empty', '.notes', 'node_modules/pkg', '.git'].map(
        (folder) => mkdir(path.join(root, folder), { recursive: true }),
      ),
    );
    await Promise.all(
      [
        'README.md',
        'docs/deep/Guide.MD',
        '.notes/idea.md',
        'node_modules/pkg/README.md',
        '.git/hidden.md',
        'empty/a.txt',
      ].map((file) => writeFile(path.join(root, file), '# Test')),
    );
    await symlink(path.join(root, 'docs'), path.join(root, 'linked'));
    const tree = await service.getTree();
    expect(tree.count).toBe(3);
    expect(tree.root.name).toBe(path.basename(root));
    expect(tree.root.children?.map((node) => node.name)).toEqual([
      '.notes',
      'docs',
      'README.md',
    ]);
    expect(tree.root.children?.[1].children?.[0].children?.[0].path).toBe(
      'docs/deep/Guide.MD',
    );
  });

  it('rescans added and removed files and supports an empty directory', async () => {
    expect((await service.getTree()).count).toBe(0);
    await writeFile(path.join(root, 'new.md'), '# New');
    expect((await service.getTree()).count).toBe(1);
    await rm(path.join(root, 'new.md'));
    expect((await service.getTree()).count).toBe(0);
  });

  it('renders tables, task lists, highlighted code, and collision-free Unicode heading anchors', async () => {
    await writeFile(
      path.join(root, 'README.md'),
      '# Hello **world**\n\n## Café\n\n## Café\n\n## Café-1\n\n| Key | Value |\n| --- | --- |\n| foo | bar |\n\n- [x] Done\n- [ ] Todo\n\n```ts\nconst answer = 42;\n```',
    );
    const doc = await service.getDocument('README.md');
    expect(doc.title).toBe('Hello world');
    expect(doc.headings.map((heading) => heading.id)).toEqual([
      'hello-world',
      'café',
      'café-1',
      'café-1-1',
    ]);
    expect(doc.html).toContain('<table>');
    expect(doc.html).toContain('type="checkbox"');
    expect(doc.html).toContain('disabled=""');
    expect(doc.html).toContain('hljs-keyword');
    expect(doc.readingMinutes).toBe(1);
    expect(doc.wordCount).toBeGreaterThan(0);
  });

  it('escapes embedded HTML and rejects dangerous Markdown URLs', async () => {
    await writeFile(
      path.join(root, 'unsafe.md'),
      '<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[bad](javascript:alert(1))\n\n```unknown\n</code><script>alert(1)</script>\n```',
    );
    const { html } = await service.getDocument('unsafe.md');
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('href="javascript:');
    expect(html).toContain('&lt;script&gt;');
  });

  it('resolves relative links, encoded filenames, root links, and images from the document directory', async () => {
    await mkdir(path.join(root, 'docs'));
    await writeFile(
      path.join(root, 'docs/a.md'),
      '[guide](../My%20Guide.md#hello)\n\n[root](/README.md)\n\n![image](./images/a%20b.png)\n\n[web](https://example.com)',
    );
    const { html } = await service.getDocument('docs/a.md');
    expect(html).toContain('href="?file=My%20Guide.md#hello"');
    expect(html).toContain('href="?file=README.md"');
    expect(html).toContain('src="/api/asset?path=docs%2Fimages%2Fa%20b.png"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('returns a new content revision after an edit', async () => {
    await writeFile(path.join(root, 'edit.md'), '# Before');
    const before = await service.getDocument('edit.md');
    await writeFile(path.join(root, 'edit.md'), '# After');
    const after = await service.getDocument('edit.md');
    expect(after.revision).not.toBe(before.revision);
    expect(after.html).toContain('After');
  });

  it.each([
    '../secret.md',
    'docs/../../secret.md',
    '/etc/passwd',
    'a\\b.md',
    'a\0.md',
    '',
    'package.json',
    'node_modules/pkg/README.md',
  ])('rejects invalid or inaccessible paths: %s', async (file) => {
    await expect(service.getDocument(file)).rejects.toThrow();
  });

  it('rejects symlinks to external files and directories, and aliases to ignored paths', async () => {
    await writeFile(path.join(outside, 'secret.md'), 'secret');
    await mkdir(path.join(root, 'node_modules'));
    await writeFile(path.join(root, 'node_modules/private.md'), 'private');
    await symlink(
      path.join(outside, 'secret.md'),
      path.join(root, 'secret.md'),
    );
    await symlink(outside, path.join(root, 'external'));
    await symlink(
      path.join(root, 'node_modules/private.md'),
      path.join(root, 'alias.md'),
    );
    await expect(service.getDocument('secret.md')).rejects.toThrow(
      'File not found',
    );
    await expect(service.getDocument('external/secret.md')).rejects.toThrow(
      'File not found',
    );
    await expect(service.getDocument('alias.md')).rejects.toThrow(
      'File not found',
    );
  });

  it('serves only supported image types and rejects oversized Markdown', async () => {
    await writeFile(
      path.join(root, 'image.svg'),
      '<svg xmlns="http://www.w3.org/2000/svg"/>',
    );
    await writeFile(path.join(root, 'secret.txt'), 'secret');
    await writeFile(
      path.join(root, 'large.md'),
      Buffer.alloc(10 * 1024 * 1024 + 1),
    );
    expect((await service.getAsset('image.svg')).contentType).toBe(
      'image/svg+xml',
    );
    await expect(service.getAsset('secret.txt')).rejects.toThrow(
      'Unsupported file type',
    );
    await expect(service.getDocument('large.md')).rejects.toThrow('10 MB');
  });

  it('lets callers include default ignored folders', async () => {
    await mkdir(path.join(root, 'node_modules'));
    await writeFile(path.join(root, 'node_modules/test.md'), '# Included');
    const all = new MarkdownService({
      root,
      port: 0,
      host: '127.0.0.1',
      ignore: [],
    });
    expect((await all.getTree()).count).toBe(1);
    expect((await all.getDocument('node_modules/test.md')).title).toBe(
      'Included',
    );
  });

  it('searches across document titles, headings, and body content while respecting ignored folders', async () => {
    await mkdir(path.join(root, 'docs'));
    await mkdir(path.join(root, 'node_modules'));
    await writeFile(
      path.join(root, 'README.md'),
      '# Overview\n\nThis mentions a unique needle in body prose.',
    );
    await writeFile(
      path.join(root, 'docs/guide.md'),
      '# Guide\n\n## Needle Heading\n\nOther content here.',
    );
    await writeFile(
      path.join(root, 'node_modules/ignored.md'),
      '# Needle Ignored',
    );

    expect((await service.search('   ')).results).toEqual([]);

    const result = await service.search('needle');
    expect(result.results.map((item) => item.path)).toEqual([
      'docs/guide.md',
      'README.md',
    ]);
    expect(result.results[0]).toMatchObject({
      matchType: 'heading',
      headingId: 'needle-heading',
      headingText: 'Needle Heading',
    });
    expect(result.results[1]).toMatchObject({
      matchType: 'content',
      headingId: 'overview',
    });
    expect(result.results[1].snippet).toContain('unique needle');
  });
});
