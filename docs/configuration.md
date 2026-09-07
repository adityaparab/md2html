# Your folder. Your flow.

A few useful options, with sensible defaults. You don't need a configuration file to get started.

## Choose a root

Run the command in your project directory, or give it a path. Paths containing spaces should be quoted.

```bash
md2html
md2html ./docs
md2html "/path/to/my notes"
```

Only `.md` files appear in the tree, including uppercase extensions such as `.MD`. Empty folders are omitted. Hidden folders are included unless ignored. Symbolic links are skipped.

## Ports and networking

The default bind address is `0.0.0.0` (all IPv4 interfaces) and the default port is `3000`. The `PORT` environment variable can supply a different default; an explicit `--port` takes precedence. Use port `0` to select a free port automatically.

```bash
md2html --port 4000
PORT=8080 md2html
md2html --port 0
```

To read on another device on the same trusted network:

```bash
md2html ./docs --port 4000
```

On that device, use the server machine's LAN IP, such as `http://192.168.1.20:4000`. The viewer has no authentication, so anyone who can reach that listener can read the selected Markdown files and supported images. To accept connections only from your own computer, pass `--host 127.0.0.1`.

## Ignored directories

`.git` and `node_modules` are skipped by default. Add more directory names with repeated `--ignore` flags. Matching is by exact directory name at any depth, not a glob or `.gitignore` pattern.

```bash
md2html --ignore dist --ignore build --ignore vendor
```

Use `--all` to include the default ignored directories. Explicit ignores still apply:

```bash
md2html --all --ignore private-notes
```

For the JavaScript API, `ignore` replaces the default list. Pass `ignore: []` to include all directories.

## Document behavior

- Documents are rendered on the server with raw HTML disabled.
- Relative `.md` links open inside the viewer. Heading fragments are preserved.
- Local images resolve relative to the selected file; a leading `/` resolves from the workspace root.
- Supported local images: PNG, JPEG, GIF, WebP, AVIF, SVG, ICO, and BMP.
- Markdown files have a 10 MB limit; image files have a 25 MB limit.
- Paths outside the root, ignored folders, and symlinks cannot be served through the document or image endpoints.
- Images loaded from remote URLs need network access. The interface itself is bundled locally.
- Folders that cannot be read are skipped with a notice.

## JavaScript API

```ts
import { serve, createMarkdownServer } from '@adityaparab/md2html';

const app = await serve({
  root: process.cwd(),
  host: '0.0.0.0',
  port: 3000,
  ignore: ['.git', 'node_modules', 'dist'],
});

console.log(await app.getUrl());
await app.close();
```

`createMarkdownServer()` returns an initialized NestJS Express application without listening. Use it for integration tests or to configure the app before `app.listen(port, host)`. `serve()` starts the listener and returns the same application type. Importing the package never starts a server.

## HTTP endpoints

| Route | Response |
| --- | --- |
| `GET /` | The reading interface |
| `GET /api/tree` | Root, recursive children, document count, and scan warnings |
| `GET /api/document?path=docs%2Fguide.md` | HTML, headings, word count, timestamps, and content revision |
| `GET /api/asset?path=images%2Fdiagram.png` | A supported image inside the root |

File paths in query parameters are URL-encoded paths relative to the workspace root.
