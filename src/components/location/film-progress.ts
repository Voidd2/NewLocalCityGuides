// One in-memory cursor for a mounted film. No listening history, storage or network.
export function createFilmProgress() {
  let seconds = 0;
  return {
    remember(media: Pick<HTMLMediaElement, "currentTime" | "error" | "ended" | "readyState">) {
      if (media.ended) seconds = 0;
      else if (!media.error && media.readyState > 0 && Number.isFinite(media.currentTime)) seconds = media.currentTime;
    },
    restore(media: Pick<HTMLMediaElement, "duration" | "currentTime">) {
      if (seconds > 0 && seconds < media.duration - 1) {
        try { media.currentTime = seconds; } catch { /* Playback can still start on a non-seekable device. */ }
      }
    },
    reset() { seconds = 0; },
  };
}
