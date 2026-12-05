# Enrollment security boundary

## Intended trust

Only active `workbench-soft` members may enroll computers. Every enrolled computer
is trusted to execute approved organization workflows and receive their job
credentials. A computer owner can inspect jobs executed on their computer; the
installer cannot turn a personally controlled machine into an isolated cloud VM.

GitHub's persistent organization registration token lasts one hour and is scoped
to the organization. It cannot be restricted by the broker to one name, label,
group, or registration. The official installer selects the private-only Default
group, and the broker verifies group membership before reporting completion.
An intentionally modified client with a valid token can select another permitted
group. This design trusts active organization members; group choice is not a
cryptographic restriction on a malicious member. JIT credentials offer stronger
registration binding but permit one job and require a different runner lifecycle.

## Controls

- Organization App installation token: only member lookup and runner management.
- No owner/admin credential is downloaded to member computers.
- Active membership is checked on issuance and again on runner confirmation.
- Default must explicitly disallow public repositories before issuing credentials.
- Browser consent names the computer and warns against forwarded enrollment links.
- OAuth uses PKCE, one-use random state, and a Secure/HttpOnly/SameSite browser cookie.
- The installer authenticates polling with a 256-bit secret; only its hash is stored.
- Durable Objects serialize session transitions; credentials are removed before delivery.
- Expired sessions are deleted by alarm and rejected synchronously on every request.
- Creation permits a burst of 12 per IP and replenishes over one hour; member issuance permits 5.
- Responses disable caching and framing; only boolean health status permits public CORS.
- Worker request logging is disabled, and unexpected GitHub error bodies are never returned.

User OAuth tokens exist only during identity verification and are not persisted.
Runner registration tokens exist in Durable Object storage until their
one-time delivery or session expiry. GitHub credentials and installer polling secrets
are never included in URLs, logs, HTML pages, CI artifacts, or error messages. GitHub OAuth codes necessarily arrive
in the callback URL; the service disables request logs and sends no referrer.

The installer secret and browser proof have separate purposes. Knowing the
browser link does not authorize credential polling. Knowing the polling secret
does not prove membership or approve OAuth. The consent screen reduces forwarded
link phishing but cannot protect a member who deliberately approves another
person's described computer.

## Revocation and operations

Removing a person from the organization blocks new enrollments; it does not
automatically remove runners they previously registered. Remove affected runners
in GitHub organization Actions settings. Runner names include the enrolling login
and a session suffix. The broker never replaces or deletes an existing runner.

If App credentials are compromised, revoke the affected App key/token, rotate the
Actions secrets, redeploy, and review organization runner registrations. If an
individual computer is compromised, remove its runner and review credentials used
by its jobs. Existing runners are governed by GitHub's registration lifecycle,
not by the 15-minute broker session retention window.

Public-fork CI must not execute on these machines. No workflow routing, public
runner access, or global runner-group policy is changed by this service.

## References

- [Self-hosted runner security](https://docs.github.com/en/actions/reference/security/secure-use)
- [Organization registration tokens and JIT configuration](https://docs.github.com/en/rest/actions/self-hosted-runners)
- [GitHub App installation authentication](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app-installation)
