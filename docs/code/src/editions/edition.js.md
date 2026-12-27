# src/editions/edition.js

Maps stored start page IDs to user-facing labels. The URL’s first `edition` parameter takes priority over the saved choice, then the fallback is Horizon. An own-property check rejects unknown values and inherited object names.

Use the same IDs and fallback in the small first-paint script in `index.html`. See `src/editions/edition.test.js`.

Reviewed: d1d9da0b
