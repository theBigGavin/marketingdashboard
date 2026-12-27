<!--
Branch name: feat/... fix/... docs/...
Commits: conventional commits (feat: / fix: / docs: / refactor: / test: / chore:)
Please don't edit CHANGELOG.md — the maintainer writes it at release time.
-->

## Summary

<!-- 1–3 sentences: what this PR changes. -->

## Why

<!-- The problem being solved, or the motivation for the change. Link issues with "Closes #123". -->

Closes #

## Evidence

<!-- Required. Paste the tail of both commands — a passing frontend suite and a passing server suite.
     `npm run test` runs `vitest run && node --test server/*.test.cjs`; both must pass. -->

```
$ npm run lint

$ npm run test
```

## UI changes

<!-- Delete this section if the PR touches no UI. Otherwise attach a screenshot of the affected panel(s),
     and note whether you checked the other modes (?tv=1 TV mode, PWA, macOS/Android TV shells). -->

## Checklist

- [ ] `npm run lint` and `npm run test` are both fully green (output above)
- [ ] No new runtime dependencies, or a good reason for one in **Why** (the server and the MCP layer are
      deliberately zero-dependency, and charts are hand-written SVG rather than a charting library)
- [ ] No changes to `server/.env` and no credentials committed (`.env` is gitignored; mrd's own keys only)
- [ ] No product-boundary violations — see the red lines in [CLAUDE.md](../CLAUDE.md) (`scripts/check_product_boundary.sh` must not FAIL)
- [ ] New panels reuse the shared modules (`lib/format.ts`, `lib/code.ts`, `lib/storage.ts`,
      `hooks/useElementSize.ts`, `dash/SharedUI.tsx`) instead of copying from an existing panel
- [ ] New quote reads go through `useQuote` / `useQuotes` (the shared `MarketHub` poll loop), not a per-panel fetch
- [ ] UI copy matches the language already used in the file being edited (no i18n yet — mixed CN/EN is expected)
- [ ] Upstream failure is handled the existing way: cache serves stale data instead of an error state in the UI
