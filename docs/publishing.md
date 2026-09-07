# From your folder to npm

This project is packaged as **@adityaparab/md2html**, with **md2html** as the installed command. The web interface is built into the package.

## Before the first release

Confirm that your npm account can publish under the `@adityaparab` scope. A personal scope and an organization scope both support scoped package names; organization permissions must grant your account publishing access.

The project is licensed under the **MIT License**, with copyright attributed to Aditya Parab. The standard license text, including its warranty and liability disclaimer, is included in the root `LICENSE` file and the npm package. Fill in the author and repository fields as appropriate.

## Verify the package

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
npm install /absolute/path/to/adityaparab-md2html-0.0.1.tgz
printf '# Hello from another folder\n' > README.md
npx --no-install md2html
```

The root should be `/tmp/md2html-preview`, not the package's installation directory.

## Publish

When you're ready to release:

```bash
npm login
npm publish --access public
```

Publishing runs the full build, lint, and test suite via `prepublishOnly`. The package also sets `publishConfig.access` to `public`, so the scoped package is intended to be public.

No package has been published by the project setup itself.

## Try the published version

```bash
npx @adityaparab/md2html
```

For future releases, increment the version in `package.json` before publishing. npm does not allow replacing an already published version.

## Implementation references

- [npm package metadata and executable configuration](https://docs.npmjs.com/cli/v11/configuring-npm/package-json)
- [npm lifecycle scripts](https://docs.npmjs.com/cli/v11/using-npm/scripts)
- [markdown-it usage and rendering](https://github.com/markdown-it/markdown-it/blob/master/docs/usage.md)
