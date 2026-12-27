# src/editions/halo/Halo.jsx

Halo uses a persistent rounded surface. Its mode follows the query, AI prompt, engine chooser, sites menu and `haloPanel` in the central UI store. The search textarea stays mounted, so typing directly from rest does not need a second keystroke. Touch users open the keyboard with a tap.

A ResizeObserver measures the contents at the intended width. CSS changes the outer boundary and keeps text at normal scale. Focus and interaction do not wait for motion. The gallery, grid, search results and AI response share that boundary. Settings and the keyboard guide reuse the app dialogs.

See `src/editions/halo/Halo.test.jsx` and `scripts/e2e/specs/halo.mjs` for transitions, cancellation, keyboard and touch coverage.

Reviewed: f55a5cf5
