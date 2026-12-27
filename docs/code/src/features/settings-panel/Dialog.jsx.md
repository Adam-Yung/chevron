# src/features/settings-panel/Dialog.jsx

Settings, keyboard shortcuts and weather share a labelled modal and entrance animation. The backdrop captures pointer-down outside the panel and marks the whole surface with `data-keep-focus`. Escape and Tab stay local to the dialog. Closing unmounts immediately and restores the previous focus target. The shortcuts panel can also request search focus on desktop.

`dialogRoot()` lets weather and the macro pickers inherit the active edition’s palette while escaping clipped containers. It falls back to `#root` for Sleeve Patch. `wrapTab` checks the current tab stops on demand, including disabled and dynamically hidden fields. `navigateTabs` handles arrow keys, Home and End for a single focused tab list.

Reviewed: d7a45495
