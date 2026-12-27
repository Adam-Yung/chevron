# src/features/settings-panel/Settings.jsx

App lazy-loads `<Settings onClose edition />` to keep controls and pickers out of the initial bundle. The shared Dialog owns focus and dismissal. SettingsProvider persists edits as they happen.

Tabs come from the schema plus a Macros tab. The active tab falls back to the first available item when visibility changes. Only Sleeve Patch exposes the chevron controls and legacy themes. Changing editions keeps these settings in storage. Show advanced reveals additional fields appropriate to the current layout.

Reviewed: e155a5c0
