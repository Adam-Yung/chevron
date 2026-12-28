# src/editions/halo/koi.js

`createShoal()` returns a pond painter. The water scene supplies a cleared 2D canvas, dimensions in CSS pixels, elapsed seconds and the interaction state. The fish have no listeners or animation loop of their own.

Each koi follows a different path through open water. A short rigid head leads a spine made of fixed-length segments. Each segment samples an earlier tangent on the swimming route and adds a wave that grows toward the tail. The fins and their translucent rays use the same moving joints. Two small detached canvases hold the markings, scales and eyes. The renderer overlaps narrow strips of these textures inside a smooth silhouette so turns leave no gaps.

A nearby splash increases the stroke rate and tail amplitude. The extra distance accumulates so a fish stays ahead after the splash has faded. Opening the launcher moves the paths apart and deepens the water tint. Reduced motion holds the pose at a fixed time.

Reviewed: dcf3ab7e
