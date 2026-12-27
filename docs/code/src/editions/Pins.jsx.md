# src/editions/Pins.jsx

Renders the first pinned sites in configuration order, up to the layout’s limit, when the dock is enabled. The links become inert while the page is busy. Activation goes through the same macro launcher as the full menu. Middle click or Cmd/Ctrl+click requests a new tab.

Common icons come from React Icons. Other SVG strings may come only from the bundled `window.ICONS` registry. An unrecognised icon falls back to a globe. A macro names an icon and cannot supply raw markup.

Reviewed: 134c0fdb
