# Security policy

## Supported versions

| Version | Supported |
|---|---|
| 1.0.x | ✅ |

## Reporting a vulnerability

Please **do not open a public issue** for security problems. Use GitHub’s *Report a vulnerability* (private security advisory) on this repository. Include steps to reproduce and the affected version. You can expect an acknowledgement within a few days.

## Design notes

- Ufuk has no backend and no accounts; all personal data lives in the browser’s IndexedDB on the user’s device.
- Backups (`.ufukbackup`) are ZIP files with a manifest and SHA-256 checksums. Optional encryption uses the Web Crypto API: PBKDF2-SHA-256 (600 000 iterations) and AES-256-GCM, with the header authenticated as additional data. No custom cryptography.
- Restore validates paths (allow-list), sizes (zip-bomb limits), schema, relations and media signatures before an atomic, locked transaction; a safety backup is offered first.
- Profile photos are decoded, size- and resolution-limited and re-encoded, which strips EXIF/GPS metadata.
- The site is served with a strict Content-Security-Policy, HSTS, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy` and a restrictive `Permissions-Policy` (see `public/_headers`).
