import { ticketOrder } from "../data/affiliate-offers";
import { sampleWalk } from "./sample-walk";

// Only the three sample stops have editorial previews. Other public
// destination pages show the booking offer without the guide's text or location.
const highlights = new Set<string>(sampleWalk.map((s) => s.id));
const tickets = new Set(ticketOrder.filter((id) => !id.startsWith("b")));

export function placePreview(id: string) {
  if (highlights.has(id)) return "highlight";
  if (tickets.has(id)) return "ticket";
  return null;
}

export const highlightCopy = {
  nl: {
    title: "Ontdek Leiden in drie verhalen",
    description: "Waarom heeft een brug een dak? Wandel gratis van de Burcht via de Vismarkt naar de Koornbrug. Reken op 15 minuten.",
    guide: "Met de stadsgids krijg je alle plekken, verhalen en de interactieve kaart van Leiden.",
  },
  en: {
    title: "Discover Leiden in three stories",
    description: "Why put a roof over a bridge? Walk from De Burcht via the Vismarkt to the Koornbrug for free in about 15 minutes.",
    guide: "The city guide includes all the places, stories and the interactive map of Leiden.",
  },
  de: {
    title: "Leiden in drei Geschichten",
    description: "Warum hat eine Brücke ein Dach? Spaziere kostenlos von der Burcht über den Vismarkt zur Koornbrug. Plane etwa 15 Minuten ein.",
    guide: "Mit dem Stadtführer bekommst du alle Orte, Geschichten und die interaktive Karte von Leiden.",
  },
};
