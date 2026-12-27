# src/editions/SiteBrowser.jsx

Hosts the shared grid in a responsive panel. On first open it imports MacrosMenu and moves focus to the panel. It stays mounted but inert while closed, so a subsequent open keeps the grid ready. Desktop focus returns to the search field after closing. Touch screens avoid automatic text focus.

The dedicated filter dispatches changes to `macroFilter` for touch and IME input. Clearing keeps focus on the filter. The rest of the keyboard behaviour lives in `src/input/keyRouter.js`. The same pinned site list drives the count, empty state and grid.

Reviewed: 52552244
