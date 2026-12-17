# Paint V3 rollout controls

An enabled client MUST recognize V3 invitations and saved memberships. Startup
MUST restore only the most recently active membership for the configured service
origin. Explicit leave MUST mark that membership inactive. A failed online resume
MUST fall back to a read-only cached V3 recovery. New shared projects MUST continue
to use V2 by default. Switching new room creation to V3 MUST require its own build
flag. V3 generation controls MUST still require their separate flag, and the Worker
MUST independently enforce admission.

## 2026-12-09 Separate compatibility from room creation

The staging browser MAY enable V3 compatibility and generations to verify
explicitly invited rooms. Test creators MAY additionally opt into creating V3
rooms on an isolated setup. The live site and Worker MUST keep their gates
until independently authenticated physical clients pass release acceptance.

## 2026-12-10 Isolated physical-device staging

A staging build MUST name one HTTPS editor origin and one distinct HTTPS
Worker origin. The browser MUST match the editor origin exactly before it
can contact the Worker. Room requests, invitations and saved memberships
MUST use those configured staging origins. A missing or invalid half of
the pair MUST fail closed, and a staging build MUST reject production origins.

The physical-device run MUST use trusted TLS, ephemeral synthetic projects
and an isolated Worker with separate durable storage. The deployed default
build MUST continue using the published editor and service origins.

## 2026-12-14 Restore the active V3 membership on startup

- **Why** saved V3 memberships currently require a manual resume after reload, even when the last session was interrupted.
- **Changes** persist local active/inactive membership state, select the most recently active V2 or V3 membership, resume V3 online, and open its exact cached projection read-only when the network or generation is unavailable. An explicit leave prevents automatic reopening. Invitations still take precedence.
- **Steps** keep the V3 Worker reservation and new-room creation gates unchanged; retry the exact journaled request through the existing resume path.
- **Docs** update the membership and editor guides, delivery evidence, and actual Worker/browser startup regression.
