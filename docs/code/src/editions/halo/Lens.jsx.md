# src/editions/halo/Lens.jsx

Both front legs use the same `Foreleg` drawing in the coordinate system of `Frog.jsx`. The left leg is mirrored. Only the right hand grips a magnifying glass. The arm turns at the shoulder and the handle turns about the grip. The lens follows the wrist in an arc. A clipped reflection moves across the glass and the blinking eye and its moving pupil enlarge together as the lens passes over it.

Hover and keyboard focus lift the glass while the bubble is at rest. The CSS variable `--pond-reach` interpolates the pose so leaving early or dragging reverses the same motion. The folding grip gives way to the outward arm stretch driven by `--kick` during a jump. All motion uses the app's speed and reduced motion rules. No pointer handlers, timers or animation callbacks are required.

Reviewed: fd85cbdf
