# src/editions/halo/Frog.jsx

The frog and lily pad are separate 320-unit drawings. On the pad the two view boxes coincide. The flight drawing has its origin at the frog’s feet (160, 225). Its zero-height parent anchors it to the search rim even while the panel moves. The pad and flowers remain in the bubble. Both drawings ignore pointer events and stay out of the accessibility tree.

At rest the frog tucks both knees beside its belly and plants its front toes on the pad. The whites stay fixed as the glossy pupils move together. The midpoint between the two eyes is (160, 100) in the face drawing. Keep this in sync with `sightline` in `gaze.js`.

The launcher sends mode changes to `guideFrog` in `hop.js`. A React portal keeps the same drawing mounted while its host moves from the launcher to the layer above a modal dialog. The shoulders, legs and smile change with flight. `Lens.jsx` handles the magnifying glass. Pointer gaze, breathing and blinking operate within the moving drawing.

Reviewed: 6f60b002
