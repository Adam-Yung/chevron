# tools/vite/serviceWorker.js

`workboxOptions(base)` configures the hosted service worker through `vite-plugin-pwa`. Its precache covers HTML, scripts, styles, fonts, JSON, icons and images, including the WebP landscapes. A completed cache supports offline visits to other layouts and lazy panels.

The public scripts keep stable names with a `v` version query for HTTP cache invalidation. Workbox ignores `v`, `utm_*` and `fbclid` when matching precache entries. Revision hashes still update the files on deployment. `navigateFallback` prefixes `index.html` with the deploy base so a GitHub Pages subdirectory resolves correctly.

See `tools/vite/serviceWorker.test.js`.

Reviewed: ba4e375e
