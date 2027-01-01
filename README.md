# e-ink-ui-lib

[![PR Checks](https://github.com/AlexisRoe/e-ink-ui-lib/actions/workflows/pr.yml/badge.svg)](https://github.com/AlexisRoe/e-ink-ui-lib/actions/workflows/pr.yml)
[![npm version](https://img.shields.io/npm/v/e-ink-ui-lib.svg)](https://www.npmjs.com/package/e-ink-ui-lib)
[![License: MIT](https://img.shields.io/badge/license-MIT-informational.svg)](LICENSE)
[![Security by design](https://img.shields.io/badge/security-by%20design-success.svg)](#security-by-design)

My first very own UI library. This one is meant for e-ink screen tablets and devices, built with React. It is intentionally built for e-ink tablet like a Boox Lumi II. If you want to develop for integrated e-ink displays (e.g. ESP32), please have a look into [Marco Mattes cool library](https://epaper-components.dev/) for e-ink ready components.

75+ components across Actions, Data Display, Forms, Layout and Typography — browse them all, plus full
application examples, in Storybook (`npm run storybook`).

![AI chat application example](screenshots/ai-chat-application.example.png)

## Contents

- [e-ink-ui-lib](#e-ink-ui-lib)
  - [Contents](#contents)
  - [Motivation](#motivation)
  - [Screenshots](#screenshots)
  - [How to start](#how-to-start)
    - [Local development and testing](#local-development-and-testing)
    - [Integrating into your own project](#integrating-into-your-own-project)
  - [Technologies](#technologies)
  - [Architecture](#architecture)
  - [Security by design](#security-by-design)
  - [Contributing](#contributing)
  - [Releasing](#releasing)
  - [Acknowledgements](#acknowledgements)
  - [License](#license)

## Motivation

To be honest, it started when I got my Boox Lumi e-ink tablet. Creating my first application with [e-ink library by Marco Mattes](https://epaper-components.dev/). Then I wanted to use native components in react. The library is heavily influenced by his library of awesome components, honestly have a look. But also working with [Mantine](https://mantine.dev/getting-started/) and [shadcn](https://ui.shadcn.com/) had a big influence how I did things here.

Since Mantine or shadcn, seem to be a bit too heavy for low powered android based e-ink tablets or devices, I developed this lib.

E-ink displays are not just "low-color screens" — they refresh slowly, render only greys, and have no
meaningful concept of hover states, transitions, or color-coded UI. Most component libraries assume an
LCD/OLED panel and quietly break these assumptions once they hit real e-ink hardware.

`e-ink-ui-lib` exists to give e-ink tablet and device projects a set of components that are designed
around those constraints from the start, instead of bolting a "dark mode" or greyscale filter onto a
library that was never meant for it.

## Screenshots

| Todo app                                              | Smart-home dashboard                                                          |
| ----------------------------------------------------- | ----------------------------------------------------------------------------- |
| ![Todo app example](screenshots/todo-app.example.png) | ![Smart-home dashboard example](screenshots/smart-home-dashboard.example.png) |

| Shelf label                                                 | User data form                                               |
| ----------------------------------------------------------- | ------------------------------------------------------------ |
| ![Shelf label example](screenshots/shelf-label.example.png) | ![User data form example](screenshots/user-form.example.png) |

More composite examples (meeting room sign, hotel room sign, parcel tracking, multi-page document, …)
live in Storybook under **Applications**.

## How to start

### Local development and testing

Requires Node.js `>=24.17.0`.

```bash
git clone https://github.com/AlexisRoe/e-ink-ui-lib.git
cd e-ink-ui-lib
npm ci
npm run storybook
```

### Integrating into your own project

To use the library in another project once published:

```bash
npm install e-ink-ui-lib
```

```tsx
import { ThemeProvider, Button, Card, Value, Trend } from "e-ink-ui-lib";
import "e-ink-ui-lib/style.css";

function App() {
  return (
    <ThemeProvider>
      <Card>
        <Card.Header>
          <Card.Title>Living room</Card.Title>
        </Card.Header>
        <Card.Content>
          <Value unit="°C" size="xl">21</Value>
          <Trend direction="up" size="sm">+0.5° since morning</Trend>
          <Button fullWidth>Refresh</Button>
        </Card.Content>
      </Card>
    </ThemeProvider>
  );
}
```

For more realistic, full-screen compositions like this one, see `Applications/Smart Home Dashboard` and
the other stories under **Applications** in Storybook.

#### Combined provider and test helpers

`EinkProvider` nests `ThemeProvider`, `NotificationProvider` and `ModalProvider` for you:

```tsx
<EinkProvider notificationDuration={4000}>
  <App />
</EinkProvider>
```

For Vitest/Jest with jsdom, `e-ink-ui-lib/testing` provides `stubMatchMedia()` (jsdom has no
`matchMedia`) and `renderWithProviders(ui)`. It needs `@testing-library/react` (optional peer dependency).

```tsx
import { renderWithProviders, stubMatchMedia } from "e-ink-ui-lib/testing";

stubMatchMedia(); // e.g. in your test setup file
renderWithProviders(<MyScreen />);
```

#### Fonts and Content Security Policy

`style.css` references the bundled fonts (Inter, JetBrains Mono) as real files next to it in
`dist/` (`url(./Inter-….ttf)`) instead of inlining them as base64 `data:` URIs. Bundlers such as
Vite or webpack resolve and emit them automatically. If you copy `style.css` manually, copy the
`.ttf` files with it. A strict CSP only needs `font-src 'self'`; `data:` is not required.

#### Styles without fonts and reset

`style.css` also contains the fonts and a global reset for the whole page (no transitions, shadows,
scrollbars or focus outlines). An app with its own font or base styles can load only the tokens and the
components it uses, and set the tokens to its own theme:

```ts
import "e-ink-ui-lib/css/tokens.css";
import "e-ink-ui-lib/css/button.css";
import "e-ink-ui-lib/css/modal.css";
```

There is one file per component folder. Components that build on others need their styles too, e.g.
`modal.css` needs `button.css`.

#### Bundle size

The package has one file per module, so bundlers only include what you import. Every component with an
icon brings the icon registry along (about 4 kB gzipped); import single icons such as `IconRefresh` to
avoid it.

#### Installed web apps (PWA)

`scheduleUpdateChecks(registration, intervalMs)` looks for a new version on start, at an interval, when
the app becomes visible and when the connection returns.

#### Strict CSP and Trusted Types

The library itself uses no `eval`, `new Function`, `innerHTML` or `dangerouslySetInnerHTML`, so it works
under a strict Content Security Policy (with `font-src 'self'`, see above) and under
`require-trusted-types-for 'script'` without any Trusted Types policy of its own.

Trusted Types only becomes relevant for code your app adds. A typical case is registering a service
worker (PWA): with `require-trusted-types-for 'script'` the browser rejects
`navigator.serviceWorker.register("/sw.js")` unless a `default` policy approves the script URL. Keep that
policy in the app and as narrow as possible, for example:

```ts
trustedTypes?.createPolicy("default", {
  createScriptURL: (input) => {
    if (input === "/sw.js") return input;
    throw new TypeError(`Script URL not allowed: ${input}`);
  },
});
```

The library does not ship this policy because the allowed URLs are specific to each app.

## Technologies

- [React](https://react.dev/) 19 + TypeScript
- [Vite](https://vitejs.dev/) for the dev server and library build (`vite-plugin-dts` for type declarations)
- [Storybook](https://storybook.js.org/) 10 for component docs/examples, deployed via [Wrangler](https://developers.cloudflare.com/workers/wrangler/) (Cloudflare Workers)
- [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) for unit tests
- [Biome](https://biomejs.dev/) for linting and formatting
- [@tabler/icons-react](https://tabler.io/icons), [jsbarcode](https://github.com/lindell/JsBarcode), [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) for icons, barcodes and QR codes

## Architecture

- **`src/components/<name>/`** — one folder per component: `*.component.tsx` (implementation),
  `*.component.css` (styles), `*.test.tsx` (Vitest tests), `*.stories.tsx` (Storybook stories). Each
  component is self-contained and only exports what's needed through `src/index.ts`, which is the
  library's public API surface.
- **`src/applications/`** — composite example stories (AI chat, todo app, smart-home dashboard, shelf
  label, meeting room sign, hotel room sign, parcel tracking, multi-page document, user data form) built
  entirely from the exported components, showing how they combine in realistic screens.
- **`src/utils/`** — framework-agnostic helpers (e.g. the `cx` className-merge helper, form validators),
  not part of the public API unless re-exported.
- **`src/hooks/`** — one folder per hook (`use-foo/use-foo.hook.ts` + `use-foo.hook.test.ts`),
  dependency-free React hooks exported from `src/index.ts` alongside the components.
- **`src/tokens/`** — design tokens (`--eink-size-*`, `--eink-color-*`, `--eink-border-*`) documented as
  Storybook pages; every component styles itself from these tokens instead of hardcoded values.
- **Theme** — `src/components/theme/` exposes `ThemeProvider`/`useTheme` and `theme.css`, which forces
  the whole tree to greyscale (`filter: grayscale(100%)`) so components look correct in the browser even
  before an actual e-ink panel does its own conversion.

```
src/
├── components/
│   └── <name>/
│       ├── <name>.component.tsx
│       ├── <name>.component.css
│       ├── <name>.test.tsx
│       └── <name>.stories.tsx
├── applications/        # composite example stories
├── hooks/
│   └── use-<name>/
│       ├── use-<name>.hook.ts
│       └── use-<name>.hook.test.ts
├── utils/
│   ├── <name>.utils.ts
│   └── <name>.utils.test.ts
├── tokens/               # design token Storybook pages
├── About.mdx
└── index.ts              # public API surface
```

## Security by design

Security was not bolted on after the first release — this repository was built with security in mind from
the start. A UI library ends up inside other people's applications, so its supply chain has to be
trustworthy. Here is what was done to harden the repository, its dependencies and the deployment.

### Repository

- **Private vulnerability reporting** — [`SECURITY.md`](SECURITY.md) defines a disclosure process through
  GitHub security advisories (no public issues), with response targets and supported versions.
- **Static analysis** — [CodeQL](.github/workflows/codeql.yml) scans every PR and push to `main`, plus a
  weekly scheduled scan.
- **Secret scanning** — [gitleaks](https://github.com/gitleaks/gitleaks) checks the full git history on every PR.
- **Least-privilege CI** — workflows default to `contents: read` (the release workflow to `permissions: {}`);
  elevated scopes are granted per job only where needed. Checkouts use `persist-credentials: false`, so no
  token stays behind in the workspace.
- **Pinned actions** — every GitHub Action is pinned to a full commit SHA (not a movable tag), so a
  compromised or re-tagged action cannot change what runs in CI.
- **Quality gates** — every PR must pass lint, typecheck, tests with coverage and the build.

### Dependencies

- **Minimal footprint** — only three runtime dependencies (`@tabler/icons-react`, `jsbarcode`,
  `qrcode-generator`); the 26 hooks are adapted in-house instead of pulling in another package.
- **Exact versions** — `.npmrc` sets `save-exact=true` and `package-lock=true`, and CI installs with
  `npm ci`, so builds are reproducible and no version drifts silently.
- **Audit and signature checks** — `npm run security` fails on high-severity advisories in production
  dependencies and verifies registry signatures and provenance attestations (`npm audit signatures`). It
  runs on every PR and again before every release.
- **Dependency review** — pull requests that introduce vulnerable dependencies (high severity or above)
  are blocked by GitHub's dependency review.
- **Controlled updates** — [Dependabot](.github/dependabot.yml) updates npm packages and GitHub Actions
  weekly, grouped into minor/patch PRs. A 7-day cooldown keeps freshly published versions out until the
  community has had time to spot a compromised release.
- **Engine enforcement** — `engine-strict=true` and a pinned `.nvmrc` keep local and CI toolchains aligned.

### Deployment

- **No stored npm token** — releases are published with
  [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) (OIDC). There is no long-lived
  secret to leak.
- **Provenance** — packages are published with `--provenance`, so every version on npm links back to the
  exact commit and workflow run that built it.
- **Staged publishing with 2FA** — CI only uploads to npm's staging area; a maintainer must approve each
  release with 2FA before it goes live.
- **Human approval gate** — the release job runs in the `npm-publish` GitHub environment and needs manual
  approval.
- **Release integrity checks** — the workflow refuses to publish unless the tag matches the
  `package.json` version and the tagged commit is on `main`, and it re-runs lint, typecheck, tests and the
  security audit first.
- **Minimal published artifact** — only `dist/` is published (`files` in `package.json`, plus
  `.npmignore`); sources, configs, CI files and env files never ship.

See [Releasing](#releasing) for the full release process.

## Contributing

1. **Open an issue first** — describe in your own words what you want to change and why. Once you've
   been added as a contributor, you'll be able to open a pull request for it.
2. Fork/branch, make your change, and run the checks locally:

   ```bash
   npm run typecheck && npm test && npm run lint
   ```

3. Open a pull request against `main`. Every PR runs lint, test and build checks in CI (see the badge
   above) — keep them green before asking for review.

A few conventions to follow along the way:

- One folder per component under `src/components/<name>/`, following the naming convention above.
- Use BEM-style CSS classes prefixed `eink-` (`.eink-button`, `.eink-button__icon`, `.eink-button--filled`)
  and always style from the design tokens in `theme.css` — never hardcode sizes, colors, or borders.
- Every exported component/prop needs a short JSDoc description; non-trivial components should include an
  `@example`. Every component needs a `.stories.tsx` under `Components/<Group>/<Name>` with `tags: ["autodocs"]`.
- Use the shared `cx` helper (`src/utils/cx.utils.ts`) for conditional class merging instead of
  reimplementing it.
- See [`CLAUDE.md`](CLAUDE.md) for the full set of project conventions — it's the same file Claude Code
  reads before touching this repo, so it's kept up to date.

## Releasing

Releases are published to npm by the [`release.yml`](.github/workflows/release.yml) workflow using
[npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) (OIDC, no stored npm token) and
[staged publishing](https://docs.npmjs.com/staged-publishing): CI uploads the package to npm's staging
area with provenance, and a maintainer approves it with 2FA before it goes live.

1. **Bump the version** on a branch off `main`: `npm version <patch|minor|major> --no-git-tag-version`.
   Open a PR and merge it once CI is green.
2. **Tag `main`** — the tag must be `v` + the `package.json` version, or the workflow fails:

   ```bash
   git checkout main && git pull
   git tag vX.Y.Z
   git push origin vX.Y.Z
   ```

3. **Approve the GitHub deployment**: in the Actions tab, open the *Release* run and approve the
   `npm-publish` environment. The workflow then verifies the tag, runs lint, typecheck, tests and the
   security audit, and runs `npm stage publish --provenance`.
4. **Approve the stage on npm with 2FA** — on npmjs.com (package page), or via the CLI:

   ```bash
   npm stage list e-ink-ui-lib
   npm stage download <stage-id>   # optional: inspect the tarball
   npm stage approve <stage-id>    # or: npm stage reject <stage-id>
   ```

5. **Publish the draft GitHub release** (created by the workflow) once the package is live.
6. **Verify**: the npm page shows the provenance badge, and
   `npm install e-ink-ui-lib@X.Y.Z && npm audit signatures` succeeds in a scratch project.

Troubleshooting:

- `ENEEDAUTH`: check the trusted-publisher entry on npm (workflow file `release.yml`, environment
  `npm-publish`, case-sensitive) and that it hasn't expired (it must complete a first run within 2 days).
- Tag mismatch / "not on main": delete the tag (`git push origin :refs/tags/vX.Y.Z`), fix, and retag.
- Staging needs npm >= 11.15.0; the workflow fails early if the runner's npm is older.

## Acknowledgements

- [Marco Matte's epaper-components](https://epaper-components.dev/) — the library that got me hooked on
  building for e-ink in the first place, and a direct influence on this one. If you're targeting
  integrated e-ink displays (ESP32 and similar), go there instead.
- [Mantine](https://mantine.dev/getting-started/) and [shadcn/ui](https://ui.shadcn.com/) — for API and
  component-design inspiration, scaled down for low-powered e-ink hardware.
- [uidotdev/usehooks](https://github.com/uidotdev/usehooks) (ui.dev) — the 26 hooks under `src/hooks/`
  are adapted from this MIT-licensed collection, which saved a lot of time reinventing well-tested React
  hooks from scratch. Go give it a star.

## License

[MIT](LICENSE) © Alexis Roehrling
