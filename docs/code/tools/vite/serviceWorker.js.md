# tools/vite/serviceWorker.js

`workboxOptions(base)` configures the hosted service worker through `vite-plugin-pwa`. Its precache covers HTML, scripts, styles, fonts, JSON, icons and images, including the WebP landscapes. A completed cache supports offline visits to other layouts and lazy panels.

The public scripts keep stable names with a `v` version query for HTTP cache invalidation. Workbox ignores `v`, `utm_*` and `fbclid` when matching precache entries. Revision hashes still update the files on deployment. `navigateFallback` prefixes `index.html` with the deploy base so a GitHub Pages subdirectory resolves correctly.

With inline registration the plugin does not set its automatic update options. Explicit `skipWaiting` and `clientsClaim` let the new worker take over after precaching. The next navigation uses the new build even if an older start tab stays open. The worker never reloads a tab while someone is typing.

The Pages workflow also serves a standalone HTML file at `/chevron/halo/` for existing bookmarks. The navigation fallback excludes that directory so repeat visits can still reach it. The main app caches its own assets independently.

See `tools/vite/serviceWorker.test.js`.

Reviewed: 47240e7c
