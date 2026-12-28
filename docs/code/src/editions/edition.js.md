# src/editions/edition.js

Maps stored start page IDs to user-facing labels. The URL’s first `edition` parameter takes priority over the saved choice, then all builds default to Bubble. An own-property check rejects unknown values and inherited object names.

Bubble keeps the saved ID `halo`. Both `?edition=bubble` and `?edition=halo` open it. The public URL uses `editionSlug` to display the current name. Use the same IDs and fallback in the small first-paint script in `index.html`. See `src/editions/edition.test.js`.

Reviewed: 593fa7e7
