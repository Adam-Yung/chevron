# Sites menu and dock

> Verified: 2026-11-28 00:12 · Sources: `src/features/macros/MacrosMenu.jsx`, `src/features/macros/MacrosLayer.jsx`, `src/features/macros/Card.jsx`, `src/features/macros/Dock.jsx`, `src/features/macros/filterMacros.js`, `src/input/keyRouter.js`, `src/input/usePointerInput.js`, `src/input/useTouchGestures.js`
> Serves: `search-and-go`
> Owns: `src/features/macros/Card.*`, `src/features/macros/Dock.*`, `src/features/macros/MacroIcon.jsx`, `src/features/macros/Macros*`, `src/features/macros/filterMacros.js`, `src/features/macros/useGridShape*`

Pinned macros appear on the home screen and in the full sites menu. Horizon uses a dock, Folio a directory and Signal a row of keys. The available space determines how many pins fit. Sleeve Patch shows up to ten sewn badges. Settings → Appearance → Dock hides the home pins while keeping the menu available.

A click opens a site. Cmd/Ctrl+click or middle click opens it in a new tab. Tap Shift, right-click, scroll up or swipe up to browse all pins. The new pages also have an All sites button and a touch-friendly filter. Sleeve Patch has a corner button and shows the clock above the menu.

In the menu:
- type to filter by name, trigger or category; the match is highlighted;
- arrows or Tab move the highlight, Enter opens it (the first match when nothing is highlighted), Alt/Cmd+Enter in a new tab;
- Shift plus a card's letter opens it directly; the letters are shown when the menu was opened from the keyboard;
- scroll sideways, swipe or use the page controls to change page. Enter follows the visible page.
- Escape clears the filter, a second Escape (or Shift, scrolling down, swiping down) closes the menu, as do the corner button and a click on empty space.

Grid size, gap, arrows, dots and drag are under Settings, Menu. Which sites are pinned, their icons, colours and keys are edited in
the macros editor (`docs/features/macros-editor.md`).
