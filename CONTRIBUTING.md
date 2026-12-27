# Contributing to mrd (Market Research Cockpit)

Thanks for being here. mrd is a one-screen real-time market dashboard — React 19 frontend on top of a
zero-dependency Node data-aggregation layer. It runs with no API keys and no database, which is the main
thing we try to keep true in every change.

## Dev setup in 30 seconds

```bash
git clone https://github.com/theBigGavin/marketingdashboard
cd marketingdashboard
npm install
npm run dev
```

Then open <http://localhost:3000>.

`npm run dev` starts two processes for you: the Vite dev server on **3000** and the data proxy on **3001**.
Vite proxies `/api` to the proxy automatically — you don't configure anything.

Requirements:

- **Node.js >= 22.13** (`package.json` `engines.node`)
- `curl` on the system path (a few proxy endpoints fall back to it for TLS-fingerprint-sensitive upstreams)
- No API keys. No database. Some panels (AI cockpit usage, LLM price tables) show less data without the
  optional keys in `server/.env`, but everything still boots and the rest of the app works.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server (:3000) + data proxy (:3001), auto-proxied |
| `npm run build` | TypeScript check (`tsc -b`) + Vite production build → `dist/` |
| `npm run lint` | ESLint over all TS/TSX files |
| `npm run test` | `vitest run && node --test server/*.test.cjs` — two suites |
| `npm run preview` | Preview the production build from `dist/` |
| `npm start` | Production entry: one Node process serving API + static files on :3000 |

Tests are split, and both parts have to pass:

- **Frontend** — `vitest run`, tests live next to the code (`src/lib/*.test.ts`, `src/components/dash/**/*.test.ts`)
- **Server** — `node --test server/*.test.cjs`, using the built-in Node test runner (no test framework dependency)

## Where to read about the architecture

[`CLAUDE.md`](CLAUDE.md) is the working reference for how this codebase is put together. It's written for AI
agents but equally useful for humans. The short version, and the parts most likely to affect your PR:

- **`server/index.cjs`** is a single zero-dependency Node `http` server. It aggregates public market-data
  endpoints (Tencent, Sina, Eastmoney, Wallstreetcn, CNBC, Binance, Sunsirs…) behind `/api/*`, with per-endpoint
  TTL caches (5s for quotes up to 24h for sector membership), LRU eviction, in-flight deduplication and failure
  backoff. No framework, no ORM, no database.
- **All prices on the client come from one place**: `src/lib/market.ts` (the `MarketHub`). Components subscribe
  with `useQuote(code)` / `useQuotes(codes)`; the hub reference-counts subscribers and runs one 5s poll loop, so
  the same ticker renders the same frame everywhere and no panel fetches on its own.
- **Path alias `@/` → `src/`.** Use it instead of long relative imports.
- **Adding a panel: reuse the shared modules, don't copy from an existing panel.**
  `src/lib/format.ts` (formatting + red/green coloring), `src/lib/code.ts` (stock code normalization),
  `src/lib/storage.ts` (localStorage), `src/hooks/useElementSize.ts` (SVG auto-sizing),
  `src/hooks/useStockSearch.ts` (stock picker), `src/components/dash/SharedUI.tsx` (`TabBar`, `AsyncContent`).
  Charts are hand-written SVG — there is no charting library, and we'd like to keep it that way.
- **Product boundary red lines.** This repo holds mrd only: market-data service + frontend + `/api/leads` +
  `server/hosting/`. Code, data, credentials and tests for the OPC transparency office, the company site,
  marketing or customer support belong in their own repos. Don't add another product's routes or reverse
  proxies here, and never commit a secret — `server/.env` is gitignored and holds only mrd's own keys.
  `scripts/check_product_boundary.sh` scans for slips; a FAIL blocks the merge.

## How to contribute

1. **Fork** this repository and clone your fork.
2. **Branch** off `main`, prefixed by change type: `feat/...`, `fix/...`, `docs/...`.
3. **Make the change.** Keep it focused — one PR, one idea.
4. **Check it**: `npm run lint && npm run test` must both be fully green. A red suite is a blocked PR,
   regardless of how good the change looks.
5. **Open a PR** against `main` using the template. Fill in the Evidence section with real command output.

Commits use [conventional commits](https://www.conventionalcommits.org/) — `feat:`, `fix:`, `docs:`,
`refactor:`, `test:`, `chore:`. A short imperative subject is enough; explain the why in the body when the
change isn't self-evident.

`CHANGELOG.md` is written by the maintainer at release time (`npm version <bump>` → tag → `gh release create`).
**Please don't edit it in a feature PR** — it causes needless conflicts.

A note on data-source behavior: upstream endpoints are public and unowned. They change format, rate-limit and
go down. A good change assumes the upstream may fail — the cache serves stale data rather than surfacing an
error to the UI, and new endpoints should keep that property.

## UI copy

Copy is currently mixed Chinese and English, and there is **no i18n framework** (one is being built). When you
touch copy, keep the language consistent with the rest of the file you're editing — don't switch a panel's
labels to English just because you read the file in English. Sweeping the copy into one language is a project
of its own, not a drive-by PR.

## Good first issues

Start here: <https://github.com/theBigGavin/marketingdashboard/labels/good%20first%20issue>

If something looks interesting but is stale, comment on it before starting — this is a one-person shop and
issues do go untriaged.

## License

By opening a PR you confirm the change is yours to contribute and you agree to it being released under this
repository's [MIT license](LICENSE).
