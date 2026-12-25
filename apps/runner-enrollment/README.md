# Workbench runner enrollment

The service at `https://runners.workbench-soft.com` lets active `workbench-soft`
members authorize trusted Windows and macOS CI computers through GitHub sign-in.
The public commands and member instructions are on [the runner page](https://workbench-soft.com/runners/).

## Owner setup

An organization owner runs this one-time setup from the website checkout with Node.js 24 and GitHub CLI installed:

```sh
node apps/runner-enrollment/scripts/setup.mjs
```

The wizard checks whether enrollment is already ready, lists saved Actions secret
names, and checks the existing App and installation before changing anything.
Rerun the same command after an interruption. It resumes deployment instead of
creating another App, and identifies credentials that need owner recovery.
On a genuinely new setup, check the organization App settings when prompted and
rerun with `--create` only if no enrollment App exists. The initial creation saves
generated credentials directly to Actions secrets. GitHub handles authorization.

The existing `CLOUDFLARE_API_TOKEN` secret and `CLOUDFLARE_ACCOUNT_ID` variable
must allow Worker deployment, SQLite Durable Objects, and the custom domain.
The default runner group must block public repositories. The wizard never changes
runner groups, repository routing, or existing runner credentials.

Read [SETUP.md](SETUP.md) for recovery and manual administration.

## Development

```sh
cd apps/runner-enrollment
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
pnpm dev
```

The test suite uses Node's test runner and deterministic GitHub mocks. It verifies
membership rejection, OAuth state and browser binding, one-use credential
delivery, concurrent replay, expiry, rate limits, group access, and confirmation.
Wrangler bundles the production Worker separately. Secrets are absent from all checks.
CI also checks `tests` from the repo root with `wbs-a11y`: a test that draws a page
must audit it for accessibility.

## API contract

| Endpoint                            | Behavior                                                                                       |
| ----------------------------------- | ---------------------------------------------------------------------------------------------- |
| `GET /health`                       | `{ready:boolean}`; public CORS, no credentials; 60-second internal readiness cache             |
| `POST /v1/enrollments`              | Creates a 15-minute session and returns its browser URL and three-second poll interval         |
| `GET /v1/enrollments/:id`           | Bearer client secret; pending `202`, denied `403`, one credential delivery `200`, replay `410` |
| `POST /v1/enrollments/:id/complete` | Same bearer; verifies exact runner name/ID, private Default group, and online status           |
| `POST /v1/enrollments/:id/promote`  | Lite-only bearer proof; drains jobs before changing labels to full capability                  |

Creation accepts `{clientSecretHash,machineName,platform,arch}` or the same fields plus `tier:'lite'|'full'`. Generate 32 random
bytes, encode as base64url, and hash the UTF-8 encoded string with SHA-256 to get
the lowercase hex `clientSecretHash`. Keep the raw secret only in the installer.
Platforms are `osx` or `win`; architectures are `x64` or `arm64`.

Successful polling returns `{status:'ready',org:'workbench-soft',token,expiresAt,
runnerGroup:'Default',login,runnerName}`. The credential is deleted before the
response is sent. A lost response requires a fresh enrollment. Confirmation
accepts `{runnerId,runnerName}` and returns `{status:'pending'}` or `{status:'online'}`.
It remains available for 15 minutes after credential delivery and supports retries.

Lite runner promotion uses the same bearer proof and a JSON body containing
exactly `{phase,runnerId,runnerName}` with the original confirmed runner identity.

1. Send `phase:'prepare'` until the server returns `200 {status:'ready'}`.
   The first prepare removes the `lite` label, sets `upgrading`, and returns
   `202 {status:'busy'}`. Later prepares return `202` while the runner is busy
   or offline.
2. Once ready, finish installing the full toolchains on the same computer.
3. Send `phase:'complete'`. Retry on `202 {status:'busy'}`; success is
   `200 {status:'full'}`. Repeating completion after success is idempotent.

A missing promotion record returns `404`; a mismatched bearer or runner identity
returns `403`. Completing before preparation or missing native runner labels
returns `409`. If GitHub fails to apply the expected labels, the service returns
`503` instead of recording a successful promotion.

## Trust boundary

See [SECURITY.md](SECURITY.md). Ordinary GitHub organization membership cannot
create organization runners directly. The installed App grants the broker only
`Members: read` and `Self-hosted runners: write`. User OAuth credentials are used
in memory for identity and never written into Durable Object storage or returned
to the installer. The service checks active membership and private-only group
policy before issuing any runner token.

Until App configuration and policy checks pass, `/health` returns `ready:false`
and creation returns `503`. Deploying the source alone does not activate enrollment.
