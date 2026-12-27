# src/features/macros-editor/PickerPopover.jsx

The shared colour and icon picker shell portals into `dialogRoot()` to escape settings overflow and inherit the current palette. `data-keep-focus` keeps shortcuts out of the inputs and `wrapTab` keeps focus inside the picker. The backdrop and positioning come from `usePopover`.

Reviewed: 49ef9d2b
