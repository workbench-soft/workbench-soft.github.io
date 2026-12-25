# Paint texture repair

Local repair (texture) fills the selected area with an intact patch of the same
picture. The code is in `src/paint/engine/inpaint-donor*.ts` and runs in the
repair worker.

## How a patch is picked

- **Search** it tries up to 12,000 places in the area around the selection,
  then each place next to the best one.
- **Ring** the patch has to match a 2 to 8 px ring around the selection.
- **Inside** the average colors inside the patch have to match the smooth
  repair of the selection. This keeps out an object whose surroundings match.
- **Strong pattern** a ring that fits almost exactly wins, so stripes and tiles
  come back exactly.
- **No match** the smooth repair runs instead.

## Defect fixed on 2026-12-25

The search tried 8 directions at a few distances and compared the ring only. On
a NASA portrait it copied teeth onto the cheek. The table compares both on 240
random holes of 10 to 40 px in 6 licensed photos.

| Measure                                     | Before | Now    |
| ------------------------------------------- | ------ | ------ |
| Mean error of the coarse colors, levels     | 8.40   | 7.25   |
| Repairs much worse than the smooth repair   | 16     | 1      |
| Repairs that fall back to the smooth repair | 53     | 64     |
| Regular patterns restored exactly, of 84    | 84     | 84     |
| Time for a 256 px hole in 1024 x 1024 px    | 54 ms  | 120 ms |

- **Coarse colors** averages over 5 x 5 px, so grain doesn't count.
- **Much worse** an error over 1.5 times that of the smooth repair plus 4 levels.
- **Where** Node 22 on Windows 11, at the size the editor sends to the worker.

## Limits

- **Rough surfaces** a cliff with strong contrast often has no close match, so
  the repair is smooth and visible.
- **Edges** a patch across the edge of an object rarely continues its lines.
