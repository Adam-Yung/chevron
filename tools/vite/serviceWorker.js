// Workbox options for the hosted build's service worker. Kept apart from vite.config.js so they are unit-tested.
// docs/code/tools/vite/serviceWorker.js.md explains the choices.

// Workbox's defaults plus `v`: index.html asks for config.js?v=<version> and icons.js?v=<version>, but the precache stores them
// without the query, so without this rule they were never served offline.
const IGNORED_PARAMS = [/^utm_/, /^fbclid$/, /^v$/]

// `base` is the deploy base path: '/chevron/' on GitHub Pages, '' for relative builds.
export function workboxOptions(base) {
  return {
    globPatterns: ['**/*.{html,js,css,svg,png,webp,ico,woff,woff2,json}'],
    // Inline registration does not inherit the PWA plugin's autoUpdate defaults.
    // Activate after precaching so the next navigation sees the release even
    // if an older start tab is still open. Never reload an open query.
    skipWaiting: true,
    clientsClaim: true,
    cleanupOutdatedCaches: true,
    ignoreURLParametersMatching: IGNORED_PARAMS,
    navigateFallback: `${base}index.html`,
    // Pages adds the standalone copy for old bookmarks after the main build.
    navigateFallbackDenylist: [/^\/chevron\/halo(?:[/?]|$)/]
  }
}
