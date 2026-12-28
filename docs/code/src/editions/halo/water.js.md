# src/editions/halo/water.js

One animation loop draws the pond, floating details and waves beneath the launcher. The waterline reads the rendered shell on each frame. During interactions it runs at the display rate. While the pond is at rest it draws at most about 33 frames per second. The canvas is capped at 2.5 million pixels. Hidden tabs pause drawing. Reduced motion or zero animation speed keeps a stationary waterline and skips the spring.

The bubble captures its pointer and treats six pixels of travel as a drag. Escape, cancellation and focus loss release it. Changing modes centres it immediately so typing takes over without waiting. The return spring uses a closed-form solution to stay consistent across frame rates.

A tap on water makes a ripple at the pointer. A control or keystroke lights the nearest edge. A mode change sends out a wave that follows the whole shell unless an outside tap already disturbed the pond. Each impact dispatches `pond-impact` on the pond root with normalised coordinates, power and kind for the surrounding artwork.

The pointer also guides the frog’s gaze and bubble reflection. Both settle back when the pointer leaves or the shell changes modes. A `pond-still` event lets other illustrations cancel running animations immediately when the user requests reduced motion.

See `water.test.js`, `ripples.test.js` and `scripts/e2e/specs/halo.mjs` for tests of geometry, timing and interruptions.

Reviewed: 3792c411
