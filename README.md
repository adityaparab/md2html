# Your Markdown, beautifully readable.

A quiet, considered space for your documentation. **md2html** turns a folder of Markdown files into a beautiful, searchable reading experience — right on your machine.

> Your files stay yours. No uploads, no accounts, no configuration. Just open a folder and start reading.

## Get started

Once the package is published, run it from any folder with Node.js 22 or later:

```bash
npx @adityaparab/md2html
```

Open **http://127.0.0.1:3000** and make yourself at home. Your current directory becomes the root of the file tree, and every Markdown document has a place. To read on another device on the same network, use your computer's LAN IP with port `3000`.

For development before the first release:

```bash
yarn install
yarn build
node dist/main.js
```

## A little less friction

- **See the whole picture.** Explore nested folders in a clean, searchable file tree.
- **Read comfortably.** Thoughtful typography, highlighted code, and responsive layouts.
- **Follow your system.** Light and dark themes adapt to your device, with a manual override whenever you want.
- **Stay in the flow.** Jump between headings, follow local Markdown links, and copy code with a click.
- **Keep it current.** Edit your files in any editor. The browser picks up changes automatically.

## Make it your own

Point md2html at a specific folder, choose a port, or leave out directories you don't need.

```bash
md2html ./docs --port 4000
md2html . --ignore build --ignore vendor
```

| Option | What it does | Default |
| --- | --- | --- |
| `[directory]` | Choose the folder to browse | Current directory |
| `--port`, `-p` | Set the listening port | `3000` |
| `--host` | Set the network bind address | `0.0.0.0` |
| `--ignore` | Skip a directory name at any depth; repeatable | `.git`, `node_modules` |
| `--all` | Include the default ignored directories | Off |

See [configuration](docs/configuration.md) for all the details, including access from another device.

## Built for real documents

Headings, tables, checklists, blockquotes, images, and fenced code all get room to breathe. Local links resolve from the document you're reading, so your documentation works the way you wrote it.

Explore the [Markdown guide](docs/markdown-guide.md) to see what's supported, or read [getting started](docs/getting-started.md) for installation and keyboard shortcuts.

## Use it in your code

The package also exports a small, typed JavaScript API backed by NestJS.

```ts
import { serve } from '@adityaparab/md2html';

const app = await serve({
  root: './docs',
  port: 3000,
});

// When you're finished:
await app.close();
```

Use `createMarkdownServer(options)` to create an initialized NestJS application without starting a listener, then call `app.listen(port, host)` yourself. Both functions accept `root`, `port`, `host`, and `ignore`. For `createMarkdownServer`, `port` and `host` are used only by `serve`; pass them to `app.listen` when managing the listener yourself.

## Developing & publishing

```bash
yarn verify      # Build, lint, unit tests, and HTTP integration tests
npm pack         # Build an installable tarball including the frontend
```

Use `yarn verify` (or `npm run verify`) to run the project checks. In Yarn Classic,
`yarn check` is a built-in dependency checker; `yarn run check` remains available
as an alias for the project's verification script.

The package name is **@adityaparab/md2html**; the CLI command is **md2html**. See the [publishing guide](docs/publishing.md) for a release walkthrough.

## License

Released under the **MIT License**. Copyright (c) 2026 Aditya Parab. See the included `LICENSE` file for the full terms.

The software is provided "as is", without warranty. Support and maintenance are voluntary, with no guaranteed updates, fixes, or response times.

---

Built with NestJS, markdown-it, and highlight.js. Designed to give your words a little more clarity.
