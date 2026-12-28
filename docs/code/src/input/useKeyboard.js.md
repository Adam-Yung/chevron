# src/input/useKeyboard.js

Installs the app’s capture-phase keydown and keyup handlers plus a blur handler once per store. The session reads current options through a ref and passes the latest UI state, focus context, hotkeys and Space timing to `routeKey`.

The search field and `data-menu-filter` input have distinct focus flags. The field in the Halo layout also sets `inHaloQuery` so the router can expand the orb on Enter. The filter keeps native editing while routing navigation to the menu. Other editors and `data-keep-focus` panels own their keys.

A Shift press released alone within 400 ms counts as a tap. Composition keydowns skip routing. Holding Ctrl sets `forceEngine`, which clears on release or window blur so a tab switch cannot leave it active.

Reviewed: 81d2d431
