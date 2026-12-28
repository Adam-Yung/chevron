# scripts/e2e/lib/server.mjs

Serves a build directory on an ephemeral port at `127.0.0.1`. Both static and hosted tests use it, so separate runs can coexist. A path ending in a slash loads its `index.html`. Missing files return 404.

The MIME table includes `image/webp` for the edition artwork and `font/woff2` for hosted fonts. Unknown extensions use `application/octet-stream`.

Reviewed: f4e16d61
