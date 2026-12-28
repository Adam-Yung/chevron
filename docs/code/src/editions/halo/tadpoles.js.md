# src/editions/halo/tadpoles.js

`createTadpoles()` returns a canvas painter for two pond companions. It takes the same context, CSS dimensions, scene time, palette index and activity object as the drift layer. It leaves the canvas transform and opacity as it found them.

The pair shares an elliptical route in the open water. Portrait screens shift it lower, and small windows tighten the turns to leave room for the bubble. Each tail bends along a chain of fixed-length segments, with progressively larger strokes near its tip. A nearby ripple accelerates both swimmers together. Integrating the extra travel keeps them from jumping back when the ripple fades. Reduced motion uses the same still pose every time.

Reviewed: 2dfd1ecd
