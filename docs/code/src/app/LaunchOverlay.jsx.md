# src/app/LaunchOverlay.jsx

Shows a destination-coloured disc while same-tab navigation is pending. `useLaunch` starts navigation first. When `leaving` clears, the decoration unmounts immediately.

- A site launch measures a matching `data-macro` outside inert containers. A search launch measures `.command-submit`. Missing or zero-width origins fall back to the left edge used by Sleeve Patch.
- Card launches look up the name across all macros. Search launches use the resolved destination’s macro because names can repeat.
- Two animation frames separate the initial and covering `clip-path` circles so the contents retain their proportions. `LaunchDisc` takes its duration from the animation speed setting.
- Horizon, Folio and Signal show the name beside the site icon, or the destination label for a regular search. Sleeve Patch keeps its scrolling search banner.

Reviewed: 66964a80
