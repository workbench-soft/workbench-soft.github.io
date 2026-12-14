const key = 'kinetic-resume-soundtrack';

export function keepSoundtrackOnNavigation() {
  try {
    sessionStorage.setItem(key, String(Date.now() + 10_000));
  } catch {
    // Playback can still resume on the first gesture on the next page.
  }
}

export function shouldResumeSoundtrack() {
  try {
    const deadline = Number(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    return deadline > Date.now();
  } catch {
    return false;
  }
}
