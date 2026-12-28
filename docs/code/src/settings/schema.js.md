# src/settings/schema.js

The settings panel reads a tree of typed entries from `template`. `defaults` seeds the provider and `hidden` lists advanced paths. Add settings here with a description and a default for existing installations.

- `appearance.edition` is the Start page selector. Its options come from `EDITIONS` in `src/editions/edition.js`, with a build-specific default. The panel limits legacy theme and stripe controls to Sleeve Patch.
- Search engines come from `window.CONFIG` at import, so both builds must run `config.js` before the app.
- `general.redirectTarget` switches between `_self` and `_blank`. The latter opens results in a new tab. `general.locale` supplies autocomplete with a language and optional country.
- Advanced paths include weather coordinates and derived theme colours. Dependants follow their source colours unless the theme defines its own value, as the default theme does for `chevron`.

The default tab title is Bubble. The default start page follows `DEFAULT_EDITION` from the editions module. This keeps the diff-based settings store consistent when a portable Bubble user chooses Horizon.

Reviewed: 34200c01
