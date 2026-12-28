# src/editions/halo/water.js

One animation loop draws the pond, floating details and waves beneath the launcher. The waterline reads the rendered shell on each frame. During interactions it runs at the display rate. While the pond is at rest it draws at most about 33 frames per second. The canvas is capped at 2.5 million pixels. Hidden tabs pause drawing. Reduced motion or zero animation speed keeps a stationary waterline and skips the spring.

The bubble captures its pointer and treats six pixels of travel as a drag. Escape, cancellation and focus loss release it. Changing modes centres it immediately so typing takes over without waiting. The return spring uses a closed-form solution to stay consistent across frame rates.

A tap on water makes a ripple at the pointer. A control or keystroke lights the nearest edge. A mode change sends out a wave that follows the whole shell unless an outside tap already disturbed the pond. Each impact dispatches `pond-impact` on the pond root with normalised coordinates, power and kind for the surrounding artwork.

When the frog lands, `pond-land` gives the viewport coordinates of the feet and the rendered scale. Water converts the point into pond coordinates, rocks nearby leaves, emits a wake from the contact rim and paints the foreground splash on its existing clock. New modes shorten the active splash. Resizing, hiding the page, switching to stillness or leaving the pond removes it.

The pointer guides the frog’s gaze even when it leaves the bubble for the search bar. The pond clock updates the gaze before skipping any idle frames. Resizing, landing or changing modes requests a fresh measurement. The bubble reflection returns to centre independently when the shell changes modes. A `pond-still` event lets other illustrations cancel running animations immediately when the user requests reduced motion.

See `water.test.js`, `ripples.test.js` and `scripts/e2e/specs/halo.mjs` for tests of geometry, timing and interruptions.

Reviewed: 9664c33c
