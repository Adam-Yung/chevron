# Status

Present reality only, short: what works, what is in progress, open blockers. History is git and `docs/decisions/`; next work is
`docs/todo.md`. Replace a paragraph when it stops being true; do not append.

**Works (on `master`, deployed to GitHub Pages):** the re-architecture in `docs/decisions/architecture.md`
is in: one UI store, one key router, navigation that always releases, CSS-driven interruptible visuals. Enter navigates in under
10 ms (was 818 ms). Static build runs from `file://` and over http; hosted build is code-split with a service worker and boots
offline with its bundled config and icons. A first visit paints the chosen layout’s loading screen before the bundle arrives and preserves keys typed before the app is ready. Instant answers cover math, percentages, units, bases, currency and time zones. Pinned sites have an
idle-screen dock. Every source file has a doc mirror; the gate runs unit tests, lint with structure limits, both builds, the
Chromium e2e suite (static build, plus first-visit, offline and update specs on the hosted build), the doc checks and the de-slop
ratchets (`.deslop.json`). Toolchain is
Vite 8, Vitest 5 (Node 22.12+); `npm audit` reports 0 vulnerabilities.

**Blockers waiting on the owner:** approve `docs/brief.md` (drafted overnight).

**Start pages** share search, settings and pinned sites. Bubble opens by default. Its fish explore the pond and the bees rest on the lotus and daisies. The layout picker also offers Horizon, Folio and Signal. Sleeve Patch remains available in Appearance. The static build embeds configuration, icons, fonts and artwork. GitHub Pages serves the hosted app at `/chevron/` and the matching standalone build at `/chevron/halo/` for existing bookmarks. See `scripts/e2e/specs/editions.mjs` and `scripts/e2e/specs/halo.mjs` for browser coverage.
