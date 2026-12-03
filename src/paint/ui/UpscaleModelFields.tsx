export function UpscaleModelFields() {
  return (
    <>
      <label>
        Model
        <select id="upscaleModel" defaultValue="photo">
          <option value="photo">Photo — Real-ESRGAN x4plus (high quality)</option>
          <option value="video">Video / artwork — AnimeVideo v3</option>
          <option value="general">General — Real-ESRGAN v3 (fast)</option>
          <option id="seedvr2Option" value="seedvr2" hidden disabled>
            SeedVR2 3B (private ComfyUI, highest detail)
          </option>
        </select>
      </label>
      <label id="upscaleFactorField">
        Enlargement
        <select id="upscaleFactor" defaultValue="4">
          <option value="2">2×</option>
          <option value="4">4×</option>
        </select>
      </label>
    </>
  );
}

export function SeedVR2Fields() {
  return (
    <>
      <p id="seedvr2Availability" className="guide" hidden />
      <div id="seedvr2Settings" hidden>
        <label>
          Target short edge (px)
          <input id="seedvr2Resolution" type="number" min={16} max={4096} defaultValue="2560" />
        </label>
        <label>
          Maximum long edge (px)
          <input id="seedvr2Maximum" type="number" min={16} max={4096} defaultValue="4096" />
        </label>
        <label className="check">
          <input id="seedvr2Half" type="checkbox" defaultChecked /> Pre-resize to 50% with Lanczos (reference workflow)
        </label>
        <p className="guide">
          Uses your ComfyUI SeedVR2 3B Q4_K_M and VAE. The image is sent to your configured ComfyUI instance.
          Transparency is restored from the original image after SeedVR2 processing.
        </p>
      </div>
    </>
  );
}
