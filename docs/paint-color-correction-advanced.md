# Paint P25 advanced correction engine

Version 2 extends the version-one basic settings with strictly validated curves,
levels, an eight-band HSL mixer and four grading wheels. Version-one recipes
remain valid, and upgrading to neutral advanced controls preserves their output.
The same raster entry point accepts either recipe. This is engine functionality,
not a released editing panel or a claim of professional photographic acceptance.

- Curves: normalized linear-light inputs and outputs, two to 32 control points,
  fixed input endpoints at zero and one, strictly increasing input coordinates,
  piecewise linear interpolation. Master RGB curve runs before individual RGB
  curves. The identity curve bypasses evaluation.
- Levels: normalized linear-light input and output black/white, gamma 0.1–10,
  strictly ordered input endpoints, ordered output endpoints. Apply input range,
  gamma exponent 1/gamma, and output range before curves.
- HSL mixer: eight named hue centers (0, 30, 60, 120, 180, 240, 275, 315 degrees).
  Neighboring controls interpolate around the hue circle. Hue shifts are
  ±180 degrees, saturation and lightness are ±100. HSL uses continuous sRGB
  values; achromatic pixels are unaffected. Conversion is not an 8-bit roundtrip.
- Grading: shadows, midtones, highlights and global hue (0–360), saturation
  (0–100), and luminance (±100). Balance shifts the tonal pivot; blending widens
  transitions. The tint adds a zero-luminance opponent RGB offset in linear light.
  Zero saturation and luminance are identity regardless of hue.
- Pipeline order: basic adjustments → levels → master curve → RGB curves →
  color mixer → color grading → original-relative strength/mask interpolation →
  final gamut clamp and quantization. Alpha and original pixels remain unchanged.
  Advanced stages are compiled once for the render and neutral stages skipped.
- Auto recomputes basic controls from the original source and preserves advanced
  manual controls and locked basic controls; both use the same renderer.
  Version-two values remain editable after returning a non-destructive recipe.

Current constraints: the engine is sRGB-only and synchronous; no claim of
measured device latency, full managed-color support, advanced panel, scope presentation,
project/room storage or real photographic quality. Preview cancellation and
worker integration are still mandatory. P25.3 and P25.7 remain partial.

See [scopes and white balance](paint-color-correction-scopes.md) for the
separate exact pixel-analysis and parameter-comparison engine.
