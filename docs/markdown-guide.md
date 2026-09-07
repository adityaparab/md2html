# Let your words breathe

Markdown keeps writing simple. md2html gives that simplicity a considered presentation, from the first heading to the last line of code.

## The essentials

Write with **bold emphasis**, *a softer emphasis*, or ~~a change of mind~~. Use `inline code` for filenames, commands, and small technical details.

A link to [getting started](getting-started.md) stays inside your workspace. External links, such as the [Markdown specification](https://spec.commonmark.org/), open in a new tab.

## A place for code

Fenced code blocks support syntax highlighting. Add a language after the opening three backticks. Use the copy button to bring a snippet into your editor.

```typescript
import { serve } from '@adityaparab/md2html';

const app = await serve({
  root: './docs',
  port: 3000,
});

console.log(`Your reading space: ${await app.getUrl()}`);
```

Unknown languages still display as escaped plain text. Long lines scroll within the code block, keeping the page comfortable on a small screen.

## Bring structure to the page

### Lists that make sense

1. Pick a folder full of ideas.
2. Run one command.
3. Find a little room to think.

Lists can be nested, too:

- A clear beginning
  - The context that matters
  - A useful example
- A thoughtful ending

### Keep track of the details

- [x] Find your Markdown files
- [x] Make them beautiful
- [x] Follow your system theme
- [ ] Write your next great idea

Task lists are read-only, just like the rest of the viewer.

## Compare at a glance

| Feature | Why it helps |
| --- | --- |
| File tree | See how your documents fit together |
| Syntax highlighting | Understand code at a glance |
| Page outline | Go straight to the section you need |
| Responsive tables | Keep wide content readable on a phone |

## Give an idea some space

> Simplicity is leaving enough room for the things that matter.
>
> Blockquotes offer a gentle pause in a longer document. Use them for a note, a thought, or a helpful aside.

## Images and links

Image paths are relative to the current document. For example:

```markdown
![A diagram](./images/diagram.png)
[Another page](./getting-started.md)
[Jump to a section](./configuration.md#ports-and-networking)
```

A leading `/` refers to the workspace root. Paths cannot escape that root. Standard HTTP and HTTPS image URLs are supported too.

## Heading links

Headings receive readable anchors automatically. Repeated headings get unique suffixes. Hover a heading to reveal its link, or use the page outline on a wide screen.

## What stays plain text

Raw HTML is displayed as text, so scripts embedded in Markdown do not execute. YAML front matter, Mermaid diagrams, and mathematical notation do not receive special processing. Fenced blocks remain readable as code.

---

Ready to write? Return to [getting started](getting-started.md) or the [overview](../README.md).
