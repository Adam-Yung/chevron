# src/settings/SettingsProvider.jsx

Provides `SettingsContext`, `SetSettingsContext`, `ThemeContext` and `ColorSchemeContext`. `loadSettings` resolves and migrates storage before the first render. See `docs/code/src/settings/resolveSettings.js.md`.

The previous default tab title becomes Bubble. Other saved titles are preserved. After resolution, `requestedEdition` selects a valid `?edition=` override, then a valid saved choice, then the build default. The initial persistence pass saves the selected layout and any migration or repairs. This means a link to a particular edition can also change the next unqualified visit.

Only differences from the defaults are written through `pickChanged`, so untouched settings can inherit new defaults. Writes debounce for 300 ms. Page hide and unmount flush a pending edit. The setter is React’s own state setter. Pure updates should preserve unchanged branches for consumers that memoise them.

Reviewed: 445b7f6b
