# From your folder to npm

This project is packaged as **@adityaparab/md2html**, with **md2html** as the installed command. The web interface is built into the package.

## Automated releases on push or merge to `main`

Every push or merged pull request to `main` runs the GitHub Actions workflow in `.github/workflows/release.yml`:

1. **Verify** (`pull_request` and `push` to `main`): installs dependencies with `yarn install --frozen-lockfile`, runs `yarn verify` (build, lint, unit tests, and HTTP integration tests), and checks `npm pack --dry-run`.
2. **Release** (`push` to `main` only): runs `semantic-release` to determine the next semantic version from Conventional Commits, publishes the package to npm via **Trusted Publishing (GitHub OIDC)** with automatic provenance, creates the `vX.Y.Z` Git tag, and creates a GitHub Release with generated release notes.

### Conventional Commits rules

| Commit prefix | Version bump | Example |
| --- | --- | --- |
| `fix:` | Patch (`0.0.x`) | `fix: handle encoded anchors in local links` |
| `feat:` | Minor (`0.x.0`) | `feat: add full-text search command palette` |
| `feat!:` or `BREAKING CHANGE:` | Major (`x.0.0`) | `feat!: drop Node 20 support` |
| `docs:`, `chore:`, `style:`, `refactor:`, `test:` | No release | `docs: clarify LAN configuration` |

### One-time npm Trusted Publishing setup

Because releases authenticate via GitHub OIDC (no `NPM_TOKEN` secret required), link the repository once in npm package settings:

1. Open **https://www.npmjs.com/package/@adityaparab/md2html/access**.
2. Under **Trusted Publisher**, select **GitHub Actions** and enter (case-sensitive):
   - **Organization or user:** `adityaparab`
   - **Repository:** `md2html`
   - **Workflow filename:** `release.yml`
   - **Environment name:** *(leave blank)*
3. Save the trusted publisher configuration.

If you want `semantic-release` to continue numbering from `0.0.2` (e.g., `0.0.3` / `0.1.0`) rather than starting at `1.0.0`, push an initial `v0.0.2` tag on the commit that released `0.0.2` before your next release push:

```bash
git tag v0.0.2 153f06c
git push origin v0.0.2
```

## Verify the package locally

```bash
yarn install --frozen-lockfile
yarn verify
npm pack --dry-run
npm pack
```

The `prepack` script builds the project. Only the compiled server, browser assets, package metadata, license, README, and documentation are included. Source tests, development output, and local workspace files are excluded by the package allowlist.

## Test it from another directory

Install the generated tarball into a temporary project to exercise the same executable users will receive:

```bash
mkdir /tmp/md2html-preview
cd /tmp/md2html-preview
npm init -y
npm install /absolute/path/to/adityaparab-md2html-0.0.2.tgz
printf '# Hello from another folder\n' > README.md
npx --no-install md2html
```

The root should be `/tmp/md2html-preview`, not the package's installation directory.

## Try the published version

```bash
npx @adityaparab/md2html
```

## Implementation references

- [npm Trusted Publishing with OIDC](https://docs.npmjs.com/trusted-publishers)
- [npm package metadata and executable configuration](https://docs.npmjs.com/cli/v11/configuring-npm/package-json)
- [npm lifecycle scripts](https://docs.npmjs.com/cli/v11/using-npm/scripts)
- [semantic-release documentation](https://semantic-release.gitbook.io/semantic-release)
