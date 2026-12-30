import type { LocalSpot } from "./local-spots";
import { externalSites } from "./external-sites";

// Shared with the public opening-hours panel. Never import the full directory at runtime here.
export const fishShop: LocalSpot = {
  id: "S030",
  name: "Schaapsvishandel - Viswinkel",
  image: "/images/spots/schaapsvis-winkel.webp",
  category: "visboer",
  address: "Herenstraat 48, Leiden",
  coords: { lat: 52.15179491, lng: 4.48910268 },
  website: externalSites.schaapsvishandel,
  phone: "+31 71 512 4810",
  description: {
    nl: "Gerrit Schaap opende de zaak in 1938. In 1957 nam Cor Haasnoot de zaak over. In de winkel aan de Herenstraat kun je van dinsdag tot en met zaterdag terecht voor verse vis, haring en kibbeling.",
    en: "Gerrit Schaap opened the shop in 1938. Cor Haasnoot took over in 1957. From Tuesday to Saturday, stop by the shop on Herenstraat for fresh fish, herring and kibbeling.",
    de: "Gerrit Schaap eröffnete den Laden 1938. Cor Haasnoot übernahm ihn 1957. Von Dienstag bis Samstag bekommst du im Laden an der Herenstraat frischen Fisch, Hering und Kibbeling.",
  },
  tags: ["viswinkel", "visboer", "sinds 1938", "Herenstraat", "familie", "ambacht", "Leids"],
  visitDuration: "10–20 min",
  seasonal: false,
  kidFriendly: true,
  featured: true,
  hours: ["Gesloten", "09:00-18:00", "09:00-18:00", "09:00-18:00", "09:00-18:00", "09:00-17:00", "Gesloten"],
};

export const wednesdayStall: LocalSpot = {
  id: "S031",
  name: "Schaapsvishandel - Woensdagmarkt",
  category: "visboer",
  address: "Botermarkt 10, Leiden · Dille & Kamille",
  coords: { lat: 52.15745244, lng: 4.49220301 },
  website: externalSites.schaapsvishandel,
  phone: "+31 71 512 4810",
  description: {
    nl: "Op woensdag vind je de viskar van Schaapsvishandel op de Botermarkt bij Dille & Kamille. De kaart wijst naar deze winkel als herkenningspunt voor de kraam.",
    en: "On Wednesdays, look for the Schaapsvishandel fish stall on Botermarkt by Dille & Kamille. The map points to the shop as a landmark for the stall.",
    de: "Mittwochs steht der Fischstand von Schaapsvishandel am Botermarkt bei Dille & Kamille. Die Karte zeigt das Geschäft als Orientierungspunkt für den Stand.",
  },
  tags: ["viskar", "woensdagmarkt", "Botermarkt", "kibbeling"],
  visitDuration: "10–15 min",
  seasonal: false,
  kidFriendly: true,
  featured: true,
  hours: ["Gesloten", "Gesloten", "08:30-17:00", "Gesloten", "Gesloten", "Gesloten", "Gesloten"],
};

export const saturdayStall: LocalSpot = {
  id: "S032",
  name: "Schaapsvishandel - Zaterdagmarkt",
  category: "visboer",
  address: "Aalmarkt 21, Leiden · De Waag",
  coords: { lat: 52.15933089, lng: 4.49049741 },
  website: externalSites.schaapsvishandel,
  phone: "+31 71 512 4810",
  description: {
    nl: "Zoek op zaterdag de viskar van Schaapsvishandel aan de Aalmarkt bij De Waag. De kaart wijst naar het waaggebouw als herkenningspunt voor de kraam.",
    en: "On Saturdays, look for the Schaapsvishandel fish stall on Aalmarkt by De Waag. The map points to the historic weigh house as a landmark for the stall.",
    de: "Samstags steht der Fischstand von Schaapsvishandel am Aalmarkt bei De Waag. Die Karte zeigt die historische Stadtwaage als Orientierungspunkt für den Stand.",
  },
  tags: ["viskar", "zaterdagmarkt", "Aalmarkt", "De Waag", "kibbeling"],
  visitDuration: "10–15 min",
  seasonal: false,
  kidFriendly: true,
  featured: true,
  hours: ["Gesloten", "Gesloten", "Gesloten", "Gesloten", "Gesloten", "08:30-17:00", "Gesloten"],
};

export const cheeseShop: LocalSpot = {
  id: "S051",
  name: "Fromagerie Bon",
  category: "winkel",
  subcategory: "kaas",
  address: "Oude Rijn 1, Leiden",
  coords: { lat: 52.15944971, lng: 4.4916491 },
  website: "https://www.fromageriebon.nl/",
  phone: "+31 6 46 160 173",
  description: {
    nl: "Aan de Oude Rijn verkoopt Fromagerie Bon onder meer Boeren Leidsche kaas met komijn. Vraag welke rijpingen er vandaag zijn. Voor een aparte proeverij vanaf twee personen raadt de winkel aan te reserveren.",
    en: "Fromagerie Bon on Oude Rijn sells Boeren Leidsche, a local farmhouse cheese with cumin. Ask which ages are in stock. The shop recommends booking ahead for a separate tasting for two or more people.",
    de: "An der Oude Rijn verkauft die Fromagerie Bon unter anderem Boeren Leidsche, einen Bauernkäse mit Kreuzkümmel. Frag nach den heutigen Reifegraden. Für eine separate Verkostung ab zwei Personen empfiehlt das Geschäft eine Reservierung.",
  },
  tags: ["Leidse kaas", "Boeren Leidsche", "komijn", "kaaswinkel", "Oude Rijn"],
  visitDuration: "10 min",
  seasonal: false,
  kidFriendly: true,
  hours: ["Gesloten", "Gesloten", "10:00-19:00", "10:00-20:00", "10:00-20:00", "09:00-19:00", "12:00-17:00"],
};

export const tastingSpots = [fishShop, wednesdayStall, saturdayStall, cheeseShop];
