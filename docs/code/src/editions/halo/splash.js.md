# src/editions/halo/splash.js

`createSplash(root)` prepares a small foreground canvas to make the splash visible on both the opaque search bar and the lily pad inside the bubble. Each landing centres the drawing at the feet and scales it to the rendered frog. The canvas attaches to the pond for launcher landings and moves above the backdrop for dialog landings. The overlay ignores input and stays outside the accessibility tree.

Two crests break into staggered beads. Each bead moves along a parabola and stretches along its velocity. Two expanding ellipses follow the contact, flatter on the search bar than on the pad. The water clock supplies elapsed seconds. The canvas leaves the DOM after 820 ms, fades over at most 125 ms on interruption and clears immediately for stillness.

See `splash.test.js` for position, scale and cancellation checks.

Reviewed: 03bfce0c
