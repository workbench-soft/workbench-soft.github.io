# Paint room traffic

A room with 8 people stays inside its limits. A cursor move reaches the others
in 11.34 ms at p95, and a full room of 60 strokes reopens in about 0.5 seconds. The
check runs against a Worker on the same machine. It doesn't touch the staging or
live room service.

## What is measured

- **Cursor rate** 8 people move at once, each with a 128-point stroke preview.
  That is the longest preview the editor sends. Each person sends 20 messages
  per second for 10 seconds.
- **Flood** one client sends 1,000 messages as fast as 200 per second. The Worker
  relays a burst of 25, then 20 per second.
- **Strokes** 2 people draw 60 strokes of 600×40 pixels, 10 per second together.
  Each pixel has its own color, so the stroke is the largest of its size.
- **Repeated request** the sender repeats its last stroke, as after a lost answer.
  The room keeps one copy.
- **Replay** the Worker restarts 5 times with 15 strokes and 5 times with 60. Each
  time a client loads the room and must get the same document.

## Results

3 rooms on 2026-12-25. Machine: Windows 11 laptop, Intel Core Ultra 9 275HX, Node
24.24.0, other work running at the same time.

| Measurement                         | Samples | Median |     p95 | Highest | Limit     |
| ----------------------------------- | ------: | -----: | ------: | ------: | --------- |
| Cursor move to another person, ms   |  38,400 |   3.53 |   11.34 |  133.34 | p95 100   |
| Stroke to another person, ms        |     180 |  36.00 |  386.44 | 2377.74 | p95 1,000 |
| Repeated request to its answer, ms  |       6 |   7.05 |   13.44 |   13.44 | p95 1,000 |
| Load 15 strokes after a restart, ms |      15 | 134.01 |  168.37 |  168.37 | p95 2,000 |
| Load 60 strokes after a restart, ms |      15 | 528.70 | 1018.94 | 1018.94 | p95 2,000 |
| Rebuild the 60-stroke document, ms  |      15 |   6.86 |   32.38 |   32.38 | p95 250   |

| Traffic                              |             Measured | Limit                    |
| ------------------------------------ | -------------------: | ------------------------ |
| One cursor message                   |          3,312 bytes | 4,096 bytes              |
| Received per person, 8 people moving | 160.72 per s, 532 KB | 660 KB per second        |
| Cursor messages delivered            |                100 % | at least 95 %            |
| Flood messages relayed               |     193, 195 and 198 | 195, 197 and 200 allowed |
| Bytes sent for each byte of a stroke |                 1.35 | 1.4                      |
| Document with 60 strokes             |              5.82 MB | 8.39 MB in the Worker    |

- **Slow strokes** the Worker answers after the stroke is on disk, so a busy disk
  makes the highest values. In one earlier try an answer took over 5 seconds, and
  the measurement stopped. It now waits up to 30 seconds and records the time.
- **Own messages** the Worker also sends each cursor message back to its sender.
  The numbers include it.
- **Outside this check** the internet between people and Cloudflare, rooms with 32
  people, and phones.

## Run it

```sh
mise x -- pnpm --dir apps/paint install --frozen-lockfile
mise x -- node scripts/paint-perf-room.mjs
```

The `room-traffic` job of the
[performance workflow](../.github/workflows/paint-performance.yml) runs it on main
and fails when a value is over its limit.
