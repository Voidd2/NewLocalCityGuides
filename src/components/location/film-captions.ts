// A browser may finish loading WebVTT with zero usable cues. In that case
// let the visitor retry the track while the film or audio keeps playing.
export function captionText(cues: ArrayLike<TextTrackCue> | null) {
  return Array.from(cues ?? [], cue => (cue as VTTCue).text ?? "")
    .join(" ").replace(/\s+/g, " ").trim();
}
