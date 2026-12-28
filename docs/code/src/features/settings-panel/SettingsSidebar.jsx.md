# src/features/settings-panel/SettingsSidebar.jsx

The settings categories use one tab stop with arrow-key navigation via `navigateTabs`. The same controls form a grid on narrow screens. `tabLabel` keeps labels in sync with the settings pane while preserving the storage keys.

Show advanced toggles hidden schema fields. Reset settings and Clear history ask for confirmation, remove the corresponding storage key and reload to refresh the stores read at import. A pending edit can still be flushed on pagehide within the 300 ms debounce window.

Reviewed: c6be79a6
