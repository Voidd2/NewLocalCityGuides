import { describe, expect, it } from "vitest";
import { ticketFor, ticketOrder } from "../src/data/affiliate-offers";
import { publicEntities } from "../src/data/public-entities";
import { placePreview } from "../src/lib/place-previews";
import { sampleWalk } from "../src/lib/sample-walk";

describe("guest place previews", () => {
  it("only lets the first stop show editorial introductions", () => {
    const highlights = publicEntities.filter((entry) => placePreview(entry.sourceId) === "highlight");
    expect(highlights.map((entry) => entry.sourceId).sort()).toEqual(sampleWalk.map((stop) => stop.id));
    expect(highlights).toHaveLength(1);
  });

  it("keeps all other places private unless they have a public booking offer", () => {
    for (const { sourceId, aliasOf, seasonal } of publicEntities) {
      if (sampleWalk.some((stop) => stop.id === sourceId)) continue;
      if (!ticketOrder.includes(sourceId) || aliasOf || seasonal) {
        expect(placePreview(sourceId), sourceId).toBeNull();
        continue;
      }
      expect(placePreview(sourceId)).toBe("ticket");
      for (const locale of ["nl", "de", "en"] as const) {
        expect(ticketFor(sourceId, locale, "place"), sourceId).not.toBeNull();
      }
    }
    for (const id of ["", "L002", "L003", "UNKNOWN", "b13768", "b263387", "L016", "L019", "S030", "S031", "S032", "S051"]) {
      expect(placePreview(id), id).toBeNull();
    }
  });
});
