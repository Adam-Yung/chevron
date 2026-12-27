# scripts/e2e/run.mjs

Runs `scripts/e2e/specs/*.mjs` in Playwright Chromium. Each exported case gets a fresh browser context. A page error fails the case even if its assertions passed. Failures save a screenshot in the static build directory when possible.

- `node scripts/e2e/run.mjs` runs the full suite. A positional substring selects cases by file or test name, as in `node scripts/e2e/run.mjs editions`.
- Set `E2E_CHROMIUM` to an installed browser executable to override Playwright’s default. `PLAYWRIGHT_CORE` points to the library. `E2E_HEADED=1` shows the browser.
- `E2E_DIST` and `E2E_HOSTED_DIST` override the usual `dist/` and `dist-hosted/` builds. Hosted specs start a separate server to exercise the production shell and service worker.

The `halo` cases cover direct typing, repeated reversals on a single surface, the engine picker, AI, saved landscapes, touch and layout selection. CI runs this group and `editions` on the default build. It then builds with `--mode halo`, checks `Halo.html` from disk and saves the portable HTML as the `chevron-halo` artifact for 14 days.

The editions cases check search, filtering, switching, persistence, reduced motion, small screens and standalone HTML without storage or secondary requests. Tests specific to the original chevron, theme picker, gesture hints and launch banner request `?edition=classic`. Weather tests account for both the start-page chip and the Sleeve Patch menu.

Reviewed: 52131fca
