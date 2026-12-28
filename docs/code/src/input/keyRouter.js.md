# src/input/keyRouter.js

Pure keyboard routing. `routeKey(state, k, ctx)` returns `null` to leave a key alone or an object with `intent`, `prevent` and any intent arguments. The executable map lives in `keyRouter.test.js`.

- `state` comes from `src/state/ui.js`. The input `k` carries `type` (keydown or shiftTap) and, for a keydown, `key`, `code`, `shift`, `ctrl`, `meta`, `alt` and `repeat`.
- `ctx` carries the focus flags `inPanel`, `inQuery`, `inHaloQuery`, `inFilter` and `onControl`, plus `hasSuggestions`, milliseconds `sinceSpace` and a `hotkeys` set of site key codes.

Enter in an empty, collapsed Halo field opens the controls. Enter in a populated field submits the query on every layout.

A quick Shift tap toggles sites from idle or the menu, unless a panel or overlay owns input. Panels keep their keys. Held Enter and Escape never repeat. In clock-only mode, the first printable character other than Space starts the query, and `?` opens shortcuts. Buttons and links retain Enter and Space. With an overlay open, Escape can still dismiss it if focus moves outside.

The sites menu interprets plain filter characters, Shift + a bound letter, arrows, Tab, Backspace, Enter, Escape and `?`. Inside the dedicated filter input, only Escape, Enter, vertical arrows and Tab stay with the menu. The browser handles text editing and horizontal caret movement.

Search accepts Enter, Alt/Cmd + Enter for a new tab, arrows and Shift + Tab for suggestions, Tab to complete or advance, Shift + Delete to remove history and two Spaces within 300 ms to ask AI. The suggestion keys stand down while an AI prompt is active. With an empty query, `?` opens shortcuts. Printable input elsewhere moves focus to search and lets the character through.

Reviewed: 128f9006
