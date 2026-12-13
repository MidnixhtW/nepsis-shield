# Security headers

People keep private notes and names in the app, so every web deployment sends the same security headers:

- `Referrer-Policy: no-referrer`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Cross-Origin-Opener-Policy: same-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
- A `Content-Security-Policy` that only allows scripts from the site itself and lists each outside host the app
  fetches from (orthocal.info, bible-api.com, bolls.life, api.github.com and the Ancient Faith radio stream).

`vercel.json` sets them on Vercel. `public/_headers` has the same headers in the format Netlify and Cloudflare Pages
read. When the app starts fetching from a new host, add it to the CSP in both files.

GitHub Pages cannot send custom headers, so it would need a CDN in front of it to add them.

The Android app loads its pages from inside the APK, where these headers do not apply. Do not inject HTML at runtime,
and review the WebView settings when changing the native configuration.
