import { haversineMeters } from "../lib/route-engine";
import type { Locale } from "../i18n/config";
import { locations, type LocationData } from "./locations";
import { localSpots, type LocalSpot, type SpotCategory } from "./local-spots";
import { isLocationVideoPlanned } from "./media-manifest";

export type PublicEntitySection = "museums" | "attractions" | "markets" | "local";

type LocalizedCopy = Record<Locale, string>;

export type PublicEntity = {
  key: string;
  slug: string;
  section: PublicEntitySection;
  name: string;
  image: string | null;
  address?: string;
  coords: { lat: number; lng: number } | null;
  sourceKind: "location" | "spot";
  sourceId: string;
  premiumHref: string;
  spotId?: string;
  aliasOf?: string;
  seasonal?: boolean;
  website?: string | null;
  videoPlanned: boolean;
  familyFriendly?: boolean | "partly";
  visitDuration?: string;
  tags: string[];
  intro: LocalizedCopy;
  whyVisit: LocalizedCopy;
  metaDescription: LocalizedCopy;
};

export function entitySlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " en ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function cleanText(value: string): string {
  return value.replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
}

function firstParagraph(value: string): string {
  return cleanText(value.split(/\n\s*\n/)[0] ?? value);
}

function truncate(value: string, max = 155): string {
  if (value.length <= max) return value;
  const shortened = value
    .slice(0, max - 1)
    .replace(/\s+\S*$/, "")
    .trim();
  return `${shortened}.`;
}

function sectionForLocation(location: LocationData): PublicEntitySection {
  const haystack = `${location.name} ${location.slug} ${location.categories.join(" ")}`.toLowerCase();
  return /museum|naturalis|hortus/.test(haystack) ? "museums" : "attractions";
}

function sectionForSpot(category: SpotCategory): PublicEntitySection {
  if (category === "museum") return "museums";
  if (category === "markt") return "markets";
  return "local";
}

function locationCopy(location: LocationData): Pick<PublicEntity, "intro" | "whyVisit" | "metaDescription"> {
  const intro = location.shortDescriptionLocalized;
  const whyVisit = stopDetails[location.id] ?? intro;
  return {
    intro,
    whyVisit,
    metaDescription: { nl: truncate(intro.nl), en: truncate(intro.en), de: truncate(intro.de) },
  };
}

// Standalone public observations authored for a visitor standing at each landmark.
const stopDetails: Record<string, LocalizedCopy> = {
  L001: {
    nl: "Klim de trap op en kijk tussen de kantelen door. Hier, tussen twee armen van de Rijn, lag al een houten omheining voordat er een stenen muur stond. Probeer vanaf de muur de loop van het water te volgen tussen de daken.",
    en: "Climb the steps and look between the battlements. A wooden enclosure stood here between two branches of the Rhine before the stone wall was built. See if you can trace the water through the rooftops.",
    de: "Steig die Treppe hinauf und schau zwischen den Zinnen hindurch. Zwischen zwei Rheinarmen stand hier schon vor der Steinmauer eine hölzerne Umzäunung. Kannst du den Verlauf des Wassers zwischen den Dächern erkennen?",
  },
  L003: {
    nl: "Ga aan de kant van de Nieuwe Rijn staan en kijk onder het dak door. De open zijkanten geven de brug iets van een markthal. Stel je voor dat je met een zak graan van de kade komt. Waar zou je die bij regen neerzetten?",
    en: "Stand on the bank of the Nieuwe Rijn and look under the roof. The open sides make this bridge feel like a market hall. Imagine carrying a sack of grain from the quay. Where would you put it down if it started to rain?",
    de: "Schau vom Ufer des Nieuwe Rijn unter das Dach. Die offenen Seiten lassen die Brücke wie eine Markthalle wirken. Stell dir vor, du trägst einen Sack Getreide vom Kai herauf. Wo würdest du ihn bei Regen abstellen?",
  },
  L016: {
    nl: "Kijk eens naar de smalle voet onder de donkere molenkast. Bij zo’n standerdmolen draait de hele kast mee om de wieken op de wind te zetten. Bij de herbouw kwam de molen terug op het bolwerk waar de oude fundering was gevonden.",
    en: "Look at the narrow base beneath the dark timber body. The entire body of a post mill turns to face the wind. The mill returned to this bastion after the foundations of its predecessor were found here.",
    de: "Achte auf den schmalen Fuß unter dem dunklen Holzbau. Bei einer Bockwindmühle dreht sich das ganze Gehäuse in den Wind. Nach dem Fund der alten Fundamente kehrte die Mühle auf diese Bastion zurück.",
  },
  L005: {
    nl: "Kies op het plein een plek waar je de toren én de lagere gebouwen ernaast kunt zien. Vergelijk de ramen in de verschillende gevels. Aan welke kant zou je de vroegere gevangenis zoeken?",
    en: "Find a spot on the square where you can see both the tower and the lower buildings beside it. Compare the windows in the different façades. On which side would you look for the former prison?",
    de: "Such dir auf dem Platz eine Stelle, von der aus du den Turm und die niedrigeren Gebäude daneben siehst. Vergleiche die Fenster in den Fassaden. Wo würdest du das ehemalige Gefängnis vermuten?",
  },
};

function spotCopy(spot: LocalSpot): Pick<PublicEntity, "intro" | "whyVisit" | "metaDescription"> {
  const intro = {
    nl: firstParagraph(spot.description.nl),
    en: firstParagraph(spot.description.en),
    de: firstParagraph(spot.description.de),
  };
  const detail = (locale: Locale) => {
    const paragraphs = spot.description[locale].split(/\n\s*\n/);
    const second = cleanText((paragraphs[1] ?? "").replace(/^\*\*[^*]+\*\*\s*/, ""));
    return second.length > 50 ? second : intro[locale];
  };
  const whyVisit = { nl: detail("nl"), en: detail("en"), de: detail("de") };
  return {
    intro,
    whyVisit,
    metaDescription: {
      nl: truncate(
        `${spot.name} in Leiden bezoeken? Bekijk de locatie, een korte introductie en praktische informatie voor je bezoek.`,
      ),
      en: truncate(
        `Planning to visit ${spot.name} in Leiden? Find the location, a concise introduction and practical information for your visit.`,
      ),
      de: truncate(
        `${spot.name} in Leiden besuchen? Hier findest du den Standort, eine kurze Einführung und praktische Informationen.`,
      ),
    },
  };
}

function sameEntity(location: LocationData, spot: LocalSpot): boolean {
  return entitySlug(location.name) === entitySlug(spot.name) || location.slug === entitySlug(spot.name);
}

// Same place, different historic and practical names. Keep the existing SEO paths resolvable.
const aliases: Record<string, string> = { S007: "L030", S009: "L015", S011: "L010", S014: "L032" };

const locationEntities: PublicEntity[] = locations.map((location) => {
  const matchingSpot = localSpots.find((spot) => sameEntity(location, spot) || aliases[spot.id] === location.id);
  const copy = locationCopy(location);
  return {
    key: `location:${location.id}`,
    slug: location.slug,
    section: sectionForLocation(location),
    name: location.name,
    image: location.image ?? matchingSpot?.image ?? null,
    address: matchingSpot?.address,
    website: matchingSpot?.website,
    spotId: matchingSpot?.id,
    coords: location.coords ?? matchingSpot?.coords ?? null,
    sourceKind: "location",
    sourceId: location.id,
    premiumHref: `/locations/${location.slug}`,
    videoPlanned: isLocationVideoPlanned(location.id),
    familyFriendly: matchingSpot?.kidFriendly,
    visitDuration: matchingSpot?.visitDuration,
    tags: matchingSpot?.tags.slice(0, 5) ?? location.categories.slice(0, 5),
    ...copy,
  };
});

const standaloneSpotEntities: PublicEntity[] = localSpots
  .filter((spot) => spot.category !== "evenement")
  .filter((spot) => !spot.name.toLowerCase().includes("schaapsvishandel"))
  .filter((spot) => !locations.some((location) => sameEntity(location, spot)))
  .map((spot) => ({
    key: `spot:${spot.id}`,
    slug: entitySlug(spot.name),
    section: sectionForSpot(spot.category),
    name: spot.name,
    image: spot.image ?? null,
    address: spot.address,
    website: spot.website,
    aliasOf: aliases[spot.id],
    seasonal: spot.seasonal,
    spotId: spot.id,
    coords: spot.coords,
    sourceKind: "spot" as const,
    sourceId: spot.id,
    premiumHref: `/ontdek/${spot.id}`,
    videoPlanned: false,
    familyFriendly: spot.kidFriendly,
    visitDuration: spot.visitDuration,
    tags: spot.tags.slice(0, 5),
    ...spotCopy(spot),
  }));

export const publicEntities: PublicEntity[] = [...locationEntities, ...standaloneSpotEntities];

export function publicEntityPath(entity: Pick<PublicEntity, "section" | "slug">): string {
  return `/leiden/${entity.section}/${entity.slug}`;
}

export function getPublicEntity(section: string, slug: string): PublicEntity | undefined {
  return publicEntities.find((entity) => entity.section === section && entity.slug === slug);
}

export function getPublicEntityForLocation(location: LocationData): PublicEntity | undefined {
  return publicEntities.find((entity) => entity.sourceKind === "location" && entity.sourceId === location.id);
}

export function publicPathForSpot(spot: LocalSpot): string {
  if (spot.name.toLowerCase().includes("schaapsvishandel")) return "/leiden/schaapsvishandel";
  // Tijdelijke evenementen krijgen bewust geen blijvende SEO-entitypagina.
  // Hun bestaande detailpagina is wel een geldige bestemming vanaf de kaart.
  if (spot.category === "evenement") return `/ontdek/${spot.id}`;
  const matchingLocation = locations.find(
    (location) => sameEntity(location, spot) || aliases[spot.id] === location.id,
  );
  if (matchingLocation) {
    const entity = getPublicEntityForLocation(matchingLocation);
    if (entity) return publicEntityPath(entity);
  }
  return `/leiden/${sectionForSpot(spot.category)}/${entitySlug(spot.name)}`;
}

export function nearbyPublicEntities(entity: PublicEntity, limit = 3): PublicEntity[] {
  if (!entity.coords) return [];
  const origin = entity.coords;
  return publicEntities
    .filter(
      (candidate) =>
        candidate.key !== entity.key &&
        !!candidate.coords &&
        !candidate.aliasOf &&
        !candidate.seasonal &&
        (!entity.spotId || candidate.spotId !== entity.spotId),
    )
    .map((candidate) => ({ candidate, distance: haversineMeters(origin, candidate.coords!) }))
    .filter((item) => item.distance <= 1500)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}
