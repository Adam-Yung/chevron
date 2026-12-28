# src/editions/halo/fish.js

Both fish travel around the pond. Each lap takes about 34 seconds in calm water. The gold fish periodically catches up and falls back. The two paths weave independently between the resting bubble and the edges of the water, cutting inside the corner flower beds. The changing radius runs on a separate rhythm so consecutive laps differ.

`route` reserves space for the tail, adjusts the vertical reach for portrait flower beds and allows more time on the long sides of the pond. `fishPose` samples the path on either side of the current time to aim the fish along its direction of travel. A brief head-on pose connects left and right turns.

The pond clock advances both fish with a short burst of speed when a wave reaches either one. Each air bubble uses the fish's position when it was released, so it rises independently. Still mode always selects the opening poses. The drawing code in `fins.js` runs inside a saved canvas state. See `fish.test.js` for route coverage, clearance, turns, wave response and stillness.

Reviewed: 9bab17d2
