# Kinetic independent campaign playtest

> The owner dropped this requirement on 2026-12-25: no other people will take
> part. No session was run. The guide stays for anyone who wants to run one.

W05/C02 requires at least five people unfamiliar with the implementation for
each chapter. A person may test several chapters. Keep participant aliases
anonymous; do not record names, email addresses or account tokens. The same
participant cannot be counted twice toward a chapter's minimum.

## Run the sessions

1. Record the exact deployed Git commit SHA and use that build throughout the
   report. Do not combine results from different releases.
2. Open the campaign browser and start with the chapter's first mission. Do
   not show the reference solutions or implementation to participants.
3. Ask the participant to explain the visible objective before their first
   run. Observe whether they understand the goal, useful controls and allowed
   parts. Record confusion in the abandonment note when it prevents progress.
4. Record attempts, highest hint revealed, completion, elapsed whole seconds
   and any assistance beyond the built-in hints. Count abandoned or skipped
   missions as incomplete, with an explanatory note. Record every selected
   mission in the chapter, including later missions skipped after abandonment.
5. Check that Retry retains the design, a saved checkpoint restores it, and
   search/filter/navigation remain understandable. Ask what surprised or
   frustrated the participant; retain concrete observations in the review.

The report needs five independent observations per selected mission. Tutorial
missions marked Foundation target at least 80% completion without hints or
facilitator assistance. Other difficulty targets require review of completion
rate, attempts, hints and dropout points; there is no automatic claim that a
harder mission is balanced just because its physics test passes.

## Record the evidence

Create a JSON array containing one session object per participant and chapter.
Replace the illustrative values below with actual observations. The example
is a format illustration, not completed playtest evidence.

```json
[
  {
    "schemaVersion": 1,
    "releaseSha": "the exact 40-character deployed Git commit SHA",
    "participant": "participant-01",
    "unfamiliarWithImplementation": true,
    "chapter": 4,
    "observations": [
      {
        "missionId": -2,
        "attempts": 2,
        "highestHint": 0,
        "completed": true,
        "assisted": false,
        "elapsedSeconds": 180
      }
    ]
  }
]
```

`highestHint` is 0–3. An incomplete observation requires `abandonedAt`, a short
description of the stage or misunderstanding that caused the stop. For a
mission skipped after abandoning the chapter, use zero attempts and record
that reason. Include successful missions in the denominator even when hints
or facilitator help were needed; assistance does not count as unaided success.

From `apps/games`, run:

```sh
pnpm report:kinetic-playtest /absolute/path/to/anonymous-session-records.json
```

The command prints the tested release SHA, per-chapter participant and mission
coverage, completion rates, median attempts and time, hint usage and dropout
notes. It returns a nonzero exit code while coverage or the tutorial threshold
is incomplete. It rejects duplicate participant/chapter sessions, mixed
release SHAs, implementation-familiar participants, wrong-chapter mission IDs
and incomplete observations without a dropout note.

An empty report remains incomplete. Automated/simulated participants cannot
satisfy this gate. Store real results with the acceptance evidence, review
each chapter, and update `specs/kinetic-studio/08-status.md` and issue #383 only
after the observed problems have been resolved and rechecked.
