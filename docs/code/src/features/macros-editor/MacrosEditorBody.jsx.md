# src/features/macros-editor/MacrosEditorBody.jsx

Settings mounts this editor with no props. Tests also use `revision` to trigger a reload and `onSaved` to observe successful saves. `useConfigDraft` owns the draft shared by the four tabs.

Arrow keys navigate the tab list. The active form remounts when its tab changes, while the editor keeps the shared configuration. Ctrl/Cmd+S uses a local React keyboard handler so it also covers portalled picker inputs.

Reviewed: 940f55e6
