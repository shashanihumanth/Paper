# Paper

Paper is the landing page for Paceprint.

## What it does

- Shows the full Paceprint launch page with the invented Kestrel Point Half Sample Race and its framed Poster, plus how it works, an examples gallery of invented Sample Races, an illustrative offer, an FAQ, and a closing waitlist.
- Lets visitors edit Race details and Race Stats live, switch between miles and kilometres, and preview the Poster.
- Imports a GPX file in the browser to replace the Route and derive Distance, Elevation Gain, Finish Time, and Pace; the file is never uploaded or saved.
- Includes demo-only waitlist forms in the opening and closing sections that validate locally and send or store nothing.
- Links the header and Recent races strip into the how-it-works, examples, offer, and FAQ sections.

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
