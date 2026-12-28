# src/editions/signal/waves.js

The scope draws parallel traces with depth-dependent phase and opacity. A tapered envelope fades their ends and a soft limit keeps high peaks in frame. The target contains the last rendered state so an interruption can resume from the same phase. A single animation frame loop follows the target over elapsed time, capped after suspension. Resize and tab visibility refresh the drawing. Cleanup disconnects the observer, listener and scheduled frame.

Reviewed: e78f89d4
