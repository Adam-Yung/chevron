# src/editions/halo/Landscape.jsx

Bubble has three embedded WebP scenes. Koi garden opens first. Cherry dusk and Blue grotto use the same water simulation with different lighting and particles. The backdrop selector stores only an index under `bubble.water.scene`.

The previous image stays visible until its replacement can paint. A late load cannot paint over the current choice. Each change updates the bubble reflection and scene tint. Portrait devices turn the top-down view to keep the edges of the pond visible. The water layer mounts once and receives mode and scene updates independently of its animation clock.

Reviewed: 7ad36bba
