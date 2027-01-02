import { describe, expect, it } from "vitest";
import { captionText } from "../src/components/location/film-captions";

const cue = (text: string) => ({ text }) as VTTCue;

describe("film subtitles and audio transcripts", () => {
  it("keeps every line in cue order, including accented characters and punctuation", () => {
    const cues = { 0: cue("  A café\non the canal."), 1: cue("The boat’s here!  "), length: 2 };
    expect(captionText(cues)).toBe("A café on the canal. The boat’s here!");
  });

  it("treats a loaded track with no readable cues as unavailable", () => {
    expect(captionText(null)).toBe("");
    expect(captionText([])).toBe("");
    expect(captionText([cue(" \n\t "), {} as TextTrackCue])).toBe("");
  });
});
