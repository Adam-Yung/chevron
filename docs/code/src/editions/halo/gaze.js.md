# src/editions/halo/gaze.js

The eyes share one direction from the centre of the face. `sightline` softens changes near that point and bounds horizontal and vertical travel to keep each pupil inside its eye. The highlight moves with the pupil. Blinking, breathing and the magnifying glass operate on the surrounding groups.

`createGaze` retains the last mouse or pen position. The pond loop converts it into the drawing’s coordinates with the inverse screen matrix. This accounts for scale, rotation and the changing position of the frog during a jump. Pointer events share one read per frame. A stationary frog and pointer need no reads until the layout changes.

Leaving the pond, losing focus or switching to stillness centres the pupils. Touch input does not move them. See `gaze.test.js` for direction and bounds and `scripts/e2e/specs/halo.mjs` for the resting and perched positions.

Reviewed: 0c8ce610
