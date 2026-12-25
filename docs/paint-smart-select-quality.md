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

## The check on main

The [real AI workflow](../.github/workflows/paint-ai-real.yml) runs on each push
to main that changes Smart select. It clicks once in each of the 10 drawings in
Fast mode, and once in each of 12 photos with the shipped model.

- **Drawings** each overlap has to be 0.95 or more. The lowest is 0.995.
- **Photos** each overlap has to be 0.5 or more, except for 2 known misses. The
  mean of all 12 has to be 0.65 or more. It is 0.70.
- **Choice of photos** the first COCO val photo of each category that holds one
  such object, covers 8% to 50% of the photo, and was still CC BY 2.0 on Flickr
  on 2026-12-25. No photo was dropped for its result.
- **Penn-Fudan** the 2 photos of the older check are gone from it, since their
  authors keep the copyright and give no license. They still score 0.92 and 0.86.

| Photo                                                                         | Author                       | Overlap |
| ----------------------------------------------------------------------------- | ---------------------------- | ------- |
| [person](https://www.flickr.com/photos/nickwebb/6795644157/)                  | Nick Webb                    | 0.69    |
| [cat](https://www.flickr.com/photos/81564552@N00/1432440864/)                 | AKX_                         | 0.84    |
| [dog](https://www.flickr.com/photos/dharrels/4228514131/)                     | Dan Harrelson                | 0.89    |
| [bird](https://www.flickr.com/photos/36302473@N03/9470927378/)                | Princess Ruto                | 0.88    |
| [horse](https://www.flickr.com/photos/rickmccharles/9272204163/)              | Rick McCharles               | 0.15    |
| [elephant](https://www.flickr.com/photos/rollercoasterphilosophy/6977687239/) | Jeremy Thompson              | 0.497   |
| [airplane](https://www.flickr.com/photos/desrosiersphotoimagery/6872556356/)  | Brian Desrosiers Photography | 0.73    |
| [bus](https://www.flickr.com/photos/sgtransport/8134254727/)                  | sgtransport                  | 0.77    |
| [motorcycle](https://www.flickr.com/photos/ubrayj02/3323418866/)              | ubrayj02                     | 0.81    |
| [teddy bear](https://www.flickr.com/photos/grahamstanley/67531548/)           | grahamstanley                | 0.60    |
| [clock](https://www.flickr.com/photos/ell-r-brown/7178592902/)                | ell-r-brown                  | 0.98    |
| [boat](https://www.flickr.com/photos/celesteh/5946397184/)                    | Charles Hutchins             | 0.56    |

Own look at the masks, not an independent review:

- **Horse** a click on the blanket selects the blanket. A saddle and a rider
  cover the rest of the horse.
- **Elephant** the mask holds the elephant and the rock in front of it.
- **Teddy bear and boat** the mask spills onto the desk and the pier.
- **Person and motorcycle** the mask follows the outline.
