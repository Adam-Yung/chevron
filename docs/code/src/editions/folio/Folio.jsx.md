# src/editions/folio/Folio.jsx

Folio presents the shared command field above a directory of pinned sites. Pinned rows adapt to the viewport. All sites remains available when the directory is hidden. The greeting uses local time and the existing visibility-aware clock. It changes at noon and 18:00. The default 12-hour clock adds AM or PM beside the analog dial. Custom formats pass directly to `formatDate`.

The three inks use the shared `usePreference` hook with the key `chevron.folio.ink`. Unknown values select Vermilion. Styling is scoped to Folio. Selecting an ink leaves the other editions and the user's theme settings alone.

The regular and italic Latin Newsreader files come from Fontsource. The SIL Open Font License is in `Newsreader-OFL.txt` alongside them.

Reviewed: cf83293b
