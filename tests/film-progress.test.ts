import { describe, expect, it } from "vitest";
import { createFilmProgress } from "../src/components/location/film-progress";

describe("film progress while the player is open", () => {
  const media = () => ({ currentTime: 0, duration: 66.5, readyState: 4, ended: false, error: null });

  it("resumes at the same second when switching from video to audio and back", () => {
    const progress = createFilmProgress();
    progress.remember({ ...media(), currentTime: 17.4 });
    const audio = media();
    progress.restore(audio);
    expect(audio.currentTime).toBe(17.4);
    progress.remember({ ...audio, currentTime: 25.8 });
    const video = media();
    progress.restore(video);
    expect(video.currentTime).toBe(25.8);
  });

  it("keeps the last known time through a playback error and a new media load", () => {
    const progress = createFilmProgress();
    progress.remember({ ...media(), currentTime: 19 });
    progress.remember({ ...media(), currentTime: 0, error: { code: 2 } as MediaError });
    progress.remember({ ...media(), currentTime: 0, readyState: 0 });
    const retry = media();
    progress.restore(retry);
    expect(retry.currentTime).toBe(19);
    expect(() => progress.restore({ duration: 50, set currentTime(_: number) { throw new Error("non-seekable"); } })).not.toThrow();
  });

  it("starts over for a new player, a shorter recording or after finishing", () => {
    const progress = createFilmProgress();
    progress.remember({ ...media(), currentTime: 39 });
    const another = media();
    createFilmProgress().restore(another);
    expect(another.currentTime).toBe(0);
    const short = { ...media(), duration: 39.2 };
    progress.restore(short);
    expect(short.currentTime).toBe(0);
    progress.reset();
    progress.restore(another);
    expect(another.currentTime).toBe(0);
  });
});
