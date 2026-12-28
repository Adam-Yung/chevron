# src/editions/halo/Lens.jsx

The frog's right arm and magnifying glass share the 320-unit drawing in `Frog.jsx`. The arm turns at the shoulder and the handle turns about the grip. The lens follows the wrist in an arc. A clipped reflection moves across the glass and the real blinking eye enlarges as the lens passes over it.

Hover and keyboard focus lift the glass while the bubble is at rest. The CSS variable `--pond-reach` interpolates the pose so leaving early or dragging reverses the same motion. The folding grip gives way to the outward arm stretch driven by `--kick` during a jump. All motion uses the app's speed and reduced motion rules. No pointer handlers, timers or animation callbacks are required.

Reviewed: 7b9b7735
