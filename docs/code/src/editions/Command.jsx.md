# src/editions/Command.jsx

The new pages use the same textarea, list and AI panel as Sleeve Patch. The command bar adds an engine selector, clear and submit buttons and a preview of what Enter will do. `useDestination` resolves that preview and the shared intent handler runs the action.

The engine overlay follows the UI store. Pointer and focus events outside the picker close it. Selection updates the existing search-engine setting. While choosing, results are inert. Showing an AI response replaces the suggestions. Keyboard shortcuts remain in the key router.

Reviewed: 22c02b7b
