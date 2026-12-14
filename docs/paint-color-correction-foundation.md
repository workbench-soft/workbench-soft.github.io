# Paint P25 color correction — first implementation slice

Status: basic engine merged and main CI passed; not final P25 acceptance. This document scopes the
shared engine primitives without claiming that a shipped UI or complete professional
workflow exists. See P25.1–P25.10 in the canonical Paint delivery register.

## Versioned basic parameter contract

The first version has 11 independently editable basic settings, a version number and
strength. Exposure is in EV and ranges from -5 to +5; brightness, contrast, highlights,
shadows, whites, blacks, temperature, tint, saturation and vibrance range -100 to +100.
Strength ranges 0–100%. Every basic slider's neutral value is zero. Unknown fields,
missing fields, unknown versions, non-finite values and out-of-range inputs fail closed.
Settings are cloned on validation; previews never mutate a caller's settings.

## Deterministic sRGB rendering

The pipeline decodes sRGB to linear RGB, applies exposure (multiplication by 2^EV),
contrast around linear 0.18 with slope (1 + 0.007 * setting), brightness with
0.0018 linear units per point, and bounded smoothstep-weighted shadow/highlight/
black/white offsets. Relative white balance uses temperature red/blue gains of
+/-0.0015 per point and green tint gain of 0.0012 per point, followed by linear
luminance-based saturation (0.008 per point) and vibrance (0.006 per point,
attenuated for already-saturated RGB). These are documented relative controls,
not calibrated camera-temperature Kelvin or HDR processing.

Strength and optional single-channel feather-mask coverage interpolate in linear
light against the original RGB. Final sRGB output is clamped and quantized once.
Input pixels, alpha and fully transparent hidden RGB remain untouched. Preview must
read the unmodified source every time, not its previous 8-bit result. An optional
distinct output buffer supports reuse; source/output aliasing is refused. The
working core assumes sRGB. The [advanced recipe engine](paint-color-correction-advanced.md)
adds curves, levels, HSL and grading. Other profiles, scopes and calibrated
managed-color output remain outstanding.

## Conservative offline Auto contract

Analysis visits at most 16,384 source pixels, weighted by alpha and selection
coverage. Small inputs are examined exhaustively; larger inputs use one sample
from each disjoint stratum with a fixed-seed deterministic jitter. This avoids
the periodic blind spots of a fixed stride while preserving repeatability. A
256-bin linear-luminance histogram estimates 10/50/90/99 percentiles and
near-neutral channel balance. Flat/empty and intentional low-key
samples produce no speculative exposure lift. Adjustments are conservative and
bounded (Auto exposure within +/-0.8 EV, white balance and tonal deltas smaller).
Positive Auto exposure is further limited by the coverage-weighted 99th
percentile of the brightest RGB channel, not luminance alone. The gain is
rounded down to the displayed 0.1 EV step with a 3% linear-light headroom
reserve. This protects bright colored detail from unnecessary exposure lift;
it is a sampled heuristic, not a guarantee against all clipping or subsequent
manual adjustments. Explicitly locked exposure is preserved. In addition, the
brightest sampled channel below 255 limits positive exposure using the same
reserve and EV step. This protects rare highlights and remaining color detail
in partly clipped pixels, even when the weighted percentile misses them. A
single sampled bright channel can therefore suppress an otherwise useful lift;
manual exposure remains available. With nonzero locked basic adjustments,
positive automatic exposure also checks the same sampled pixels through the
basic renderer against the effective tonal recipe without exposure. Unsafe
gains are reduced to half or quarter at the displayed EV step, or omitted.
Samples excluded by alpha or the selection
mask do not constrain this guard. It does not promise clipping-free output from
all combined controls or unsampled pixels.

Global white balance now requires agreement among near-neutral samples on each
axis separately: a linear-light cast outside the ±0.008 deadband must have
at least 75% of the neutral coverage weight in the mean cast's direction.
Opposing and neutral samples reduce confidence, so mixed lighting and isolated
casts do not automatically tint the whole target. This uses the existing
deterministic alpha/mask-weighted sample pass; locked temperature and tint do
not generate a white-balance rationale. This is a conservative heuristic,
not a skin-tone classifier or independently validated photographic correction.

Auto temperature and tint solve 65% of the relative neutral-channel imbalance
in the existing manual gain units, bounded by the Auto limits. The same sample
pass retains each RGB channel's brightest value below 255. The proposal scales
positive color gains against that channel's sampled headroom after proposed
exposure and a conservative bound on shadow lift. A bright channel that only
loses gain does not suppress the other channels. This protects sampled detail,
not unsampled pixels or additional advanced/manual adjustments. When nonzero
basic controls are locked, the white-balance proposal also checks the same
sample through the actual basic renderer at full strength. It compares
against the effective tonal and locked recipe without the new color gain,
tries the original, half and quarter deltas and omits unsafe increments.
This preserves the locked values, avoids new sampled clipping, and leaves
ordinary unlocked Auto unchanged.

When bright detail limits a positive exposure proposal to zero, a scene with
an illuminated upper tonal range and dark shadows can still receive bounded
shadow recovery. Intentional low-key scenes and locked shadows remain protected.

The Auto producer and asynchronous reply admission share one explicit basic
control limit table: exposure ±0.8 EV in tenths, shadows 0–12, highlights
−18–0, temperature ±45, tint ±40, and vibrance either 0 or 5. Brightness ranges from −9 to 16,
contrast from 0 to 32, blacks from −20 to 36, whites from −55 to 20 and
saturation from −32 to 30. Auto measures color spread and the share of vivid
pixels in the target. It limits boosts on warm tones and skips flat fills.
It tests progressively smaller adjustments for clipping and checks the
combined changes against the full preview before accepting them. Locked manual controls retain their
valid original values, even outside these narrower Auto ranges. Locks are
checked before generating shadow, highlight and vibrance rationale.

The returned proposal contains only ordinary, editable basic parameters and
machine-readable rationale codes. Recompute from the underlying original, while
preserving explicitly locked parameters and prior strength. The same renderer
produces the exact same output from auto-generated or manually entered values.

Auto does not add vibrance when white-balance correction is proposed or at
least half of the admitted coverage is near-neutral. This conservative
heuristic avoids amplifying a cast or a neutral-dominated palette. Manual
vibrance and locked values are unaffected. See the
[rendered reference regressions](paint-color-correction-reference.md) for
before/after metrics through the actual renderer.

These heuristics are a foundation, not a validated professional aesthetic result:
portrait/skin-tone, mixed-light, highlight detail, wide-gamut and GPU quality
must be tested and refined with real reference photographs before claiming P25.4.

## Verification and next integration

Permanent 100-physical-line feature guards cover all new engine and test modules.
Five independent Vitest suites cover parameter admission, exact neutral pixels,
alpha/mask/reused buffers, offline Auto confidence and repeatability, and visible
signed changes. Repository CI runs the full formatter, strict type checks, Vitest suites and
browser/build workflows. The main-first policy requires verified main checks,
release evidence and deployment after the guarded merge, not a claim from an
unverified local smoke or optional branch check.

Next: a real React panel with manual sliders, preview/cancel/apply and changed
values; non-destructive layer and portable/recovery persistence; shared-room
authority/undo; advanced tool UI and scopes; responsive keyboard/screen reader checks;
real-device performance and professional reference-image acceptance.
