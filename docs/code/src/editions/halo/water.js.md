# src/editions/halo/water.js

This module coordinates pointer capture, the bubble’s damped return, the koi, floating particles and ripples. One animation loop draws beneath the controls. The canvas is capped at 2.5 million pixels and stops when hidden. Reduced motion or zero animation speed draws a still composition and skips the return animation.

A six-pixel travel threshold separates dragging from clicking. The drag owns its pointer and suppresses its release click. Cancellation, Escape and focus loss release the bubble. Changing modes immediately centres it, so typing during a drag can take over without waiting. A closed-form spring keeps the return consistent at different frame rates. Input events create waves at a limited rate without storing the text.

See `water.test.js` and `scripts/e2e/specs/halo.mjs` for tests of timing, activation and interruptions.

Reviewed: bd02b07a
