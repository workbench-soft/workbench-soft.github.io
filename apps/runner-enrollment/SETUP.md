# Owner setup and recovery

## Required authority

Run the wizard as an active `workbench-soft` organization owner with administrator
access to `workbench-soft/workbench-soft.github.io`. Regular members do not need
these permissions and never run the owner wizard.

Use Node.js 24 or newer and GitHub CLI. The wizard opens GitHub login when needed.
Run `node apps/runner-enrollment/scripts/setup.mjs` from a current website checkout.
In the browser, create the proposed organization App and install it in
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

After the terminal confirms that credentials were saved, finish installing the
App from [organization App settings](https://github.com/organizations/workbench-soft/settings/apps).
Then retry deployment without creating another App:

```sh
node apps/runner-enrollment/scripts/setup.mjs --resume
```

This reruns verified deployment and checks the matching workflow run and readiness.
If interruption occurred before all four secrets were saved, finish configuring
the same App manually from organization App settings: use its App ID and client
ID, generate a new client secret and private key, and replace all four Actions
secrets. Revoke unused keys and delete an abandoned App only after confirming
that no installation depends on it. Never paste key material into issues or logs.

## When readiness stays false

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
