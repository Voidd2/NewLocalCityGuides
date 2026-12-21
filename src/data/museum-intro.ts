import type { Locale } from "../i18n/config";

type Copy = Record<Locale, string>;

// Public orientation for visitors choosing a museum. Keep the paid stories separate.
export const museumIntro: Partial<Record<string, Copy>> = {
  L010: {
    nl: "In 1593 bracht botanicus Carolus Clusius zijn tulpen naar Leiden. Ze waren zo kostbaar dat er een hek omheen kwam tegen dieven. Vind jij de vleesetende bekerplanten in de tropische kassen?",
    en: "In 1593, botanist Carolus Clusius brought his tulips to Leiden. They were so valuable that a fence went up to keep thieves out. Can you spot the carnivorous pitcher plants in the tropical glasshouses?",
    de: "1593 brachte der Botaniker Carolus Clusius seine Tulpen nach Leiden. Sie waren so wertvoll, dass ein Zaun sie vor Dieben schützen sollte. Findest du in den Tropenhäusern die fleischfressenden Kannenpflanzen?",
  },
  L013: {
    nl: "Al in 1561 woonde op deze plek de linnenwever Cornelis Janszoon. Met wat geluk zie je in de voorkamer een vrijwilliger aan het oude weefgetouw.",
    en: "In 1561, linen weaver Cornelis Janszoon lived on this very spot. Peek into the front room and you might see a volunteer working the old loom.",
    de: "Schon 1561 wohnte hier der Leinenweber Cornelis Janszoon. Mit etwas Glück siehst du im Vorderzimmer, wie jemand am alten Webstuhl webt.",
  },
  L015: {
    nl: "Deze korenmolen uit 1743 moest boven de daken uitsteken om genoeg wind te vangen. Klim naar het houten balkon op 14 meter hoogte en kijk uit over Leiden.",
    en: "Built in 1743, this flour mill had to tower above the rooftops to catch enough wind. Climb to the wooden balcony for a view of Leiden from 14 metres up.",
    de: "Die Getreidemühle von 1743 musste über die Dächer hinausragen, um genug Wind zu fangen. Vom Holzbalkon in 14 Metern Höhe blickst du über Leiden.",
  },
  L024: {
    nl: "Zoek in dit museum voor kunst en stadsgeschiedenis de Brillenverkoper van Rembrandt. Hij was pas een jaar of achttien toen hij dit schilderij maakte.",
    en: "Look for The Spectacles Seller in this museum of art and local history. Rembrandt was only about 18 when he painted it.",
    de: "Such in diesem Museum für Kunst und Stadtgeschichte nach dem Brillenverkäufer. Rembrandt war erst etwa 18 Jahre alt, als er das Bild malte.",
  },
  L025: {
    nl: "Hoe verhuis je een Egyptische tempel naar Leiden? In dit archeologiemuseum staat de tempel van Taffeh, die in 657 blokken zandsteen aankwam.",
    en: "How do you move an Egyptian temple to Leiden? The Temple of Taffeh arrived at this archaeology museum in 657 sandstone blocks.",
    de: "Wie bringt man einen ägyptischen Tempel nach Leiden? Der Tempel von Taffeh kam in 657 Sandsteinblöcken in diesem Archäologiemuseum an.",
  },
  L026: {
    nl: "In dit wetenschapsmuseum stap je een nagebouwde collegezaal uit 1594 binnen. In de winter betaalden nieuwsgierige Leidenaren om te zien hoe een professor een lichaam ontleedde.",
    en: "Step inside a replica of a 1594 anatomy theatre at this science museum. In winter, curious locals paid to watch a professor dissect a human body.",
    de: "Besuche in diesem Wissenschaftsmuseum den Nachbau eines Anatomiesaals von 1594. Im Winter zahlten Neugierige Eintritt, um bei einer Sektion zuzusehen.",
  },
  L027: {
    nl: "Kijk in de Boeddhazaal naar de handen van de Japanse tempelbeelden uit de 17e en 18e eeuw. Elk gebaar heeft een betekenis, zoals wijsheid of genezing.",
    en: "Look at the hands of the 17th- and 18th-century Japanese temple statues in the Buddha Room. Each gesture has a meaning, such as wisdom or healing.",
    de: "Schau im Buddha-Saal auf die Hände der japanischen Tempelfiguren aus dem 17. und 18. Jahrhundert. Die Gesten stehen etwa für Weisheit oder Heilung.",
  },
  L028: {
    nl: "Hoe kleedden mensen zich in het Japan van de 19e eeuw? Vergelijk de prenten en kleding die arts Philipp Franz von Siebold er tussen 1823 en 1829 verzamelde.",
    en: "What did people wear in 19th-century Japan? Compare the prints and clothing that physician Philipp Franz von Siebold collected there between 1823 and 1829.",
    de: "Was trug man im Japan des 19. Jahrhunderts? Vergleiche die Drucke und Kleidungsstücke, die der Arzt Philipp Franz von Siebold dort zwischen 1823 und 1829 sammelte.",
  },
  L029: {
    nl: "Kijk in dit natuurmuseum recht in de bek van Trix, een T. rex die 67 miljoen jaar geleden leefde. Aan de rechterkant van de bovenkaak zit een genezen bijtwond.",
    en: "At this natural history museum, look into the jaws of Trix, a T. rex that lived 67 million years ago. Can you spot the healed bite on the right side of the upper jaw?",
    de: "Vor 67 Millionen Jahren lebte der T. rex Trix. Schau dir im Naturkundemuseum den Oberkiefer an und suche rechts nach einer verheilten Bisswunde.",
  },
  L030: {
    nl: "In 1620 verliet een groep Engelse Pilgrims Leiden om met de Mayflower naar Amerika te varen. In de oude kosterswoning ontdek je hoe ze rond de Pieterskerk leefden.",
    en: "In 1620, a group of English Pilgrims left Leiden to sail to America on the Mayflower. Step into the old sexton’s house to see how they lived near the Pieterskerk.",
    de: "1620 verließ eine Gruppe englischer Pilger Leiden, um mit der Mayflower nach Amerika zu reisen. Im alten Küsterhaus erfährst du, wie sie rund um die Pieterskerk lebten.",
  },
  L032: {
    nl: "Onder een koepel naast de Oude Sterrewacht staat een van de oudste telescopen van Nederland. Tijdens een rondleiding laat een student sterrenkunde je de kijker van dichtbij zien.",
    en: "A dome beside the Old Observatory houses one of the oldest telescopes in the Netherlands. Join an astronomy student for a close look on a guided tour.",
    de: "In einer Kuppel neben der Alten Sternwarte steht eines der ältesten Teleskope der Niederlande. Bei einer Führung siehst du es aus nächster Nähe.",
  },
  S012: {
    nl: "Sinds 2008 kun je in Oegstgeest een reus binnenstappen. Neem de roltrap naar zijn knie, wandel door zijn mond en eindig in zijn hersenen.",
    en: "Since 2008, visitors to Oegstgeest have been able to step inside a giant. Ride the escalator to his knee, walk through his mouth and finish in his brain.",
    de: "Seit 2008 kannst du in Oegstgeest in einen Riesen hineinsteigen. Fahr mit der Rolltreppe zum Knie, geh durch den Mund und beende deine Reise im Gehirn.",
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
