# src/state/ui.js

The shared UI reducer and action creators described in `docs/decisions/architecture.md`. Each action preserves these rules.

- A query with visible text activates search. Idle accepts a blank query. The sites menu opens from idle and clears its filter, hints and cursor on exit.
- Filtering resets the cursor. Keyboard moves wrap within the filtered list. `menuPageChanged` records the first index of a new page only while sites are open.
- `haloPanel` is `bar` or `scenes` while browsing the empty Halo controls, otherwise `null`. Escape collapses the shape and clears stray whitespace. Entering a query, a site grid or an overlay also resets this field.
- Clock-only mode requires idle with no overlay. Typing a query, opening sites or showing an overlay exits it.
- Blank queries have no selection or AI prompt. Asking AI clears the selected suggestion and stores the trimmed query. Opening Settings or the edition picker clears the AI prompt while preserving the query.
- Escape dismisses the overlay first, then the AI prompt, the menu filter, the menu, the query or clock-only mode as applicable. Overlays include Settings, keyboard shortcuts, editions and engines.
- Typing, Escape, a menu toggle or opening an overlay cancels pending launch feedback. A full reset preserves the notice and increments `epoch`.

Reviewed: 15b9b3f9
