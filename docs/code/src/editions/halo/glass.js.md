# src/editions/halo/glass.js

The glass effect samples a square from the bundled image. The radial mapping magnifies the centre and folds the edges inwards. A small offset separates the colour channels toward the rim. Transparent corners leave the background visible.

A 320-pixel canvas holds the result. The lens paints on image selection or load. CSS handles the moving highlight. If canvas is unavailable the orb retains its glass shading and the controls still work.

Reviewed: 2b0360f3
