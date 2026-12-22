# Paper

Paper is the landing page for Paceprint.

## Development

Requires Node.js 26 or later and pnpm 12.30.1 (`packageManager` pins the exact pnpm version).

Install dependencies:

```sh
pnpm install
```

Start the local dev server:

```sh
pnpm dev
```

Vite prints the local URL to open in a browser.

Run the checks:

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

`pnpm preview` serves the production build from `dist/` after `pnpm build`.

Pull requests run lint, typecheck, tests, and build in GitHub Actions. The workflow has read-only permissions and no publish or deploy step.

## Security

Report vulnerabilities privately. See [SECURITY.md](SECURITY.md).

## License

MIT. See [LICENSE](LICENSE).
