import type { Locale } from "../i18n/config";
import { ticketOrder } from "../data/affiliate-offers";
import { sampleWalk } from "./sample-walk";

// De Burcht has the public quiz. Selected ticket pages can also show a short,
// independently written hook. The guide editions are never used as previews.
const highlights = new Set<string>(sampleWalk.map((s) => s.id));
const tickets = new Set(ticketOrder.filter((id) => !id.startsWith("b")));
export const visitLabel = { nl: "Bezoek en tickets", en: "Visit and tickets", de: "Besuch und Tickets" };

export function placePreview(id: string) {
  if (highlights.has(id)) return "highlight";
  if (tickets.has(id)) return "ticket";
  return null;
}

export function previewName(id: string, name: string, locale: Locale) {
  // The boat offer linked from Beestenmarkt actually boards at Blauwpoortsbrug.
  return id === "L041"
    ? { nl: "Rondvaart door Leiden", en: "Leiden canal cruise", de: "Grachtenfahrt in Leiden" }[locale]
    : name;
}

export const featuredPlaces = [sampleWalk[0].id, "L010", "L024"] as const;

export const highlightCopy = {
  nl: {
    title: "De Burcht, de Hortus of De Lakenhal?",
    description: "Lees een fragment over gravin Ada bij De Burcht. Kies daarna voor de tropische kassen van de Hortus of de kunstcollectie van Museum De Lakenhal.",
    guide: "Met de stadsgids krijg je alle plekken, verhalen en de interactieve kaart van Leiden.",
  },
  en: {
    title: "De Burcht, the Hortus or Museum De Lakenhal?",
    description: "Read an excerpt about Countess Ada at De Burcht. Then choose between the tropical greenhouses of the Hortus and the art collection at Museum De Lakenhal.",
    guide: "The city guide includes all the places, stories and the interactive map of Leiden.",
  },
  de: {
    title: "Die Burcht, der Hortus oder Museum De Lakenhal?",
    description: "Lies einen Auszug über Gräfin Ada an der Burcht. Besuche danach die tropischen Gewächshäuser des Hortus oder die Kunstsammlung im Museum De Lakenhal.",
    guide: "Mit dem Stadtführer bekommst du alle Orte, Geschichten und die interaktive Karte von Leiden.",
  },
};
