# Paint local repair

Local repair (smooth) spreads the colors around the selected area over it. Local
repair (texture) fills the area with an intact patch of the same picture. The
code of the second is in `src/paint/engine/inpaint-donor*.ts`. Both run in the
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

## Photo evidence

The [check](../scripts/paint-browser-repair-photos.mjs) runs on main in the
[picture workflow](../.github/workflows/paint-pictures.yml). It paints a magenta
square into a photo, selects it, repairs it in the editor and compares the
result with the photo before the damage. The 4 photos are public domain and pinned by
SHA-256 in the [manifest](../scripts/paint-browser-auto-photography-fixtures.mjs).

| Place, size of the square | One even color | Smooth | Texture | Detail kept by Texture |
| ------------------------- | -------------- | ------ | ------- | ---------------------- |
| Studio wall, 24 px        | 6.3            | 3.2    | 4.4     | 108%                   |
| Cheek, 12 px              | 14.7           | 5.7    | 7.9     | 145%                   |
| Evening sky, 32 px        | 1.5            | 0.8    | 1.0     | 104%                   |
| Cloud, 32 px              | 10.8           | 2.0    | 5.4     | 125%                   |
| Cliff, 24 px              | 21.1           | 14.3   | 14.3    | 5%                     |
| Forest, 24 px             | 11.8           | 10.8   | 14.4    | 75%                    |
| Wood, 24 px               | 6.9            | 4.9    | 6.5     | 100%                   |
| Cat fur, 20 px            | 29.0           | 12.8   | 12.8    | 16%                    |
| Edge of a rocket, 16 px   | 36.1           | 24.4   | 31.6    | 72%                    |

The middle columns are the mean error in levels of 0 to 255.

- **Outside** all 48,576 or more pixels around the square stay byte-exact, and
  Undo and Redo are exact.
- **Grain** Texture often has more error than Smooth, since its grain is real
  but not the same grain. In the forest it is worse than one even color.
- **Own look** wall, cheek, sky, cloud, forest and wood look untouched with the
  better method. The cliff has a visible soft spot, and the rocket loses part of
  its edge. This was the author's look, not an independent review.

## Limits

- **Rough surfaces** a cliff with strong contrast often has no close match, so
  the repair is smooth and visible.
- **Edges** a patch across the edge of an object rarely continues its lines.
