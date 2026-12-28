# src/settings/controlTypes.jsx

List, Switch, Range and Input use their schema label or a readable name derived from the path. API key inputs mask the value on screen. Persistence still uses the settings store.

Switch exposes its checked state independently of the stored values, including string pairs like `_self` and `_blank`. Range delegates partial edits to `NumberField`. List can resolve option names from another setting, including the active theme list.

Reviewed: aded2d07
