# src/editions/usePreference.js

Stores one browser preference per key. Supply a stable validator that turns a parsed value or `null` into a safe initial value. The setter takes the complete next value. It updates this tab synchronously and writes through to local storage. Storage events refresh other tabs. A corrupt, full or blocked store leaves the in-memory controls usable.

Reviewed: 2f3c22bd
