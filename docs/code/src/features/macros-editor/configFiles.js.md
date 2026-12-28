# src/features/macros-editor/configFiles.js

Browser file I/O for export and import. Both the download and its confirmation use `EXPORT_FILENAME` (`bubble-config.json`). Export wraps the config with the schema version so `src/storage/macrosConfig.js` can recognise it; the object URL is revoked right after the click to avoid leaking the blob.

Reviewed: ca107678
