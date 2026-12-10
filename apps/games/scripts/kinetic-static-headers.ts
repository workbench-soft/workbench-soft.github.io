// Cache and security rules for the Worker's static files. Built assets carry a hash in the name, so they never go stale.
// No page may be framed by another site, and no plugin content runs. A script policy waits for hashed inline scripts.
export const STATIC_HEADERS = `/games/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/games/kinetic/
  Cache-Control: no-cache, must-revalidate

/games/kinetic-profile/
  Cache-Control: no-cache, must-revalidate
  Referrer-Policy: no-referrer

/games/kinetic-shared/
  Cache-Control: no-cache, must-revalidate
  Referrer-Policy: no-referrer

/games/kinetic/release.json
  Cache-Control: no-store

/games/kinetic/offline-worker.js
  Cache-Control: no-cache

/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Content-Security-Policy: frame-ancestors 'self'; object-src 'none'; base-uri 'self'
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(self), geolocation=()
`;
