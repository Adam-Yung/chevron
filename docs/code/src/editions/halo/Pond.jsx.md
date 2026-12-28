# src/editions/halo/Pond.jsx

Four groups of illustrated lily pads frame the launcher. Each combines its own details with a shared leaf, shadow and waterline. The north and south groups each include a bee that visits the flowers. The mint palette adds a dragonfly and dusk adds a crescent moon.

A local `pond-impact` event sends a wave through the leaves. Each one rocks once with a delay based on its distance from the disturbance. The four pads where bees land rise vertically. `rideWave` sends the same displacement to the bee in the flower bed’s coordinates. The first and second visits have separate lift values so a bee can arrive or depart during a wave.

Touching the second frog or moving the bubble across it reveals a heart. Tapping near a bee makes it lift and scatter pollen without interrupting the water ripple. These effects have no role in user input. A `pond-still` event cancels scheduled and active movement.

Reviewed: 9e92578a
