# src/editions/halo/Frog.jsx

The frog and lily pad are separate 320-unit drawings. On the pad the two view boxes coincide. The flight drawing has its origin at the frog’s feet (160, 225). Its zero-height parent anchors it to the search rim even while the panel moves. The pad and flowers remain in the bubble. Both drawings ignore pointer events and stay out of the accessibility tree.

The launcher sends mode changes to `guideFrog` in `hop.js`. The same frog stays mounted while the shoulders, legs and smile change with flight. `Lens.jsx` handles the magnifying glass. Pointer gaze, breathing and blinking operate within the moving drawing.

Reviewed: e4bc177c
