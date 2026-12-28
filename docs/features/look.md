# Chevron look

> Verified: 2026-11-28 00:12 · Sources: `src/editions/Home.jsx`, `src/editions/edition.js`, `src/editions/Command.jsx`, `src/features/stage/Stage.jsx`, `src/features/chevron/Chevron.jsx`, `src/features/chevron/useChevronPainter.js`, `src/features/chevron/morph.js`, `src/features/chevron/parseStages.js`, `src/features/chevron/drawChevron.js`, `src/app/global.css`
> Serves: `look`, `never-stuck`
> Owns: `src/editions/**`, `src/features/chevron/**`, `src/features/stage/**`, `src/app/App.module.css`, `src/app/global.css`, `src/lib/getCssGradient.js`

## Start pages

Choose the current page name or the layers button in Halo to see the four previews. The picker uses the same setting as **Appearance → Start page**.
Horizon is the fallback. A recognised `edition` query parameter overrides the saved choice and follows subsequent changes.
The Appearance list also offers Sleeve Patch (`?edition=classic`).

- **Horizon** layers the clock, field and pinned dock over one of three landscapes. Use the lower-left arrows to change scenes. Clock only hides the controls until Escape, typing or the restore button.
- **Folio** pairs a time-sensitive greeting with a landscape print and a directory. Three swatches change the ink. Swallows, the sailboat and the clouds move independently.
- **Signal** pairs a dot matrix clock with a canvas waveform that responds to pointer movement and keystrokes. The footer changes the waveform, pauses it or starts a 25-minute focus timer.
- **Halo** keeps one refracting glass orb at rest. Its surface changes size to enclose search, suggestions, engines, AI, the landscape gallery or the sites grid. Click it or press Enter to reveal the search controls. Typing and Shift work directly from rest. The `chevron.halo.scene` key keeps the landscape selection separate from Horizon.

Each layout receives the same field, settings and keyboard controls. The engine menu updates the existing default engine. All sites shows the full set of pins, including those that did not fit on the home screen. Switching layouts keeps the query. Opening the page picker or settings dismisses any AI answer to avoid replaying its request.

## Sleeve Patch

The Sleeve Patch look: a canvas-textured page with a stitched hem, and one sewn chevron stripe that changes shape with what you
are doing. The decision is in `docs/decisions/visual-style.md`.

### What it does
- Idle: the chevron in the middle. Sites menu: it stretches into a bar. Searching: it becomes a line on the left edge and springs
  into the curve around the destination blob (on narrow portrait screens the stripe is hidden while searching).
- Size and thickness are settings; colours come from the theme (`chevron`, `seam`).

### How it works
`Stage` stacks the blob, the chevron and the sites layer; each follows the current view. The chevron is a canvas morph, drawn in a
worker where possible and on the main thread from `file://`.

## Rules that must hold
- Visuals follow state; no animation end changes state, and a new view interrupts the running morph.
- Reduced motion, or an animation speed of 0, runs at speed zero.
- The Sleeve Patch first-paint shell in `index.html` repeats the stripe's proportions, so the two must change together.

## How to check it
`src/features/chevron/morph.test.js`, `src/features/chevron/drawChevron.test.js`, `src/editions/edition.test.js`, `scripts/e2e/specs/editions.mjs`, `scripts/e2e/specs/boot.mjs`.
