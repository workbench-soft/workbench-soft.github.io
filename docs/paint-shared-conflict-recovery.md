# Paint P25: rejected V3 draft recovery

A completed shared edit stays in the authenticated member's journal
until a matching durable receipt and canonical checkpoint confirm it.
An ambiguous network failure still retries the exact original bytes.
It does not authorize deletion or automatic rebasing.

When the actual commit endpoint returns HTTP 409 and the editor has
verified and saved a strictly newer same-epoch canonical checkpoint,
the original request is marked rejected in the journal. Reopening the
room attaches the current canonical artwork, keeps the rejected change
locally, disables mutation/history commands and does not repeatedly
submit a request that cannot succeed. An ordinary stale preview or
asset upload failure is not evidence of a rejected commit.

## Preserve or release the rejected edit

1. The shared status distinguishes the current server artwork from the
   rejected local change. Leaving retains both the canonical checkpoint
   and the original immutable draft.
2. Open **Saved shared projects → Open cached copy for export**. The
   read-only recovery view reconstructs the exact original base plus
   rejected delta, including editable corrections and verified assets.
   Export the copy as an editable Paint project if it is needed.
3. Only this recovered rejected copy offers **Discard rejected change**,
   followed by a separate confirmation. It removes only the exact
   rejected journal entry, atomically checking its identity, absent
   receipt and newer canonical checkpoint again. It does not change
   the server, membership, history, asset cache or checkpoint.
4. Reconnect to the current shared project and continue editing. A
   stale recovery view cannot delete a different or acknowledged draft.

Tests cover rejected, ambiguous, recovered and reopened operations,
peer-pixel protection, exact local copy, export capability, explicit
discard and continued editing. This is conservative conflict recovery,
not a merge of incompatible peer artwork. V3 production rollout still
requires generation transitions, physical-device acceptance and the
remaining integration gates.
