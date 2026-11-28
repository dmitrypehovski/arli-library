# ARLI engineering library — delivery surface

Primary CDN: https://arli-cdn.cbe2271.workers.dev (5x retry on 403/5xx, edge cache, sha256 re-read 3x).
Fallback: per-artifact 7-day SigV4 presigned Hetzner links in `signed.html`.
