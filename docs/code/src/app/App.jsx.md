# src/app/App.jsx

Reads `appearance.edition` and renders `Home` for Bubble, Horizon, Folio or Signal. The `Classic` branch keeps the Sleeve Patch stage, search field, corners, dock and gesture hints. Both branches share the UI store and `useInput`, which connects the key router, pointer and touch handlers, navigation cleanup and `useIntents`.

- The root exposes `data-view`, `--motion` and `data-still` at zero speed. Only the four new layouts set `data-edition`.
- `useEditionLink` updates an existing `edition` query parameter as the user switches. Bubble writes `?edition=bubble` for sharing, including when opened from an older link. It leaves an unqualified URL alone and tolerates origins that forbid history rewrites.
- Shared surfaces include launch feedback, notices, offline status and the edition picker. Settings receives the current edition. Settings and keyboard shortcuts load on demand.
- Closing an overlay returns focus to search on desktop. Touch screens skip automatic focus to avoid summoning the keyboard.

See `docs/decisions/architecture.md` for the interaction model.

Reviewed: 9f513f97
