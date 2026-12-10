# Kinetic local projects and progress

Use **Local projects** in the inspector to keep an independent workshop on this
device. Local projects save edits to IndexedDB and run the shared physics engine
without opening a room connection. Export important projects before clearing
browser data or moving to another device.

## Create, reopen and share a project

1. Open **Local projects** and enter a project name.
2. Choose **New local sandbox** or **Copy current design locally**. A copied
   design keeps its mission and inventory rules.
3. Edit the project and wait for the local saved status. Each accepted edit
   commits before the editor adopts its new revision.
4. Reopen the project from the list or its saved address. A plain Kinetic page
   also returns to the last local project when no room or new-workshop address
   was requested.
5. Choose **Publish private copy** when online to create a separate private
   workshop from the selected saved revision. This preserves the local project.

The project list supports rename, duplicate and confirmed deletion. Projects
appear in last-saved order. A duplicate has a new identity and independent
history. A private copy starts from the design; local victory and practice
results do not grant a room victory.

Use **Blueprint backups** to import a design file. Review the validated preview
before saving it. Then choose that backup under **Local projects**, preview its
design and select **Edit backup locally**. Importing creates a separate copy.

## When the room server does not answer

A new or public room that never loaded opens a local workshop by itself after
three failed connection attempts, or at once when the device is offline. The
workshop starts empty, saves on this device and runs the same physics. A notice
says so. When the server answers again, choose **Publish private copy** under
**Local projects** to put the design online. Private rooms and invitation links
keep retrying instead, so the owner's room stays the target.

## Saved edits and recovery

The local saved status means an IndexedDB transaction completed. A pending edit
does not replace the prior saved design until that transaction succeeds.
Keep the page open while a save is pending.

| Stored item          | Retention and recovery                                                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local projects       | Up to 64 projects. Reaching the limit asks for an export and explicit deletion. Older projects are not silently evicted.                          |
| Project history      | The 10 latest prior revisions per project. Restore creates a new revision after checking the current revision.                                    |
| Migrated v1 projects | The storage upgrade keeps each original record in a separate migration backup. This backup remains available beyond the rolling history limit.    |
| Local simulation     | A checkpoint belongs to one project revision and engine version. Project deletion removes its checkpoint in the same transaction.                 |
| Personal progress    | Completion history and versioned result notes remain independent of project deletion. Use the separate progress controls to export or clear them. |

**Show saved revisions** opens the recovery points for a project. A restore
checks the expected current revision, so an older tab cannot silently replace
a newer saved design. Damaged records are listed separately with available
recovery points. A damaged history entry does not hide a valid migration copy.

If another tab wins an edit race, the editor adopts the newest durable revision
and saves the attempted design as a separate recovered project. The save status
confirms when that recovery copy is durable. If quota or the project limit
prevents the copy, the attempted design remains available in the open page for
export or saving separately. Leaving warns about this unsaved recovery;
discarding it requires an explicit action.

Storage quota failures retain the previous saved copy. Export the attempted
design before freeing browser space. If the browser blocks an upgrade, close
the other Kinetic tabs and reopen the project. An unavailable project does not
silently open an online workshop in its place.

Confirmed project deletion also removes its rolling history, migration backup
and saved simulation. Export first if those recovery points are still needed.

## Local runs and checkpoints

Local practice uses the same fixed-step mechanics and mission objectives as a
room. Run, pause, reset and manual switches operate on the current saved design.
The simulation retains its active time budget when paused.

The client requests a checkpoint every 4 seconds during an active run. It also
saves explicit transitions and pauses when the page becomes hidden or leaves.
A confirmed checkpoint contains the project revision, engine identity, tick,
remaining-budget information and manual switch inputs needed for replay.

Reopening a compatible checkpoint reconstructs the simulation from the saved
blueprint and deterministic inputs. An interrupted active run opens paused.
The user resumes explicitly. A saved victory is accepted only after replay
reaches the recorded winning tick. A changed design or incompatible checkpoint
does not produce a victory.

A project with a recorded incompatible mission or physics version remains
available for editing, history recovery and export. Simulation and checkpoint
restoration stay blocked until an explicit mission change selects current rules.
Legacy projects with no recorded mission version keep their unknown provenance.
Every mission run also checks the same fixed parts, inventory and connection
rules as online publication before restoring a checkpoint or awarding progress.

If the device cannot keep up, the local run pauses and reports the problem.
Resume continues from the retained tick. If a checkpoint cannot be saved, the
editor reports a run-save failure without replacing a newer design-save status.
Two tabs compare checkpoint stamps before writing.

The 4-second interval is a scheduling target. Browser suspension, process
termination and storage failures can delay persistence. Abrupt termination can
lose simulation progress since the last confirmed checkpoint. The saved
blueprint remains independently recoverable. Corrupt or incompatible runs
offer a clear restart or project-duplication path.

## Prepare the device for offline use

Open Kinetic online and wait for **Local projects are ready to reopen and run
offline**. This confirmation requires a complete static cache that matches the
currently loaded page build.

The build creates a versioned service worker cache for the Kinetic page and its
static assets. The build rejects an asset set larger than 32 MB. Asset requests
omit credentials. Room connections, membership requests and personal progress
are not cached as public assets.

An offline local-project address reopens the cached editor. Its projects and
practice results come from this browser's IndexedDB. Publishing a private copy
requires a connection. If an update is pending, close Kinetic tabs and reopen
online so the page and cache use the same build.

Offline reopening requires service worker support in a secure browser context.
An incomplete or evicted cache cannot support a cold offline start. The offline
status reports that condition; exported files remain the portable backup.

## Progress backup and transfer

Open **Progress backups** to export completion history and campaign result
notes. Import a file, review its mission and result counts, then choose
**Confirm progress import**. Cancel leaves the imported preview unapplied.

Completion history merges by mission and revision. Imported history remains
personal and unverified. Authenticated room credits retain the mission identities
returned by the room service. Importing a file cannot manufacture that credit.
Legacy completion IDs keep their history without receiving invented revisions.

Result notes preserve attempts, hints and best placed-part counts. Local results
also record elapsed time and used inventory. Fewer placed parts rank first;
elapsed time breaks ties. The selected inventory and elapsed time stay attached
to the same result and mission version. Historical revisions remain separate.

Repeated imports merge idempotently. Attempts and hints use the larger saved
count. Better results are selected only within a matching version. A durable
journal keeps an interrupted import available under **Recover interrupted
import**. Confirm the pending file again to finish the merge.

Imports and local progress deletion share one browser Web Lock. This coordinates
their writes across the separate progress databases and other tabs. The journal
still provides crash recovery. A browser without Web Locks can import using the
journal, but the app refuses destructive progress clearing before writing.
Update that browser before retrying the clear action.

**Clear progress on this device** requires confirmation. It removes local
completion history and result notes. Projects and server room progress remain.
Earned room credits can return when that room is reopened.

## Sync progress through a guest profile

A signed-in guest profile syncs personal progress between devices. Open the
guest profile panel; it syncs when it opens and after new local progress, at
most once every 30 seconds. **Sync personal progress now** starts a sync at once.

A sync sends this device's completion history and result notes, the same fields
as a progress file. The profile merges them by mission version and keeps the
better result, then returns the merged copy. The device merges that copy through
the same interrupted-import journal as a file import. Synced progress stays
personal and unverified. It never adds verified room credit.

The profile stores at most 1,000 completed missions and 1,000 result notes in
1 MiB. Larger progress reports that it cannot sync; export a file instead. The
profile writes only when the merge changes its copy. Deleting the guest profile
removes the synced copy with the rest of the profile. Device progress stays.

## Leaving and returning to the app

Kinetic treats a hidden tab, a closed or frozen page and a paused Android or
iOS app as the same exit. A running local attempt pauses and saves its
checkpoint. Saved edits are already committed, so the exit does not wait for a
save. Returning to the page or app refreshes local projects and reconnects a
dropped room connection without a reload. Physical-device suspend and
termination behaviour still needs acceptance on real devices.

## Portable file limits and privacy

| File           | Contents                                                                                   | Limits                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Blueprint JSON | Name, saved time, mission ID, validated design and optional source project/mission version | 256 KiB; the existing part, link and mission validation rules apply.                                   |
| Progress JSON  | Completion versions and personal result summaries                                          | 5 MiB; up to 10,000 completion entries and 10,000 result records; up to 100 identities per completion. |

Both formats reconstruct an allowed set of fields. Room credentials, participant
IDs and command receipts are excluded. Blueprint files exclude live simulation
state and victory. Progress files exclude verification claims and room/run
receipt keys. Malformed JSON, unsupported versions and inconsistent results
fail validation before application.

A project export includes its source project ID; an import creates a new local
identity. Where recorded, the mission metadata includes the mission revision
and solver version. A file with explicitly incompatible versions is rejected
before preview or saving; keep the file and use its matching Kinetic version
to recover it. Older files without this metadata remain readable without
receiving an inferred revision. Stored historical metadata remains exportable.
These identifiers describe the design's origin and do not establish victory
or verified progress.

Local projects and progress belong to the current browser profile and origin.
Browser cleanup, private browsing, device storage pressure or uninstalling can
remove them. Keeping exported copies is the supported transfer path. Kinetic
does not provide account-based cross-device progress sync in this release.

Automated tests cover migrations, conflicting tabs, quota failures, corrupt
records, revision restore, deterministic run recovery and portable-file merges.
Browser checks exercise the visible project and progress controls. These checks
do not establish behavior on every physical device or during every browser's
storage-eviction policy. Release evidence belongs in the
[Kinetic status ledger](../../../specs/kinetic-studio/08-status.md).

Spec: [Kinetic persistent progress](../../../specs/kinetic-studio/10-persistent-progress.md).
