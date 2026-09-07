# Make yourself at home

From a folder of plain text to a reading space that feels just right. Here's everything you need to get started.

## Installation

You'll need **Node.js 22 or later**. After the package is published, choose the workflow that suits you.

### Run without installing globally

```bash
cd your-project
npx @adityaparab/md2html
```

### Install the command

```bash
npm install --global @adityaparab/md2html
cd your-project
md2html
```

Open **http://127.0.0.1:3000** on your computer. The server listens on all IPv4 interfaces (`0.0.0.0`) by default, so another device on the same network can use your computer's LAN IP with port `3000`. Press `Ctrl+C` in your terminal to stop the server.

## Find your way around

The file browser starts at the directory where you ran the command. Folders open and close with a click; folders with no Markdown files stay out of the way. If your root has a `README.md`, it opens first.

Use the search field to filter documents by filename or path. On a phone, tap the panel icon in the top left to open the file browser.

| Action | How |
| --- | --- |
| Find a document | `⌘ K` on macOS, `Ctrl K` elsewhere |
| Clear search or close the drawer | `Escape` |
| Navigate files and controls | `Tab`, then `Enter` |
| Jump to a heading | Use “On this page” on wide screens |
| Share a document URL | Click the link icon in the top bar |
| Hide the sidebars | Click the focus icon on desktop |
| Return to the top | Use “Back to top” below the document |

## Choose your atmosphere

The appearance controls live at the bottom of the sidebar:

- **Light:** warm paper, soft borders, and a terracotta accent.
- **Dark:** deep, quiet tones for low-light reading.
- **System:** follows your operating system, even when it changes during a session.

System is the default. Your preference is saved in your browser for the current site. If browser storage is unavailable, theme controls still work for the current page.

## Keep writing

Edit a document in your favorite editor. Every five seconds, an active browser tab checks for new files and updates the document you're reading. Your scroll position stays in place. Checks pause in hidden tabs and resume when you return.

The refresh icon forces a new scan. If a file is moved or deleted, the viewer tells you and keeps the rest of your workspace accessible. Restore the file and it appears again.

> md2html is a reader. It never edits your Markdown files.

## Next steps

Read about [configuration](configuration.md), explore the [Markdown guide](markdown-guide.md), or return to the [overview](../README.md).
