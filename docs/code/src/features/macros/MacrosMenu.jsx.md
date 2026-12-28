# src/features/macros/MacrosMenu.jsx

Renders filtered pinned sites in a responsive Splide grid shared by the editions and Sleeve Patch. Rebuilding on a filter or grid-shape change restarts paging. Rows use indices because two sites can have the same name.

- The keyboard cursor determines which page Splide should show. A page change from a pointer or swipe selects the first visible site via `ui.menuPageChanged`, so Enter opens a site on that page. The move handler reads the current cursor from `useUiStore` to preserve a keyboard selection already on the destination page.
- The catalog reports its zero-based page in a bubbling `sites-page` event on mount and on each move. Bubble uses this for the frog’s perch. The catalog resets to page one when it becomes inactive. If arrows are off, pagination still provides a way to reach later pages. Manual page changes return focus to the catalog. With arrows and no dots, the page number appears between the arrows.
- The key router owns keyboard input. Horizontal trackpad movement passes through `src/input/wheelAccumulator.js`. Touch uses the app’s swipe handler. Splide accepts another move while its transition is running.

Reviewed: 7f6f68d9
