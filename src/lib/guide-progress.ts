import { z } from "zod";
import { locations } from "../data/locations";
import { localSpots } from "../data/local-spots";
import { routeSummaries } from "../data/route-summaries";

const stops = new Set([...locations, ...localSpots].map(({ id }) => id));
const ids = z.array(z.string().refine((id) => stops.has(id))).max(stops.size)
  .refine((items) => new Set(items).size === items.length);

const route = z.strictObject({
  id: z.uuid(),
  name: z.string().trim().min(1).max(160),
  locationIds: ids.refine((value) => value.length > 0),
  arrivedLocationIds: ids,
  family: z.boolean().optional(),
  stars: ids.optional(),
  createdAt: z.iso.datetime(),
  optimizedAt: z.iso.datetime().optional(),
  isLoop: z.boolean().optional(),
  featuredLocalStop: z.literal("schaapsvis-daily").optional(),
  sourceRouteId: z.string().refine((id) => routeSummaries.some((item) => item.id === id)).optional(),
}).refine((value) => value.arrivedLocationIds.every((id) => value.locationIds.includes(id)))
  .refine((value) => (value.stars ?? []).every((id) => value.locationIds.includes(id)));

export const guideProgress = z.strictObject({
  owner: z.string().max(80),
  revision: z.number().int().min(0),
  routes: z.array(route).max(100).refine((items) => new Set(items.map((item) => item.id)).size === items.length),
});
