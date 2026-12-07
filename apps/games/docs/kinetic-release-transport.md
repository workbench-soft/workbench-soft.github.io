# Kinetic production transport diagnostics

The Games release gate checks the exact deployed source and verifies the
initial authoritative room snapshot before exercising the cooperative and
recovery scenarios. On an initial snapshot failure, a separate anonymous
HTTP upgrade probe uses the same disposable room endpoint.

The probe reports the HTTP status, Cloudflare ray identifier and, if present,
a four-digit Cloudflare error code. It does not log room URLs, credentials,
request headers or raw response bodies. It has a five-second deadline, closes
any successful diagnostic upgrade immediately and never retries or suppresses
the original failed acceptance assertion.

The HTTP probe is diagnostic evidence only: a 101 response cannot establish
that a peer received an authoritative snapshot. Inspect the original error
and the Worker observability event for the ray identifier before deciding
whether the failure is in routing, runtime initialization or transport.

The 2026-12-07 deployments of source `47ee05fa` reproduced close code 1006
before the initial snapshot in jobs 147002682691 and 147005555252.
The root cause is unverified; the release gate remains mandatory.
