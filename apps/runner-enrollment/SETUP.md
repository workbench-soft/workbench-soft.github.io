# Owner setup and recovery

## Required authority

Run the wizard as an active `workbench-soft` organization owner with administrator
access to `workbench-soft/workbench-soft.github.io`. Regular members do not need
these permissions and never run the owner wizard.

Use Node.js 24 or newer and GitHub CLI. The wizard opens GitHub login when needed.
Run `node apps/runner-enrollment/scripts/setup.mjs` from a current website checkout.
Setup first checks production readiness and saved credentials. For the first
installation only, check the organization App settings and rerun with `--create`
if no enrollment App exists. Approve the proposed App and installation in
`workbench-soft`. Its permissions are `Members: read` and `Self-hosted runners: write`.
No repository content permission is requested. The callback URL is fixed to
`https://runners.workbench-soft.com/oauth/callback`; webhooks are disabled.

App creation uses a temporary loopback server on `127.0.0.1`, with an unpredictable
callback state. The App manifest exchange happens locally. Generated secrets are
sent directly to GitHub Actions secret storage, never written to disk or printed.

## Secrets and deployment

| Website Actions secret          | Worker secret            |
| ------------------------------- | ------------------------ |
| `RUNNER_GITHUB_APP_ID`          | `GITHUB_APP_ID`          |
| `RUNNER_GITHUB_CLIENT_ID`       | `GITHUB_CLIENT_ID`       |
| `RUNNER_GITHUB_CLIENT_SECRET`   | `GITHUB_CLIENT_SECRET`   |
| `RUNNER_GITHUB_APP_PRIVATE_KEY` | `GITHUB_APP_PRIVATE_KEY` |

The Runner enrollment workflow checks TypeScript, tests, and the Worker bundle
before deployment. It uses the existing Cloudflare credential and account ID.
Only the deployment step receives secrets. All four App values must be present
before the workflow writes any of them to the Worker. An initial deployment with
none of them creates an inactive service so the website can report pending setup.

An App JWT discovers the organization installation automatically. No installation
ID needs to be copied. Installation tokens are restricted to member lookup and
runner management and retained only in worker memory until shortly before expiry.
GitHub's standard RSA PKCS1 and PKCS8 private-key formats are both supported.

## If the wizard is interrupted

Run the same command again, without deleting or recreating the App:

```sh
node apps/runner-enrollment/scripts/setup.mjs
```

The wizard skips ready production, discovers existing secret names, reuses an
installed App and attaches to an active owner deployment. When all four secrets
are present it resumes without creating an App. `--resume` is still supported.

GitHub cannot return an existing private key or client secret through the API.
If setup stopped before all four secrets were saved, the wizard reports the
missing names and opens [organization App settings](https://github.com/organizations/workbench-soft/settings/apps).
Use the **existing** Workbench Soft Runner Enrollment App; save missing
credentials in [repository Actions secrets](https://github.com/workbench-soft/workbench-soft.github.io/settings/secrets/actions).
If the App is visible through the API, missing App and client IDs are filled in.
Generate missing private credentials in GitHub only if needed. Do not revoke
working keys or overwrite saved secrets just to retry. If the App is private and
not visible to the API, use `--resume` to enter recovery without creating an App.

GitHub Actions secrets are write-only. If all four names exist but credentials
are stale or refer to different Apps, check the deployment logs and repair
the values for the same App explicitly. Never paste keys into issues or logs.

A missing local setup file usually means the checkout predates this feature.
Use a fresh checkout of website `main` (a sparse checkout of
`apps/runner-enrollment` also works). No package installation is needed for the
owner wizard; it needs Node.js 24 or newer and GitHub CLI.

## When readiness stays false

The deployment first checks the actual credentials, signed App identity,
organization installation and permissions, installation token, and private-only
Default runner group. Read the failed preflight step in the Actions log: it
identifies the specific setting to repair, without printing credentials or API
response bodies. A preflight failure does not redeploy the Worker or replace
its secrets. Rerun the same setup command after repairing the existing App.

Check that the App is installed in `workbench-soft` with both requested permissions,
the four credentials refer to that same App, and the Default runner group has
public repository access disabled. Do not change a group's existing access policy
without reviewing the effect on its current workflows. The broker deliberately
does not make this administrative decision for the organization.

The broker supports private repositories only. Enabling public repositories on
Default pauses new enrollment and confirmation immediately; existing runner
access remains governed by GitHub. Adjusting runner routing is a separate action.

GitHub SSO can require a member to establish an organization SSO session before
authorizing the App. Pending invitations must be accepted first. App approval,
GitHub authentication, and OS permission prompts cannot be bypassed.

## References

- [GitHub App manifests](https://docs.github.com/en/apps/sharing-github-apps/registering-a-github-app-from-a-manifest)
- [Organization runner registration API](https://docs.github.com/en/rest/actions/self-hosted-runners)
- [Runner groups and access policy](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/manage-access)
- [GitHub App user authorization](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app)
