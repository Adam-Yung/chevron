# vite.config.js

Configures Vite, the React plugin and Vitest. Vite 8 takes the output settings through `build.rolldownOptions`.

## Static profile

The default build uses `vite-plugin-singlefile` to produce a standalone `dist/index.html`. A classic IIFE and an inline chevron worker let it run from `file://`. The build-only HTML transform reads the public configuration, icon library, favicon and font files and embeds them in the page. Configuration and icons execute before the app. Rebuild the static HTML after editing those public files.

## Hosted profile

Select with `--mode hosted` or `VITE_BUILD_TARGET=hosted`. Hashed ES modules keep lazy boundaries, with separate React and Splide vendor chunks. The chevron worker stays external. Font declarations go inline while font files remain separately cacheable. App CSS moves below the boot shell. `VITE_BASE` sets the deployment path.

The hosted page loads `config.js` and `icons.js` with a package-version query. Workbox precaches application assets and handles updates. See `tools/vite/htmlTransforms.js` and `tools/vite/serviceWorker.js` for the profile-specific details.

Reviewed: e7fab51c
