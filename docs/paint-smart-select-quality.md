# Paint Smart select quality

P06.1 and P06.3 of the [delivery specification](paint-delivery-spec.md), item
Q01 of the [remaining work](../specs/paint-remaining-work.md). Smart select has
a Fast mode for text, logos and line art, and an AI mode for photos.

## Fast mode: drawings with separate strokes

Fast mode has to take a whole drawing from one click, even when its strokes
don't touch. The test drawings are 10 animals of
[OpenMoji 15.0.0](https://github.com/hfg-gmuend/openmoji/tree/15.0.0/black/svg),
CC BY-SA 4.0, next to a second animal that must stay out.

One click was made on each 97th pixel of the ink, 646 clicks on black ink and
646 on white. A click passes when the selection and the drawing overlap by 90%
or more (shared area divided by joint area).

| Version | Clicks that select the whole drawing |
| ------- | ------------------------------------ |
| Before  | 1,142 of 1,292                       |
| After   | 1,292 of 1,292                       |

- **Crossing strokes** the area around such a click holds more ink than paper.
  Paint took the ink for the paper, then failed or selected a gap.
- **Legs of an animal** two strokes side by side looked like a word, so the
  rest of the animal was left out.
- **Thick letters and buttons** a click in the middle of a thick letter or on a
  small panel gave "No clear foreground found". It now selects that shape.
- **Text** 2,840 clicks on 12 lines of text gave the same pixels before and
  after.

A drawing in several flat colors stays a limit of Fast mode. It selects the
color under the click and its neighbors of the same color.

## AI mode: which mask a click takes

For one click the model returns 3 masks with a score each, often a part and the
whole object. Paint takes the best score. It takes a larger mask that contains
the best one when its score is at most 0.2 lower. The limit was 0.025.

The limit was tuned on 150 photos of
[COCO 2017](https://cocodataset.org/#termsofuse) val, up to 3 per category,
with the outline that COCO people drew. The click is the point farthest from
the edge of that outline. Overlap is shared area divided by joint area.

| Largest score gap | Mean overlap | Photos at 0.5 or more |
| ----------------- | ------------ | --------------------- |
| 0.025, before     | 0.501        | 81 of 150             |
| 0.1               | 0.531        | 88 of 150             |
| 0.2, now          | 0.582        | 98 of 150             |
| 0.3               | 0.593        | 100 of 150            |
| Best of the 3     | 0.702        | 121 of 150            |

- **Stable** the gain is the same in both halves of the photos: 0.474 to 0.566
  and 0.529 to 0.597.
- **Why not 0.3** it adds 0.011 and takes masks the model is less sure of.
- **Limit of one click** no choice of mask passes 121 of 150. Add and Subtract
  correct a miss.
