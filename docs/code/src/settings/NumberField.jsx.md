# src/settings/NumberField.jsx

The number input accepts a label from the schema and keeps its own editable text. In-range numbers apply immediately. Partial and out-of-range text stays editable until blur, then reverts to the stored value. This lets someone type 15 even with a minimum of 5.

External changes replace the draft only while the field is unfocused, preserving the caret and trailing decimal points during edits.

Reviewed: f8705392
