# src/features/settings-panel/Category/Category.jsx

Renders a schema branch with dividers between visible fields. Nested branches expand independently. A hidden branch stays hidden even if it was expanded before the edition changed. Hidden individual colour fields stay mounted because each dependant’s change handler is bound at render.

The light/dark switch inside a theme branch selects the colour set being edited and leaves the app’s active scheme alone.

Reviewed: d7a5aa97
