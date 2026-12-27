# src/features/search/QueryField.jsx

The layouts share `SearchInput`, `SearchList` and `AiPanel`. Their query, selection and AI prompt come from the UI store. The default export composes these with adaptive font sizing for Sleeve Patch.

- `SearchInput` takes over text from the boot shell in a layout effect. Desktop focus follows unless a panel marked `data-keep-focus` already owns it. Coarse pointers skip automatic focus.
- Compact search bars disable wrapping, replace pasted line breaks with spaces and show a caret for non-empty text.
- The combobox and list agree on when suggestions are available. Whitespace, an empty list or an active AI prompt hides the options and clears the active-descendant reference.
- `AiPanel` loads the completion component only with a prompt, accepts a layout-specific class and dispatches `ui.aiClosed()` on dismissal.

Reviewed: 4b656ec3
