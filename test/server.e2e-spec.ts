import { mkdtemp, mkdir, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createMarkdownServer, serve } from '../src/index.js';

describe('Markdown server HTTP API', () => {
  let root: string;
  let app: Awaited<ReturnType<typeof createMarkdownServer>>;

  beforeAll(async () => {
    root = await realpath(await mkdtemp(path.join(tmpdir(), 'md2html-http-')));
    await mkdir(path.join(root, 'notes'));
    await writeFile(
      path.join(root, 'notes/hello world.md'),
      '# Hello\n\nA **beautiful** document.',
    );
    await writeFile(
      path.join(root, 'diagram.svg'),
      '<svg xmlns="http://www.w3.org/2000/svg"/>',
    );
    app = await createMarkdownServer({ root });
  });

  afterAll(async () => {
    await app?.close();
    await rm(root, { recursive: true, force: true });
  });

  it('serves the complete browser and its packaged static assets', async () => {
    const index = await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Content-Type', /html/);
    expect(index.text).toContain('Document browser');
    expect(index.headers['content-security-policy']).toContain(
      "script-src 'self'",
    );
    expect(index.headers['x-content-type-options']).toBe('nosniff');
    await request(app.getHttpServer())
      .get('/styles.css')
      .expect(200)
      .expect('Content-Type', /css/);
    await request(app.getHttpServer())
      .get('/app.js')
      .expect(200)
      .expect('Content-Type', /javascript/);
    await request(app.getHttpServer()).get('/theme.js').expect(200);
  });

  it('exposes a root-based tree and renders encoded paths', async () => {
    const tree = await request(app.getHttpServer())
      .get('/api/tree')
      .expect(200);
    expect(tree.body.count).toBe(1);
    const doc = await request(app.getHttpServer())
      .get('/api/document')
      .query({ path: 'notes/hello world.md' })
      .expect(200);
    expect(doc.body.html).toContain('<strong>beautiful</strong>');
    expect(doc.body.path).toBe('notes/hello world.md');

    const search = await request(app.getHttpServer())
      .get('/api/search')
      .query({ q: 'beautiful' })
      .expect(200);
    expect(search.body.results).toHaveLength(1);
    expect(search.body.results[0].path).toBe('notes/hello world.md');
  });

  it('limits file access and validates malformed queries', async () => {
    await request(app.getHttpServer()).get('/api/document').expect(400);
    await request(app.getHttpServer())
      .get('/api/document?path=a.md&path=b.md')
      .expect(400);
    await request(app.getHttpServer())
      .get('/api/document')
      .query({ path: '../secret.md' })
      .expect(404);
    await request(app.getHttpServer())
      .get('/api/document')
      .query({ path: 'missing.md' })
      .expect(404);
    await request(app.getHttpServer()).get('/package.json').expect(404);
  });

  it('serves image assets with an isolated content policy', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/asset')
      .query({ path: 'diagram.svg' })
      .expect(200);
    expect(response.headers['content-type']).toContain('image/svg+xml');
    expect(response.headers['content-security-policy']).toContain('sandbox');
    await request(app.getHttpServer())
      .get('/api/asset')
      .query({ path: 'notes/hello world.md' })
      .expect(404);
  });

  it('listens on all IPv4 interfaces by default on an OS-assigned port', async () => {
    const server = await serve({ root, port: 0 });
    try {
      expect(server.getHttpServer().address()).toMatchObject({
        address: '0.0.0.0',
        family: 'IPv4',
      });
      expect(await server.getUrl()).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
      const response = await fetch(`${await server.getUrl()}/api/tree`);
      expect(response.status).toBe(200);
    } finally {
      await server.close();
    }
  });

  it('rejects a file as root and invalid port values', async () => {
    await expect(
      createMarkdownServer({ root: path.join(root, 'diagram.svg') }),
    ).rejects.toThrow('Not a directory');
    await expect(createMarkdownServer({ root, port: -1 })).rejects.toThrow(
      'Port must be',
    );
    await expect(createMarkdownServer({ root, port: 65536 })).rejects.toThrow(
      'Port must be',
    );
  });
});
