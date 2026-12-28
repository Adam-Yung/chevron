# src/editions/halo/perches.js

The launcher keeps the lily pad. The frog sits on the pad in orb mode and on the rim in every other mode. A `sites-page` event from the sites slider alternates the perch between two positions.

`followPanels` watches direct children of the app for the shared dialog backdrop, including the weather portal. While a dialog is present, the frog’s host sits above it and tracks the rim on entry, resize and tab changes. The last selected tab accounts for nested macro editor tabs. Closing the dialog returns the host to the current launcher mode. Disposing the guide releases the observers and listeners. The frog never takes focus.

`activeDialog` also tells the water renderer which rim receives a landing. See `scripts/e2e/specs/halo.mjs` for page turns, gaze, splash, small screens and reduced motion.

Reviewed: c9cf4ac6
