import type { Locale } from "../i18n/config";

type Copy = Record<Locale, string>;

// Public orientation for visitors choosing a museum. Keep the paid stories separate.
export const museumIntro: Partial<Record<string, Copy>> = {
  L010: {
    nl: "Wandel door de botanische tuin van de universiteit en zoek in de kassen naar orchideeën en vleesetende planten.",
    en: "Explore the university’s botanical garden and look for orchids and carnivorous plants in the glasshouses.",
    de: "Im Botanischen Garten der Universität wachsen in den Gewächshäusern Orchideen und fleischfressende Pflanzen.",
  },
  L013: {
    nl: "Stap een weverswoning binnen. Met wat geluk zie je hoe een vrijwilliger op het oude weefgetouw werkt.",
    en: "Step inside a weaver’s home. You might catch a volunteer weaving cloth on the old loom.",
    de: "Besuche ein Weberhaus. Mit etwas Glück siehst du, wie am alten Webstuhl ein Stück Stoff entsteht.",
  },
  L015: {
    nl: "Klim in deze korenmolen naar het houten balkon. Vanaf 14 meter hoogte kijk je uit over de oude stad.",
    en: "Climb to the wooden balcony of this flour mill for a view over the old town from 14 metres up.",
    de: "Steig in dieser Getreidemühle auf den hölzernen Rundgang. Aus 14 Metern Höhe siehst du die Altstadt.",
  },
  L024: {
    nl: "Ontdek Leidse kunst en stadsgeschiedenis in de oude lakenhal. Zoek de brillenverkoper die de jonge Rembrandt schilderde.",
    en: "Explore local art and history in Leiden’s old cloth hall. Look for the spectacle seller painted by a young Rembrandt.",
    de: "Entdecke Kunst und Stadtgeschichte in der alten Tuchhalle. Findest du den Brillenverkäufer des jungen Rembrandt?",
  },
  L025: {
    nl: "In dit archeologiemuseum sta je voor een echte Egyptische tempel. Binnen zie je beschilderde mummiekisten.",
    en: "Stand in front of an Egyptian temple in this archaeology museum, then look for the painted mummy coffins.",
    de: "In diesem Archäologiemuseum siehst du einen echten ägyptischen Tempel und bemalte Mumiensärge.",
  },
  L026: {
    nl: "Een museum voor wetenschap en geneeskunde. Bekijk de skeletten in een nagebouwde collegezaal voor anatomie.",
    en: "Explore science and medicine among the skeletons in a replica of a university anatomy theatre.",
    de: "Ein Museum für Wissenschaft und Medizin. Hier siehst du Skelette in einem nachgebauten Anatomiesaal.",
  },
  L027: {
    nl: "Reis langs culturen uit de hele wereld. Neem in de Boeddhazaal even de tijd voor de Japanse tempelbeelden.",
    en: "Explore cultures from around the world. Pause in the Buddha Room to see statues from Japanese temples.",
    de: "Entdecke Kulturen aus aller Welt. Im Buddha-Saal kannst du Statuen aus japanischen Tempeln betrachten.",
  },
  L028: {
    nl: "Ontdek het dagelijks leven in het Japan van de 19e eeuw aan de hand van prenten, kleding en keramiek.",
    en: "Explore daily life in 19th-century Japan through prints, clothing and ceramics.",
    de: "Erkunde den Alltag im Japan des 19. Jahrhunderts anhand von Drucken, Kleidung und Keramik.",
  },
  L029: {
    nl: "Sta oog in oog met Trix, het skelet van een T. rex. In dit natuurmuseum ontdek je ook vulkanen en edelstenen.",
    en: "Meet Trix, a T. rex skeleton, then explore volcanoes and gemstones in this natural history museum.",
    de: "Begegne im Naturkundemuseum dem T. rex Trix und entdecke gleich nebenan Vulkane und Edelsteine.",
  },
  L030: {
    nl: "In de oude kosterswoning ontdek je hoe de Engelse Pilgrims in Leiden leefden voor hun reis naar Amerika.",
    en: "Visit the old sexton’s house to see how the English Pilgrims lived in Leiden before sailing to America.",
    de: "Im alten Küsterhaus erfährst du, wie die englischen Pilger vor der Reise nach Amerika in Leiden lebten.",
  },
  L032: {
    nl: "Ontdek in de oude sterrenwacht wat planten en planeten verbindt. Met een rondleiding kun je de telescoop zien.",
    en: "Find out what links plants and planets at the old observatory. Join a guided visit to see the telescope.",
    de: "Was verbindet Pflanzen und Planeten? In der alten Sternwarte kannst du bei einer Führung das Teleskop sehen.",
  },
  S012: {
    nl: "Reis door een reusachtig menselijk lichaam in Oegstgeest. Je begint in de knie en eindigt in de hersenen.",
    en: "Journey through a giant human body in Oegstgeest, starting in the knee and ending in the brain.",
    de: "Reise in Oegstgeest durch einen riesigen menschlichen Körper. Vom Knie geht es bis ins Gehirn.",
  },
};

// Collection views for browsing. Keep the exterior photographs for recognising the entrance on arrival.
export const museumImages: Partial<Record<string, { src: string; alt: Copy }>> = {
  L024: {
    src: "/images/museums/rembrandt.jpg",
    alt: {
      nl: "De brillenverkoper, een vroeg schilderij van Rembrandt in Museum De Lakenhal",
      en: "The Spectacles Seller, an early painting by Rembrandt at Museum De Lakenhal",
      de: "Der Brillenverkäufer, ein frühes Gemälde von Rembrandt im Museum De Lakenhal",
    },
  },
  L025: {
    src: "/images/museums/taffeh.jpg",
    alt: {
      nl: "De Egyptische tempel van Taffeh in het Rijksmuseum van Oudheden",
      en: "The Egyptian Temple of Taffeh at the National Museum of Antiquities",
      de: "Der ägyptische Tempel von Taffeh im Rijksmuseum van Oudheden",
    },
  },
  L026: {
    src: "/images/museums/anatomie.jpg",
    alt: {
      nl: "Het Anatomisch Theater met zijn ronde houten tribune in Rijksmuseum Boerhaave",
      en: "The circular wooden gallery of the Anatomical Theatre at Rijksmuseum Boerhaave",
      de: "Die runde Holztribüne im Anatomischen Theater des Rijksmuseums Boerhaave",
    },
  },
  L029: {
    src: "/images/museums/trix.jpg",
    alt: {
      nl: "Het skelet van Tyrannosaurus rex Trix in Naturalis",
      en: "The skeleton of Trix the Tyrannosaurus rex at Naturalis",
      de: "Das Skelett von Tyrannosaurus rex Trix im Naturalis",
    },
  },
};
