# Real neural upscale acceptance

P09/P20/P22: the [real neural upscale workflow](../.github/workflows/paint-upscale-real.yml)
uses each shipped model (General v3, AnimeVideo v3 and Photo x4plus) with the actual compiled
React editor, model/runtime downloads, cache and worker. No model, runtime or worker is mocked.

Each model processes a crop of a public domain NASA portrait (64×48 to 128×96) and a transparent synthetic
fixture (64×48 to 256×192), then the 11 pictures below. Runs before 2026-12-25 used a Penn-Fudan photo,
which has no clear license. The first run downloads and checks the pinned assets. The second reloads
the editor in the same browser context with non-loopback requests denied by Playwright, using cached
assets. The source project and undo/redo state must remain unchanged. The test independently
verifies the stored SHA-256 hashes and lengths of runtime assets and the model hash.

Artifacts preserve the exact photo fixture hash, browser version, provider/progress observations,
timings, reference, interpolation baseline and actual neural PNGs, with alpha error, MAE, RMSE and
PSNR. The reference is the original crop or authored illustration, resized to output dimensions.
Metrics compare RGB composited on white; alpha is compared with the original and has to be at least as close as pixel-centred
bilinear interpolation. Fully clear and solid areas have to stay exact. The MAE ≤45 and color range >40 bounds are provisional nondegeneracy sanity checks,
not a claim that the neural model universally beats interpolation. Review the actual outputs for
artifacts and record model-specific quality findings before final P09 acceptance.

This evidence excludes real GPU/VRAM exhaustion, large-image stress, SeedVR2, Gemini/Inpaint,
browser-wide network isolation and physical device acceptance. See the
[resource lifecycle evidence](paint-upscale-resources.md) for deterministic cleanup/fallback tests
and the [delivery register](paint-delivery-spec.md) for remaining mandatory requirements.

## Which models Paint offers (2026-12-25)

**Choice** Paint keeps 3 Real-ESRGAN models in the browser, with General v3 as
the default. SeedVR2 stays an option for people who run ComfyUI on their own PC.

|                                             | General v3 (default)                              | AnimeVideo v3                       | Photo x4plus               | SeedVR2 3B                                                         |
| ------------------------------------------- | ------------------------------------------------- | ----------------------------------- | -------------------------- | ------------------------------------------------------------------ |
| Use it for                                  | Any picture                                       | Drawings and frames of an animation | Rough texture, with a GPU  | Large results, with an NVIDIA GPU                                  |
| Structure on 6 photos, interpolation 0.79   | 0.80                                              | 0.80                                | 0.78                       | Not measured                                                       |
| Structure on 5 drawings, interpolation 0.86 | 0.97                                              | 0.96                                | 0.97                       | Not measured                                                       |
| 320×240 px to 1280×960 px on the CPU        | 10 s                                              | 6 s                                 | 15 of 35 tiles after 4 min | No CPU path in Paint                                               |
| Download                                    | 4.64 MB                                           | 2.38 MB                             | 63.95 MB                   | 2.00 GB and 0.50 GB for the VAE                                    |
| Peak memory of the browser                  | 569 MB at 1.2 MP, 884 MB at 8 MP, 2.1 GB at 24 MP | Not measured                        | Not measured               | Not measured, 8 GB of video memory or less with the settings below |
| License                                     | BSD-3-Clause                                      | BSD-3-Clause                        | BSD-3-Clause               | Apache-2.0                                                         |
| Runs on                                     | Each browser, WebGPU or CPU                       | Same                                | Same                       | ComfyUI on the same PC                                             |

- **Why General first** it is at least as good as Photo x4plus on each of the 6
  photos. On the CPU it is far faster. Photo x4plus was the default until now,
  so a person without a GPU waited minutes for no gain in structure.
- **How exact the times are** they come from the author's PC with other work
  running, so they show the gap and not a benchmark.
- **Why keep Photo x4plus** it adds the most detail on rough surfaces, such as
  0.79 of the cliff's detail against 0.50. Real-ESRGAN names it as its model for
  general images.
- **Why keep AnimeVideo v3** it is the smallest and fastest one, and nearly
  equals General v3 on drawings.
- **Why SeedVR2 stays outside the browser** the published 3B weights are 13.6 GB
  and the 7B ones 33.0 GB. We found no browser version of either.

### SeedVR2: what its authors state

Paint did not measure these numbers.

- **Quality** the [paper](https://arxiv.org/abs/2506.05301) gives the 3B model a
  PSNR of 21.9 to 25.6 dB and an SSIM of 0.60 to 0.78 on 4 video sets. Its 3
  experts preferred the 3B model to the 7B one by 16%.
- **Speed** 100 frames of 768×1344 px take 269 s with 3B and 299 s with 7B
  (Table 6). The text we read does not name the GPU.
- **Limits** the [model card](https://huggingface.co/ByteDance-Seed/SeedVR2-3B)
  warns of too much detail on a picture that is only slightly damaged, and of
  weak results on heavy damage.
- **Settings in Paint** the local launcher asks for the 3B model as Q4_K_M, moves
  16 blocks to main memory and works in tiles of 1024 px. Its result is up to
  4096 px on the long edge.
- **Node** the [ComfyUI node](https://github.com/numz/ComfyUI-SeedVR2_VideoUpscaler)
  is no longer maintained. ComfyUI has its own SeedVR2 nodes since 0.28.0, so a
  move to them is due when the old node stops working.

### Looked at and left out

- **Swin2SR** the [real-world 4x model](https://huggingface.co/caidas/swin2SR-realworld-sr-x4-64-bsrgan-psnr)
  is Apache-2.0 and has a 52.8 MB ONNX version. Paint did not measure it. It
  would be a second large model beside Photo x4plus.
- **Half precision** the 16-bit files of the 3 models halve the download, to
  2.3, 1.2 and 32.2 MB. They are 68 to 73 dB from the full ones by their model
  cards. General v3 is small already, so the gain is little.

### Not measured

- Any model on a separate NVIDIA or AMD card, and the video memory it takes.
- SeedVR2 itself, since no check calls a private host.
- The opinion of an independent reviewer.

### On the graphics card of a laptop (2026-12-25)

Chrome 159 on Windows 11 with the built-in Intel graphics of a Core Ultra 9
275HX. Each time is one full run in the editor with a saved model, 4 times
larger, while other work ran on the PC.

| Picture     | Result       | General v3 | AnimeVideo v3 | Photo x4plus |
| ----------- | ------------ | ---------- | ------------- | ------------ |
| 320×240 px  | 1280×960 px  | 4.0 s      | 2.4 s         | 42.8 s       |
| 640×480 px  | 2560×1920 px | 26.3 s     | 16.2 s        | Not run      |
| 1024×768 px | 4096×3072 px | 71.3 s     | 30.5 s        | Not run      |

- **Spread** 2 earlier passes gave 4.4 and 6.0 s, 26.3 and 33.4 s, and 35.0 and
  59.1 s for General v3. The other work on the PC explains it, as a guess.
- **Which card** this laptop also has an RTX 5090. Chrome took the Intel one,
  even when a page asked for the fast card. In Windows a person can pick it for
  Chrome under Settings, System, Display, Graphics, "High performance".
- **Run it** `PAINT_UPSCALE_EVIDENCE=<folder> node scripts/paint-upscale-gpu.mjs`.
  `PAINT_UPSCALE_FAST_CARD=1` asks Chrome for the fast card and adds its memory
  use. That run is open: another program held 23 of the 24 GB.

**Sources** licenses and sizes come from the model cards of
[General v3](https://huggingface.co/skillsafe-ai/realesr-general-x4v3),
[AnimeVideo v3](https://huggingface.co/skillsafe-ai/realesr-animevideov3),
[Photo x4plus](https://huggingface.co/skillsafe-ai/realesrgan-x4plus) and
[Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN). Structure comes from the
table below, and memory from the main runs further down.

## Photos and drawings with a true original (2026-12-25)

A picture that is enlarged and compared with a resized copy of itself favors
interpolation. So each picture here starts as a crop of at least 384×256 px, is
reduced to 96×64 px and is enlarged 4 times in the editor. The result is
compared with the crop.

Each cell has the structure (SSIM on brightness, 1 is equal) and the fine detail
as a share of the original.

| Picture                             | Interpolation | General v3 | AnimeVideo v3 | Photo x4plus |
| ----------------------------------- | ------------- | ---------- | ------------- | ------------ |
| Face                                | 0.88, 0.40    | 0.87, 0.54 | 0.86, 0.52    | 0.86, 0.63   |
| Mission patch with text             | 0.79, 0.44    | 0.82, 0.87 | 0.83, 0.70    | 0.82, 0.89   |
| Cliff                               | 0.58, 0.28    | 0.62, 0.50 | 0.62, 0.36    | 0.54, 0.79   |
| Cat                                 | 0.76, 0.36    | 0.77, 0.49 | 0.75, 0.45    | 0.74, 0.71   |
| Coffee cup                          | 0.82, 0.43    | 0.85, 0.64 | 0.84, 0.60    | 0.85, 0.63   |
| Rocket                              | 0.88, 0.24    | 0.88, 0.53 | 0.88, 0.43    | 0.85, 0.83   |
| Line drawing of a horse             | 0.84, 0.98    | 0.98, 1.01 | 0.96, 1.07    | 0.96, 1.01   |
| Line drawing of a bee               | 0.86, 0.96    | 0.98, 1.01 | 0.96, 1.08    | 0.97, 1.02   |
| Line drawing of an owl, transparent | 0.88, 0.94    | 0.98, 1.01 | 0.97, 1.03    | 0.98, 1.02   |
| Color butterfly, transparent        | 0.84, 0.98    | 0.96, 1.15 | 0.95, 1.11    | 0.96, 1.14   |
| Color owl, transparent              | 0.89, 0.94    | 0.97, 1.21 | 0.97, 1.13    | 0.97, 1.15   |

- **Drawings** each model beats interpolation. On white paper General v3 gives
  the best line drawings, 0.98 against 0.84 to 0.86.
- **Photos** the models add detail, but it is partly invented. Structure is
  better on the patch and the coffee cup with each model, and worse on the face.
- **PSNR** interpolation wins it on the face, the cat and the rocket with each
  model. PSNR prefers a blur to detail in a slightly wrong place.
- **Time** 96×64 px takes about 1 s with General v3 and AnimeVideo v3 and 17 to
  27 s with Photo x4plus, on the CPU of the author's PC.
- **Own look** faces and the cat look sharp and a little painted. The letters on
  the patch turn into signs that can't be read. This was the author's look.

**Gate** each model has to add more detail than interpolation. On a drawing its
structure has to be better too. On a photo it may be up to 0.06 lower.

**Sources** 5 public domain photos from the
[manifest](../scripts/paint-browser-auto-photography-fixtures.mjs), and 5
drawings of [OpenMoji](https://openmoji.org) 15.0.0, CC BY-SA 4.0. Each file is
pinned by SHA-256. The larger General v3 cases now compare with real crops of
the 6204×7755 px portrait too: 1280×960, 4000×2000 and 6000×4000 px passed.

**Outline** the model also enlarges the transparency of a picture, as a gray
picture of its own. Until 2026-12-25 it was only interpolated, so a line drawing
without paper stayed blurry. The mean error of the owl's outline fell from 9.2
to 1.5 levels with General v3. Clear and solid areas stay exact. A tile with an
outline takes 2 runs of the model, and any other tile takes 1.

## First executed results (2026-12-05)

All six inference cases passed at revision `78e92e7` in [workflow 47496309320](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47496309320). The [recorded measurements](evidence/paint-upscale-real.json) preserve the actual job results. All three models fell back from GPU attempts to CPU on this runner; this is not physical GPU evidence. The synthetic image had higher PSNR with interpolation than any neural model. These checks prove execution and basic fidelity, not superiority or general professional quality. The PNG comparisons are available in the workflow artifacts for visual assessment. No P09 acceptance gate is waived.

The workflow also runs on matching pushes to `main`; optional pull request runs follow
`CHECKS_ON_BRANCHES`. Manual dispatch remains available. Main results and publication
are separate from the previously recorded six-case evidence.

## Actual output review and larger cached inference gate

Visual review of the PNG artifacts from workflow 47496309320 (General 15922183855, AnimeVideo 15922173975, Photo 15922373579), displayed at identical nearest-neighbor zoom against reference and interpolation:

- Photo crop: General and Photo produce sharper building and clothing edges, but exaggerate contrast and invent or smooth small textures. AnimeVideo is softer and has the highest neural PSNR in this one crop (24.07 dB versus interpolation 23.75 dB); that is not a general model ranking.
- Transparent illustration: all three neural outputs sharpen the thin white lines but introduce edge/color halos, especially at the overlapping rectangles. Interpolation preserves the reference more closely by PSNR (24.34 dB versus 23.07–23.59 dB). Alpha error remains within the existing one-unit gate.
- This is a limited artifact review, not independent professional acceptance. Keep interpolation available and avoid claiming any model is universally superior.

The additional General v3 case runs with cached assets and non-loopback requests denied: 320×240 input, 1280×960 output (1,228,800 pixels). It requires completion of more than one real inference tile, records provider/status, actual PNGs, fidelity, alpha and end-to-end time, and verifies unchanged source document/history. It samples Chromium process proportional set size at approximately 500 ms intervals without forcing GC during inference; baseline and final samples also record JS heap and DOM after GC. Report incomplete process samples explicitly. Sampled peak PSS is not an exact peak allocation or a GPU VRAM measurement. The 8M-pixel maximum, real GPU/OOM, cross-device and SeedVR2 requirements remain open. Record results from the exact main run; no success is implied by adding this case.

### Full-resolution evidence correction

[Main run 47644956992](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47644956992) completed all six small cases and all 12 actual CPU tiles in the larger General case. The larger test then failed because it treated the deliberately 768-pixel-bounded display canvas as the full-size output. The sampled process PSS peak was 585,450,496 bytes (35 complete samples; before 390,439,936, after 288,982,016). This is diagnostic evidence only, not a passing larger case. The corrected test independently checks the bounded preview dimensions and obtains the actual full-resolution PNG through Save PNG. It validates the filename and decoded dimensions, preserves the original downloaded bytes and calculates fidelity and alpha against those pixels rather than a resized display preview. No preview cap or quality threshold is relaxed.

### Verified intermediate result and editable-limit extension

[Main run 47648315002](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47648315002), revision `9e4fc546d3e7ac13666f82df896d16d70fa4044f` (#965), passed all seven real cases, including the full-resolution General v3 PNG at 1280×960, with external requests denied and an independently capped 768×576 preview. Inference took 17,553.12 ms, CPU completed 12/12 tiles, alpha error was 0, neural MAE 10.7344 and PSNR 23.6994 dB versus interpolation MAE 6.2997 and PSNR 28.3632 dB. Observed PSS: 266,723,328 bytes before, 569,470,976 sampled peak, 313,229,312 after, 38 complete samples. Both attempted GPU paths failed on the hosted runner. These results prove intermediate-scale inference and full-resolution export, not professional superiority, leak-free repeated sessions or physical GPU support.

The next General v3 case uses cached 1000×500 input → 4000×2000 (8 MP), the editable-canvas boundary. In addition to the previous exact export and alpha/fidelity checks, it explicitly applies the real result through Open as new image, compares every applied pixel against the downloaded PNG in bounded stripes, then verifies Undo restores the original source and that Redo remains available. Save, apply and undo durations are recorded independently of time to preview. The memory sampling interval covers fixture opening, inference, export, analysis, application and undo; retained history at the final sample is expected. The full 24 MP export-only boundary is separate. The new case is unverified until its main workflow completes.

### Verified 8 MP editable boundary

[Main run 47648599469](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47648599469), revision `05a49c3aa40246408a595b94831988ef0ba0b76b` (#966), completed all eight real cases. General v3 completed 66 CPU tiles at 4000×2000, with two unsuccessful GPU attempts and no model/runtime downloads after the cached restart. Time to result: 72,179.38 ms; PNG save: 878.42 ms; metric calculation: 3,998.04 ms; application: 120.43 ms; Undo: 142.24 ms. All 8,000,000 applied RGBA pixels matched the actual exported PNG; Undo restored the original and Redo was available. Alpha error 0. Neural MAE 9.4504, PSNR 24.2557 dB; interpolation MAE 2.0271, PSNR 38.3756 dB. The reference was resized from a smaller source photograph, so this comparison favors preservation of that interpolated reference rather than perceptual detail restoration. Observed process PSS: 318,396,416 bytes before, 883,510,272 sampled peak, 728,288,256 after application and undo, 156 complete samples. The final reading includes retained history. It is not a GPU VRAM measurement or proof of leak freedom. 24 MP export-only inference, physical GPU and actual provider quality remain open.

### 24 MP export-only acceptance

The General v3 cached case processes 1500×1000 to 6000×4000, exactly 24 MP. It uses the same real Worker, full-resolution PNG decoding, fidelity and alpha checks as the earlier cases. The preview remains capped at 768 pixels on its longest side. Open as new image must be hidden, and export and close must preserve the source document and history. The inference timeout for this case is 480 seconds; existing thresholds and smaller-case timeouts remain unchanged. Process memory samples cover the fixture, inference, PNG export and metric calculations, not GPU memory alone. A passing run will establish the hosted export boundary, not physical GPU or independent photographic acceptance.

[Main run 48028353948, General v3 rerun](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48028353948/job/147349130209) at `e5516ec86334443d59fa368c756f75e416e79b5a` passed the new 24 MP case and all earlier General cases. The matrix also passed Video and Photo. General completed 176/176 actual CPU tiles after two unsuccessful hosted GPU attempts. Result time 213,837.14 ms; PNG save 2,354.16 ms; metric calculation 9,907.77 ms. The 768×512 preview and 6000×4000 decoded PNG passed, with alpha error 0 and unchanged source/history after close. The apply action remained hidden. Neural MAE 7.7691 and PSNR 25.4220 dB; interpolated reference baseline MAE 1.3929 and PSNR 42.5044 dB. This resized source fixture favors fidelity to interpolation, not perceptual detail quality. Observed browser PSS: 737,298,432 bytes before, 2,120,538,112 sampled peak, 1,134,512,128 after, 433 complete samples. This includes the earlier session history and metric work, not a GPU memory inventory or a leak measurement. Physical GPU/OOM, actual provider and independent quality acceptance remain open. [Pages 48028353861](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48028353861) deployed the tested revision after 2,990 passing tests. [Production smoke 48028751242](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48028751242) completed Chromium, Firefox and WebKit; it does not run real inference.

### Cached inference cancellation and restart

The 320×240 General v3 case cancels through the keyboard after a real worker reports completed
tiles with more still pending. The test requires the worker to close, the dialog to dismiss and
focus to return to the Upscale button. The canvas, layers and history are checked against their
pre-inference state. Restart uses the same open project and verified offline cache, then completes
the existing 1280×960 preview, PNG and fidelity checks. Its evidence records the last observed
in-flight tile status and time to worker closure. Physical accelerator cancellation and VRAM
recovery still require device testing.
