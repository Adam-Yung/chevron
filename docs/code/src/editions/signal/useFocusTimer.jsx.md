# src/editions/signal/useFocusTimer.jsx

The `chevron.signal.focus` preference holds a wall-clock deadline in milliseconds while running, a remaining duration while paused and `null` after dismissal. The hook derives the displayed duration on each clock tick so navigation and a sleeping tab cannot introduce drift. The segmented meter in the footer fills from left to right. A completed session displays zero for one minute, announces completion politely and returns to the clock. There are no background notifications or sounds.

Reviewed: 30c2399f
