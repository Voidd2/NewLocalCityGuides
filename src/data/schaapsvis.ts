import type { LocalSpot } from "./local-spots";
import { tastingSpots } from "./tasting-spots";
import { getLeidenTimeParts } from "./route-conditions";

export type SupportedLocale = "nl" | "en" | "de";

function spotById(id: string) {
  const spot = tastingSpots.find((item) => item.id === id);
  if (!spot?.coords) throw new Error(`Missing Schaapsvishandel location: ${id}`);
  return { ...spot, coords: spot.coords };
}

export const schaapsvisLocations = {
  shop: spotById("S030"),
  wednesday: spotById("S031"),
  saturday: spotById("S032"),
};

export function getActiveSchaapsvisSpot(now: Date = new Date()): LocalSpot {
  const { weekday, hour } = getLeidenTimeParts(now);
  // Before opening, show the day's planned stall. After market close,
  // the shop is still open for another hour on a normal Wednesday.
  if (weekday === "Wed" && hour < 17) return schaapsvisLocations.wednesday;
  if (weekday === "Sat" && hour < 17) return schaapsvisLocations.saturday;
  return schaapsvisLocations.shop;
}

export function getSchaapsvisRouteCopy(locale: SupportedLocale, now: Date = new Date()) {
  const spot = getActiveSchaapsvisSpot(now);
  const isMarket = spot.id !== schaapsvisLocations.shop.id;
  const { weekday } = getLeidenTimeParts(now);
  const shopClosed = weekday === "Sun" || weekday === "Mon";
  const shop = {
    nl: "De viswinkel aan Herenstraat 48 is doorgaans open van dinsdag t/m vrijdag van 09.00 tot 18.00 uur en op zaterdag tot 17.00 uur.",
    en: "The fish shop at Herenstraat 48 usually opens from 09:00 to 18:00 Tuesday to Friday and until 17:00 on Saturday.",
    de: "Das Fischgeschäft in der Herenstraat 48 ist gewöhnlich Dienstag bis Freitag von 9 bis 18 Uhr und Samstag bis 17 Uhr geöffnet.",
  };
  const closed = {
    nl: "Op zondag en maandag is de winkel normaal gesloten. De volgende marktdag is woensdag aan de Botermarkt.",
    en: "The shop is usually closed on Sundays and Mondays. The next market is on Wednesday on Botermarkt.",
    de: "Sonntags und montags bleibt das Geschäft gewöhnlich geschlossen. Der nächste Markt ist am Mittwoch am Botermarkt.",
  };
  const market = {
    nl: "De viskar staat hier doorgaans van 08.30 tot 17.00 uur.",
    en: "The fish stall usually trades from 08:30 to 17:00.",
    de: "Der Fischstand ist gewöhnlich von 8.30 bis 17 Uhr geöffnet.",
  };
  const description = isMarket
    ? `${spot.address} · ${market[locale]}`
    : (shopClosed ? closed : shop)[locale];
  return { spot, description, isMarket };
}
