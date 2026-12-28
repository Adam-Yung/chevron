# tools/vite/htmlTransforms.js

Pure HTML rewrites used by `vite.config.js` and exercised by `tools/vite/htmlTransforms.test.js`.

## Single-file build

`prepareStaticHtml` strips module markers, script CORS attributes and module preloads for the classic IIFE. It moves the app script to the end of the body because an inlined script ignores `defer`. Configuration and icons must run before the app reads their globals.

`inlineFonts` removes font links and embeds the declared WOFF2 files as data URLs. `embedStaticFiles` places the contents of `config.js` and `icons.js` at the existing script positions, accepting versioned URLs. Callback replacements preserve literal dollar sequences in URL templates. Escaping closing script tokens prevents the HTML parser from ending the inline script early. The favicon becomes a data URL and the external manifest link is removed.

## Hosted build

`inlineFontCss` removes a blocking stylesheet round trip while keeping font files independently cacheable and their CORS preloads intact. After Vite injects asset tags, `moveAppStylesheetsAfterShell` moves app styles below the boot shell and before the classic scripts. The shell can paint while the stylesheet loads, and the app still mounts with its styles ready. Both profiles strip CSS comments before processing font declarations.

Reviewed: e1dcbb96
