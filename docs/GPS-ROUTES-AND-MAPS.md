# GPS routes and MapLibre maintenance

This document explains the route, GPS and map architecture and how to add new places without breaking route behaviour.

## Requirements and boundaries

- Visitors activate location tracking with a button. Restoring a saved route requires recent consent and an existing browser permission.
- A route remains usable when GPS is denied or unavailable.
- A fix less than 15 seconds old with reported accuracy of 35 metres or better can suggest one unvisited stop within 45 metres. A user action confirms each visit. See `src/lib/guide-navigation.ts`.
- Favourites and raw positions remain on the device. Confirmed visits and route IDs can sync per account through `/api/premium/progress`. See [backend setup](backend-guide.md).
- Completed stops are never reordered or removed.
- Coordinates must come from a verified source. Do not estimate them (DEC-010).
- Opening a route or receiving a GPS update leaves the saved order intact. Visitors can explicitly recalculate the remaining order.
- Schaapsvishandel uses S031 on Wednesday and S032 on Saturday before 17:00. Otherwise show the shop S030 with its schedule.
- Date and time checks use the `Europe/Amsterdam` timezone, not the visitor device timezone.
- On 3 October, Singels & Stad replaces L010 Hortus with L012 Leidens Ontzet.
- C052 Nieuwe Rijn market is a supplemental stop only while the Wednesday or Saturday market is open from 08:00 until 17:00.
- The guide shows an estimated walking path or a geographic overview. Visitors can request directions for a single destination from their preferred maps app.

For the public walking planner and its downloadable OpenStreetMap graph, see [WANDELNETWERK.md](WANDELNETWERK.md).

## Architecture and data flow

```text
locations.ts / local-spots.ts / routes.ts
                   |
                   v
          canonical coordinates
                   |
        +----------+-----------+
        |                      |
        v                      v
 route-engine.ts         schaapsvis.ts
 ordering/distance       day-aware stop
        |                      |
        +----------+-----------+
                   v
        saved-routes.ts (localStorage)
                   |
                   v
 use-geolocation.ts -> SavedRouteWalker -> MapLibreMap
                           |
                           +-> visited progress and next stop
```

`src/lib/route-engine.ts` provides straight-line distances and fallback ordering. `src/lib/walking-network.ts` calculates pedestrian paths and distances on the device. `src/lib/use-geolocation.ts` owns permission, watch lifecycle and errors. `src/components/map/MapLibreMap.tsx` renders pins, clustering, route lines and the user's position.

`src/data/route-conditions.ts` owns calendar and clock rules. Keep date-specific route variants and temporary stops there so cards, route details and the saved-route walker use the same decision.

## Live location and returning to a route

Use `useGeolocation()` for a single screen. Pass `{ resumeKey: route.id }` only for an existing, unfinished saved route. Call `requestLocation` from a user action over HTTPS. In the UI, use `gps.enabled` to offer `disableLocation` during both acquisition and tracking. The existing `stopWatching` method also stops and clears the position.

| State | Behaviour |
| --- | --- |
| `idle` | No watch or position. The visitor can still select stops manually. |
| `requesting` | No usable position. Codes 2 and 3 indicate a temporary loss or timeout. A fresh fix on the existing watch cancels the pending retry. Otherwise the watch restarts after 3, 6, 12, 24 and then 30 seconds between attempts. |
| `granted` | A fresh fix is available. If accuracy exceeds 35 metres, wait for a better reading before suggesting a stop or ordering places by distance. |
| `denied`, `unavailable`, `error` | The watch has stopped. Leave manual controls available. |

The watch requests high accuracy with zero cache age and a 12-second acquisition timeout. A device can still report a reading collected just before a tap. An explicit request accepts readings from up to five seconds before the tap. Automatic retries and resumption allow only one second of tolerance. A stationary phone may stop reporting movement. At 15 seconds the old point disappears and the hook asks for a fresh one. Late callbacks from a previous watch are ignored. See the [W3C Geolocation specification](https://www.w3.org/TR/geolocation/) and [MDN on watchPosition](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/watchPosition).

Hiding the document or leaving a page stops the watch and removes its coordinates. Returning to the visible page resumes an active session after a short interruption. The hook listens to [visibility changes](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) and [pageshow](https://developer.mozilla.org/en-US/docs/Web/API/Window/pageshow_event) for restored pages. It checks for expired readings on focus if the OS froze the page without a hide event. A pause of 15 minutes or more requires a new tap. Without a Permissions API, resuming the same open screen relies on the browser enforcing its own location permission.

After a successful route fix, `sessionStorage` holds one entry named `citywalkstories:gps-route` with the route ID and expiry. It expires in 15 minutes and refreshes at most once per minute while readings arrive. Reopening the same route starts a new watch only when that entry is valid and the [Permissions API](https://developer.mozilla.org/en-US/docs/Web/API/Permissions/query) reports `granted`. With unavailable storage or permission queries, a newly opened route waits for a tap. Stopping or denying GPS clears the matching entry. Coordinates are never restored from storage.

## Directions in another app

Use `<Directions place={place} locale={locale} cycling={isCycling} />` from `src/components/map/Directions.tsx`. Set `compact` for narrow rows. The two ordinary links send one destination and a transport mode. Both omit the visitor's location, route ID, remaining stops and referrer. The external app can determine the origin under its own permissions. The embedded map separately requests visible tiles from OpenFreeMap, which can reveal the area being viewed.

| Provider | Walking | Cycling |
| --- | --- | --- |
| [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) | `travelmode=walking` | `travelmode=bicycling` |
| [Apple unified Maps URLs](https://developer.apple.com/documentation/mapkit/unified-map-urls) | `mode=walking` | `mode=cycling` |

Apple documents unified URLs from iOS 18.4 and macOS 15.4. [Apple lists the Netherlands for cycling](https://www.apple.com/ios/feature-availability/#maps-cycling). Availability still depends on the device and destination. Each provider receives the same verified arrival point. When coordinates are missing, the helper falls back to the place name and Leiden. The planner link uses a local place ID such as `/plan?start=L023`.

## Route ordering

Standard routes set `isLoop: true`. Walking routes can use the pedestrian network in `/routing/leiden.json` to estimate paths and compare distances along streets. The network uses Dijkstra's algorithm. Nearest-neighbour ordering followed by a 2-opt improvement helps shorten the remaining walk.

The geographic fallback rotates loops to the nearest stop and compares both directions. For open routes it uses nearest-neighbour ordering and a 2-opt improvement, keeping stops without coordinates at the end. Cycling uses the geographic overview because pedestrian paths may prohibit bicycles.

When resuming a saved route, visited IDs remain at the beginning in their existing order. Only unvisited stops are recalculated. `updateRouteOrder` validates that the same unique IDs remain before writing the update.

## Schaapsvishandel day logic

The canonical switch lives in `src/data/schaapsvis.ts`:

| Day | Spot | Destination |
| --- | --- | --- |
| Wednesday | S031 | Wednesday market fish cart |
| Saturday | S032 | Saturday market fish cart |
| Other days | S030 | Shop, Herenstraat 48 |

Do not duplicate these coordinates or addresses in route components. Add or correct the data in `src/data/local-spots.ts`; `schaapsvis.ts` then supplies the active record everywhere. Standard routes that promote the business use `featuredLocalStop: "schaapsvis-daily"`.

## Date and time conditions

Route records can opt into two conditional features:

```ts
{
  dateVariant: "leidens-ontzet",
  conditionalStops: ["nieuwe-rijn-market"],
}
```

`applyDateAwareRoute` returns the 3 October variant without changing the canonical route record. When the route is saved on that date, the resolved L012 stop is stored, so it remains stable during the walk.

`getConditionalRouteStops` returns C052 only on Wednesday and Saturday from 08:00 through 16:59 Leiden time. This optional information card uses the verified Nieuwe Rijn market coordinate from S060. Public holidays and exceptional closures may differ.

## Adding a historical location

1. Add the record to `src/data/locations.ts` with a new stable ID and verified coordinates.
2. Add its story and translations according to `PROJECT-GUIDE.md`.
3. Add the ID to a route's `locationIds` in `src/data/routes.ts` only after checking the physical order on the map.
4. Update the route's stop count, distance copy and description.
5. Verify the marker, route line, next-stop distance and resume behaviour on mobile.

## Adding a local spot

1. Add the record to `src/data/local-spots.ts` with a stable S-ID and verified coordinates.
2. Set its visibility, category, address, opening information and localized description.
3. Add a map category translation in all three `messages/*.json` files if the category is new.
4. If it must participate in route ordering, model it explicitly in the saved route schema first. Do not silently mix an S-ID into historical location lookups.
5. For Schaapsvishandel changes, update the canonical S030/S031/S032 records, not component copy.

## Adding a standard route

Create one entry in `src/data/routes.ts`:

```ts
{
  id: "stable-route-id",
  slug: "public-url-slug",
  title: "Route title",
  locationIds: ["L001", "L002"],
  isLoop: true,
  featuredLocalStop: "schaapsvis-daily", // only when relevant
  // description, stops, distance, type, tags and image
}
```

Walk through the order on MapLibre. Keep adjacent points geographically sensible, but also preserve a coherent story. Saving a standard route must pass `sourceRouteId`, `isLoop` and `featuredLocalStop` to `saveRoute`; this enables GPS resume and the correct day-aware fish stop.

## MapLibre maintenance

The map uses one clustered GeoJSON point source, one line source and one user-position source. The public OpenFreeMap Liberty style is loaded over HTTPS. Pin and route updates call `setData`, so do not recreate the map for every React render.

When changing layers:

- keep cluster layers before individual point layers;
- retain a visible selected state and a separate local-business colour;
- keep the route outline under the route line;
- verify keyboard/button alternatives because the canvas itself is not a complete accessible interface;
- test an empty pin set and locations without coordinates.

## Validation checklist

1. Run `npm run build` and the configured lint command.
2. Test NL, EN and DE JSON parsing and the route pages in each locale.
3. Test GPS granted, denied and unavailable states. The denied state must not block the route.
4. Mark a stop visited, refresh, resume from a different position and confirm progress remains intact.
5. Check Wednesday, Saturday and a non-market day for S031, S032 and S030 respectively.
6. Check C052 just before 08:00, during market hours and at/after 17:00 in the Leiden timezone.
7. Check 2, 3 and 4 October and confirm only 3 October swaps L010 for L012.
8. Zoom out to verify clustering; zoom in and click both historical and local-business pins.
9. Confirm no coordinate was added without a verifiable source.
10. Run `npx vitest run tests/live-geolocation.test.ts tests/map-directions.test.ts tests/routes-before-start.test.ts` for lifecycle and URL checks.
11. On a phone, open each directions link, return to the guide, lock and unlock the screen, then turn off GPS and revisit the route. Confirm that only an active session restarts and that each map requests the intended travel mode.

## Trade-offs and future work

The local pedestrian network accounts for many canals and bridges. Temporary closures, paths outside the covered area and access restrictions can still affect the actual journey. Keep the walking estimate separate from the visitor's chosen navigation app and check local signs before following a suggested path.
