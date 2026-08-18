# Fake News Detector — Frontend

React single-page app for submitting news articles and viewing their
credibility score.

For the full project overview see the [root README](../README.md).

## Requirements

- Node.js 22+

## Setup

```bash
npm install
cp .env.example .env             # then edit it
npm run dev
```

Open http://localhost:5173. The backend must be running for scoring to work.

## Configuration

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | API base URL including the `/fakenews` mount point, e.g. `http://localhost:8000/fakenews` |
| `VITE_RECAPTCHA_SITE_KEY` | Public reCAPTCHA v2 site key |

> Vite inlines every `VITE_`-prefixed variable into the browser bundle, where
> anyone can read it. Only publishable values belong here — the matching
> reCAPTCHA *secret* goes in the backend's environment, never this one.
>
> Because inlining happens at build time, changing these values requires a
> rebuild; setting them on a running container has no effect.

## Structure

```
src/
├── components/
│   ├── contact/      Connect Us modal, its fields and product picker
│   ├── detector/     Input panel, probability gauge, sample article picker
│   ├── layout/       Header, Footer
│   └── ui/           Reusable primitives (Pagination, ErrorBoundary)
├── constants/        Shared values: fake threshold, page size, timeouts
├── data/             Demo articles and the product list
├── hooks/            Stateful logic, separated from markup
│   ├── useNewsPrediction.js   Article text, score, request lifecycle
│   ├── useContactForm.js      Form fields, captcha, submission
│   ├── usePagination.js       Generic client-side paging
│   └── useBodyScrollLock.js   Freeze scrolling behind a modal
├── pages/            Route-level composition
└── services/         API client
    ├── apiConfig.js   Base URL resolution and path joining
    ├── commonAPI.js   fetch wrapper: timeouts, error extraction
    └── allAPI.js      Endpoint wrappers
```

The organising rule is that components render and hooks decide. A component
that needs state reaches for a hook rather than growing one inline, which is
what keeps the page files short.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Produce a production bundle in `dist/` |
| `npm run preview` | Serve the built bundle locally |
| `npm run lint` | Run ESLint |

## Code standards

Enforced by `eslint.config.js`:

- Strict equality (`===`) — loose equality caused a real pagination bug.
- No `console.log` in committed code; `console.warn`/`console.error` are
  allowed for genuine diagnostics.
- `const` over `let`, never `var`.
- No unused variables.

## Docker

```bash
docker build \
  --build-arg VITE_API_URL=http://localhost:8000/fakenews \
  --build-arg VITE_RECAPTCHA_SITE_KEY=your_site_key \
  -t fakenews-frontend .

docker run -p 5173:80 fakenews-frontend
```

The image is a multi-stage build: Vite compiles the bundle, then nginx serves
the static output. The Vite dev server is not used in the image — it is not
intended for production traffic.
