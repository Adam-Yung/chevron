# src/editions/halo/hop.js

The start and finish of a leap are viewport positions measured at the feet. A parabola clears the higher endpoint, limited by the available room above each pose. On each frame a compensating transform keeps the frog on that path while the launcher underneath changes size and position. After a landing the launcher itself holds the frog in place.

Each trip has a short crouch, a leg kick and a soft landing. If the destination changes midair, the new trip inherits the position, size, lean and limb pose. Only a completed trip sends `pond-land` with viewport coordinates, relative size and a flag for landing on the pad. No animation controls input or UI state. Reduced motion and zero animation speed place the frog immediately. A `pond-still` event cancels motion already in progress.

See `hop.test.js` and `scripts/e2e/specs/halo.mjs` for arc, contact, interruption and accessibility checks.

Reviewed: 643f2c92
