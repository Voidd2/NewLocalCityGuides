import type { Locale } from "@/i18n/config";
import { seoExpansionBlogPosts } from "./seo-blog-expansion";

export type LocalizedText = Record<Locale, string>;

export interface ContentSection {
  heading: LocalizedText;
  paragraphs: Record<Locale, string[]>;
  bullets?: Record<Locale, string[]>;
}

export interface SeoLanding {
  slug: "city-guide-leiden" | "leiden-tours";
  title: LocalizedText;
  description: LocalizedText;
  eyebrow: LocalizedText;
  intro: LocalizedText;
  image: string;
  primaryCta: LocalizedText;
  primaryHref: string;
  secondaryCta: LocalizedText;
  secondaryHref: string;
  sections: ContentSection[];
  faq: Array<{ question: LocalizedText; answer: LocalizedText }>;
}

export interface BlogPost {
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  excerpt: LocalizedText;
  category: LocalizedText;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  image: string;
  sections: ContentSection[];
  faq?: Array<{ question: LocalizedText; answer: LocalizedText }>;
  sources?: Array<{ label: LocalizedText; url: string }>;
}

const lt = (nl: string, en: string, de: string): LocalizedText => ({ nl, en, de });

export const seoLandings: SeoLanding[] = [
  {
    slug: "city-guide-leiden",
    title: lt("Stadsgids Leiden voor een dagje uit", "Leiden city guide for a day trip", "Reiseführer für einen Tag in Leiden"),
    description: lt(
      "Plan een dag in Leiden met de markt aan de Nieuwe Rijn, een korte wandeling en een middag in de Hortus of een museum. Ook met tips voor regen.",
      "Plan a day in Leiden around the market on the Nieuwe Rijn, a short walk and an afternoon in the botanical garden or a museum. Includes rainy-day ideas.",
      "Plane deinen Tagesausflug nach Leiden mit Markt am Nieuwe Rijn, kurzem Spaziergang und einem Nachmittag im Botanischen Garten oder im Museum.",
    ),
    eyebrow: lt("Van de markt naar het Rapenburg", "From the market to Rapenburg", "Vom Markt zum Rapenburg"),
    intro: lt(
      "Wat past er in één dag in Leiden? Begin aan de gracht, bekijk de stad vanaf de Burcht en houd de middag vrij voor één museum of de botanische tuin.",
      "How much can you fit into one day in Leiden? Start by the canal, take in the view from De Burcht and save the afternoon for one museum or the botanical garden.",
      "Was lässt sich an einem Tag in Leiden erleben? Beginne an der Gracht, genieße den Blick von der Burcht und lass den Nachmittag für ein Museum oder den Botanischen Garten frei.",
    ),
    image: "/images/leiden/avond.jpg",
    primaryCta: lt("Bekijk de bezienswaardigheden", "Explore the sights", "Sehenswürdigkeiten ansehen"),
    primaryHref: "/leiden/places",
    secondaryCta: lt("Bekijk de stadswandeling", "See the walking tour", "Zum Stadtrundgang"),
    secondaryHref: "/leiden-tours",
    sections: [
      {
        heading: lt("Een ochtend aan de Nieuwe Rijn", "A morning on the Nieuwe Rijn", "Ein Vormittag am Nieuwe Rijn"),
        paragraphs: {
          nl: ["Op woensdag en zaterdag staan de marktkramen langs het water. Haal een warme stroopwafel en zoek de Koornbrug met zijn twee daken. Op een rustige dag zie je vanaf de kade de bogen van de brug het best."],
          en: ["On Wednesdays and Saturdays, market stalls line the canal. Pick up a warm stroopwafel and look for the two roofs of the Koornbrug. On quieter days, the quay gives you a clear view of the arches underneath."],
          de: ["Mittwochs und samstags stehen Marktstände am Wasser. Hol dir eine warme Stroopwafel und halte nach den beiden Dächern der Koornbrug Ausschau. An ruhigeren Tagen siehst du die Brückenbögen vom Ufer aus besonders gut."],
        },
      },
      {
        heading: lt("Een tuin of een tempel aan het Rapenburg", "A garden or a temple on Rapenburg", "Garten oder Tempel am Rapenburg"),
        paragraphs: {
          nl: ["Aan dezelfde gracht vind je twee heel verschillende plekken. In de Hortus botanicus loop je van de kleine vakken met planten in de Clusiustuin naar de tropische kassen. Bij regen kun je in het Rijksmuseum van Oudheden een complete Egyptische tempel bekijken."],
          en: ["Two very different sights sit along this canal. At the Hortus botanicus, walk from the small planting beds of the Clusius Garden into tropical glasshouses. If it rains, step inside the National Museum of Antiquities to see a whole Egyptian temple."],
          de: ["An derselben Gracht liegen zwei ganz unterschiedliche Ausflugsziele. Im Hortus botanicus führen die Wege von den kleinen Beeten des Clusiusgartens zu tropischen Gewächshäusern. Bei Regen kannst du im Rijksmuseum van Oudheden einen ganzen ägyptischen Tempel besichtigen."],
        },
      },
    ],
    faq: [
      {
        question: lt("Wat kan ik in een halve dag doen?", "What can I do in half a day?", "Was kann ich in einem halben Tag unternehmen?"),
        answer: lt(
          "Combineer de gratis eerste halte bij de Burcht met een lunch aan de Nieuwe Rijn. Bewaar een uitgebreid museumbezoek voor een volgende keer.",
          "Pair the free first stop at De Burcht with lunch on the Nieuwe Rijn. Save a longer museum visit for another day.",
          "Verbinde die kostenlose erste Station an der Burcht mit einem Mittagessen am Nieuwe Rijn. Für ein großes Museum lohnt sich ein eigener Besuch.",
        ),
      },
      {
        question: lt("Moet ik vooraf reserveren?", "Do I need to book ahead?", "Muss ich vorher reservieren?"),
        answer: lt(
          "Voor de wandeling kies je zelf je vertrektijd. Controleer voor een bezoek aan een museum of de Hortus de openingstijden en beschikbare tijdsloten bij de locatie.",
          "You can start the walk whenever you like. For museums and the botanical garden, check opening hours and available time slots with the venue.",
          "Für den Spaziergang wählst du selbst die Startzeit. Erkundige dich beim jeweiligen Museum oder beim Hortus nach Öffnungszeiten und freien Zeitfenstern.",
        ),
      },
    ],
  },
  {
    slug: "leiden-tours",
    title: lt("Wandelroute door Leiden langs 13 haltes", "Leiden walking route with 13 historic stops", "Stadtrundgang durch Leiden mit 13 Stationen"),
    description: lt(
      "Wandel door de Leidse binnenstad langs dertien haltes met verhalen en korte films. Begin waar het jou uitkomt en plan zelf een pauze of museumbezoek.",
      "Walk through Leiden’s historic centre with a story at each of thirteen stops. Choose where to start, pause for lunch or visit a museum along the way.",
      "Erkunde die Altstadt von Leiden mit Geschichten und kurzen Filmen an dreizehn Stationen. Wähle deinen Startpunkt und plane Pausen nach Lust und Laune.",
    ),
    eyebrow: lt("Te voet door de binnenstad", "Leiden on foot", "Stadtrundgang durch die Altstadt"),
    intro: lt(
      "Al in de stad? Kies in de volledige gids een van de dertien haltes als startpunt. Op je telefoon ontdek je wie zich in De Burcht verschool en waarom de Koornbrug een dak heeft. Je bepaalt zelf hoe lang je bij elke plek blijft.",
      "Already in town? Choose any of the thirteen stops in the full guide. Find out who hid in De Burcht and why the Koornbrug has a roof. Stay as long as you like at each stop.",
      "Schon in der Stadt? Im vollständigen Stadtführer kannst du an jeder der dreizehn Stationen beginnen. Erfahre, wer sich in der Burcht versteckte und warum die Koornbrug ein Dach hat. Du entscheidest, wie lange du bleibst.",
    ),
    image: "/images/routes/10002-leiden-canal-pieterskerk.jpg",
    primaryCta: lt("Ontdek de eerste halte", "Explore the first stop", "Erste Station entdecken"),
    primaryHref: "/sample",
    secondaryCta: lt("Bekijk de prijs", "See the price", "Preis ansehen"),
    secondaryHref: "/pricing",
    sections: [
      {
        heading: lt("De eerste halte bij de Burcht", "First stop at De Burcht", "Erste Station an der Burcht"),
        paragraphs: {
          nl: ["Kijk vanaf de voet van de heuvel naar de ronde muur. Hoe zou je zo’n vesting aanvallen? Open het verhaal over gravin Ada en ontdek waarom ze hier bescherming zocht."],
          en: ["Look up at the circular wall from the foot of the hill. How would you attack a fortress like this? Open the story of Countess Ada to find out why she took shelter here."],
          de: ["Schau vom Fuß des Hügels zur Ringmauer hinauf. Wie würdest du so eine Festung angreifen? Öffne die Geschichte von Gräfin Ada und erfahre, warum sie hier Schutz suchte."],
        },
      },
      {
        heading: lt("Je eigen startpunt op de ronde", "Choose where to join the circuit", "Dein Einstieg in die Runde"),
        paragraphs: {
          nl: ["Sta je al bij de Waag? In de volledige stadsgids kun je de wandeling daar beginnen. Kies een van de dertien haltes en neem onderweg de tijd voor een koffie of een museumbezoek."],
          en: ["Already at De Waag? With the full city guide you can begin there. Pick any of the thirteen stops as your starting point and pause for coffee or a museum visit along the way."],
          de: ["Du bist schon an der Waag? Mit dem vollständigen Stadtführer kannst du dort beginnen. Wähle eine der dreizehn Stationen als Startpunkt und nimm dir unterwegs Zeit für einen Kaffee oder ein Museum."],
        },
      },
    ],
    faq: [
      {
        question: lt("Kan ik de wandeling zonder gps doen?", "Can I walk without GPS?", "Kann ich ohne GPS losgehen?"),
        answer: lt(
          "Ja. Je kunt de eerste halte zelf openen. Ook bij de volledige rondwandeling kun je een startpunt kiezen zonder je locatie te delen.",
          "Yes. You can open the first stop yourself. On the full circuit you can also choose your starting point without sharing your location.",
          "Ja. Du kannst die erste Station selbst öffnen. Auch auf der ganzen Runde kannst du ohne Standortfreigabe einen Startpunkt wählen.",
        ),
      },
      {
        question: lt("Zijn alle films gratis?", "Are all the films free?", "Sind alle Filme kostenlos?"),
        answer: lt(
          "Je leest het verhaal bij De Burcht zonder account. Met een gratis account bekijk je de introductiefilm en de film bij deze eerste halte. Voor de overige films en verhalen heb je de betaalde stadsgids nodig.",
          "Read the story at De Burcht without signing up. With a free account you can watch the introduction and the film at this first stop. The remaining films and stories are part of the paid guide.",
          "Die Geschichte an der Burcht kannst du ohne Anmeldung lesen. Mit einem kostenlosen Konto siehst du die Einführung und den Film zur ersten Station. Für die weiteren Filme und Geschichten brauchst du den kostenpflichtigen Stadtführer.",
        ),
      },
    ],
  },
];

export const blogPosts: BlogPost[] = [
  {
    slug: "leiden-in-one-day",
    title: lt("Leiden in één dag: route, markt en musea", "One day in Leiden: route, market and museums", "Ein Tag in Leiden: Route, Markt und Museen"),
    description: lt("Plan één dag in Leiden met een logische wandelroute langs de Burcht, Vismarkt, Pieterskerk, Rapenburg en een museum.", "Plan one day in Leiden with a practical walking route past De Burcht, the fish market, Pieterskerk, Rapenburg and a museum.", "Plane einen Tag in Leiden mit einer praktischen Route über Burcht, Fischmarkt, Pieterskerk, Rapenburg und ein Museum."),
    excerpt: lt("Een haalbaar dagschema voor wie veel wil zien zonder voortdurend op de klok te kijken.", "A realistic itinerary for seeing plenty without constantly checking the time.", "Ein realistischer Tagesplan für viele Eindrücke ohne Zeitdruck."),
    category: lt("Dagplanning", "Trip planning", "Tagesplanung"),
    publishedAt: "2026-09-24",
    updatedAt: "2026-12-21",
    readingMinutes: 2,
    image: "/images/leiden/haven.jpg",
    sections: [
      { heading: lt("Begin de ochtend op de Burcht", "A morning at De Burcht", "Vormittag an der Burcht"), paragraphs: { nl: ["Start bij de Burcht. Vanaf de heuvel zie je hoe compact het centrum is en liggen de Nieuwe Rijn en Hooglandse Kerk vlakbij. Loop daarna via de Koornbrug naar de Vismarkt. Op woensdag en zaterdag vult de markt de kades en bruggen. Op andere dagen is de historische structuur van het plein beter zichtbaar.", "Volg vervolgens de route richting Pieterskerk. De omliggende straten, het Gravensteen en het Rapenburg laten in korte afstand verschillende lagen van de stad zien."], en: ["Start at De Burcht. From the hill you can see how compact the centre is, with Nieuwe Rijn and Hooglandse Kerk close by. Continue across Koornbrug to the fish market. On Wednesday and Saturday the market fills the quays and bridges. On other days the historic layout is easier to see.", "Continue towards Pieterskerk. The surrounding lanes, Gravensteen and Rapenburg reveal several layers of the city within a short distance."], de: ["Beginne an der Burcht. Vom Hügel erkennst du, wie kompakt das Zentrum ist. Nieuwe Rijn und Hooglandse Kerk liegen direkt daneben. Gehe über die Koornbrug zum Fischmarkt. Mittwochs und samstags füllt der Markt die Ufer und Brücken, an anderen Tagen ist die historische Platzstruktur besser sichtbar.", "Weiter geht es zur Pieterskerk. Die umliegenden Gassen, das Gravensteen und der Rapenburg zeigen auf kurzer Strecke verschiedene Epochen der Stadt."] } },
      { heading: lt("Lunch aan de gracht", "Lunch by the canal", "Mittagspause am Wasser"), paragraphs: {
        nl: ["Loop voor een lunch aan het water naar de Nieuwe Rijn. Op woensdag vind je de viskar van Schaapsvishandel bij Dille & Kamille aan de Botermarkt. Op zaterdag staat de kar bij De Waag aan de Aalmarkt."],
        en: ["Head to Nieuwe Rijn for lunch by the canal. On Wednesdays the Schaapsvishandel fish stall is by Dille & Kamille on Botermarkt. On Saturdays it is beside De Waag on Aalmarkt."],
        de: ["Für eine Mittagspause am Wasser gehst du zur Nieuwe Rijn. Mittwochs steht der Fischwagen von Schaapsvishandel bei Dille & Kamille am Botermarkt, samstags bei De Waag am Aalmarkt."],
      } },
      { heading: lt("Een middag in het museum", "An afternoon at the museum", "Ein Nachmittag im Museum"), paragraphs: { nl: ["Kies één museum dat echt bij je interesse past. Voor oudheid is er het Rijksmuseum van Oudheden, voor wetenschap Rijksmuseum Boerhaave en voor kunst en stadsgeschiedenis Museum De Lakenhal. Naturalis vraagt meer tijd en ligt buiten de meest compacte centrumlus.", "Sluit af bij de Hortus of wandel langs het Rapenburg terug richting station. Door niet meerdere grote musea op één dag te stapelen, blijft de dag ontspannen."], en: ["Choose one museum that genuinely matches your interests: the National Museum of Antiquities for archaeology, Rijksmuseum Boerhaave for science, or Museum De Lakenhal for art and city history. Naturalis takes more time and sits outside the tightest city-centre loop.", "Finish at the botanical garden or follow Rapenburg back towards the station. Limiting the day to one major museum keeps the itinerary relaxed."], de: ["Wähle ein Museum passend zu deinen Interessen: das Rijksmuseum van Oudheden für Archäologie, Rijksmuseum Boerhaave für Wissenschaft oder Museum De Lakenhal für Kunst und Stadtgeschichte. Naturalis benötigt mehr Zeit und liegt außerhalb der kompaktesten Zentrumsrunde.", "Beende den Tag im Botanischen Garten oder gehe am Rapenburg zurück zum Bahnhof. Mit nur einem großen Museum bleibt der Tagesplan entspannt."] }, bullets: { nl: ["Reken op 2 tot 3 uur wandelen, exclusief museum", "Controleer openingstijden op de officiële website", "Kies voor de lunch een plek aan de Nieuwe Rijn"], en: ["Allow 2 to 3 hours of walking, excluding the museum", "Check opening hours on the official website", "Pick a lunch spot on the Nieuwe Rijn"], de: ["Plane 2 bis 3 Stunden Gehzeit ohne Museum ein", "Öffnungszeiten auf der offiziellen Website prüfen", "Plane eine Mittagspause am Nieuwe Rijn ein"] } },
    ],
  },
  {
    slug: "self-guided-walking-tour-leiden",
    title: lt("Zelf wandelen in Leiden met je telefoon", "How to walk through Leiden with your phone", "Mit dem Handy zu Fuß durch Leiden"),
    description: lt("Zo bereid je een stadswandeling in Leiden met je telefoon voor. Kies een startpunt, gebruik gps als je wilt en plan een pauze aan de gracht.", "Plan a self-guided walk in Leiden on your phone. Learn how to pick a starting point, use GPS if you want to and take a break by the canal.", "So klappt dein Stadtrundgang durch Leiden mit dem Handy. Wähle einen Startpunkt, nutze bei Bedarf GPS und plane eine Pause an der Gracht."),
    excerpt: lt("Kies waar je begint en lees wat je nodig hebt om de stad op je eigen tempo te ontdekken.", "Choose where to begin and find out what to bring for a walk at your own pace.", "Wähle deinen Startpunkt und erfahre, was du für deinen Spaziergang brauchst."),
    category: lt("Wandeltips", "Walking tips", "Tipps zum Rundgang"),
    publishedAt: "2026-09-24",
    updatedAt: "2026-12-21",
    readingMinutes: 2,
    image: "/images/leiden/straat.jpg",
    sections: [
      { heading: lt("Voor je vertrekt", "Before you leave", "Vor dem Aufbruch"), paragraphs: {
        nl: ["Laad je telefoon op en neem oortjes mee om de historische verhalen op straat te kunnen volgen. De films hebben een Engelse vertelstem. Je kunt ondertitels kiezen in het Nederlands, Engels of Duits.", "Bekijk de welkomstfilm en probeer de eerste halte bij de Burcht gratis. De volledige wandeling, de andere films en de overige verhalen horen bij de betaalde gids."],
        en: ["Charge your phone and bring headphones so you can follow the stories on a busy street. The films have English narration and subtitles in English, Dutch and German.", "You can watch the welcome film and try the first stop at De Burcht for free. The full walk and the rest of the films and stories are part of the paid guide."],
        de: ["Lade dein Handy auf und nimm Kopfhörer mit, damit du die Geschichten auch in einer belebten Straße verstehst. Die Filme sind auf Englisch mit deutschen, englischen und niederländischen Untertiteln.", "Der Begrüßungsfilm und die erste Station an der Burcht sind kostenlos. Der gesamte Rundgang und die übrigen Filme und Geschichten gehören zum kostenpflichtigen Stadtführer."],
      } },
      { heading: lt("Een startpunt kiezen", "Finding a starting point", "Einen Startpunkt wählen"), paragraphs: {
        nl: ["De volledige wandeling vormt één ronde. Kom je vanaf de markt, dan is de Waag een handig startpunt. Heb je net de Hortus bezocht? Begin dan daar en volg de ronde vanaf de tuin."],
        en: ["The full walk is a single circuit. If you have been browsing the market, De Waag is a handy starting point. Just visited the Hortus? Pick up the walk at the garden instead."],
        de: ["Der vollständige Spaziergang ist ein Rundweg. Nach einem Marktbesuch bietet sich die Waag als Startpunkt an. Wenn du gerade im Hortus warst, kannst du direkt am Garten beginnen."],
      } },
      { heading: lt("Gps en een pauze onderweg", "Using GPS and taking breaks", "GPS und Pausen unterwegs"), paragraphs: {
        nl: ["Kies zelf een halte of deel je locatie om een startpunt in de buurt te vinden. Wijst de gps naar de verkeerde kant van de gracht? Kijk eerst welke brug je nodig hebt en controleer de gevel op de foto.", "Zoek voor een film een rustige plek naast de looproute. Aan de Nieuwe Rijn kan het op woensdag en zaterdag extra druk zijn door de markt."],
        en: ["Select a stop yourself or share your location to find a nearby starting point. If GPS puts you on the wrong side of a canal, check where the nearest crossing is and compare the building with its photo.", "Step out of the flow of people before starting a film. The market can make the Nieuwe Rijn busy on Wednesdays and Saturdays."],
        de: ["Wähle eine Station selbst oder teile deinen Standort, um einen nahen Startpunkt zu finden. Zeigt das GPS die falsche Seite der Gracht an? Schau nach der nächsten Brücke und vergleiche die Fassade mit dem Foto.", "Such dir zum Anschauen eines Films einen ruhigen Platz abseits der Passanten. Am Nieuwe Rijn ist wegen des Markts mittwochs und samstags besonders viel los."],
      } },
    ],
  },
  {
    slug: "leiden-market-days-schaapsvishandel",
    title: lt("Marktdagen in Leiden: woensdag, zaterdag en Schaapsvishandel", "Leiden market days: Wednesday, Saturday and Schaapsvishandel", "Markttage in Leiden: Mittwoch, Samstag und Schaapsvishandel"),
    description: lt("Praktische gids voor de Leidse markt op woensdag en zaterdag, met route langs Vismarkt, Nieuwe Rijn en Schaapsvishandel.", "A practical guide to Leiden's Wednesday and Saturday market, with a route past the fish market, Nieuwe Rijn and Schaapsvishandel.", "Praktischer Guide zum Leidener Markt am Mittwoch und Samstag mit Route über Fischmarkt, Nieuwe Rijn und Schaapsvishandel."),
    excerpt: lt("Plan de markt op het juiste moment en vind Schaapsvishandel ook buiten marktdagen.", "Time your market visit and find Schaapsvishandel even outside market days.", "Den Markt passend planen und Schaapsvishandel auch außerhalb der Markttage finden."),
    category: lt("Markt & lokaal", "Market & local", "Markt & lokal"),
    publishedAt: "2026-09-24",
    updatedAt: "2026-12-20",
    readingMinutes: 2,
    image: "/images/locations/10021-vismarkt-leiden.jpg",
    sources: [
      { label: lt("De Leidse markt", "Leiden market", "Leidener Markt"), url: "https://www.visitleiden.nl/nl/doen/winkelen/de-leidse-markt" },
      { label: lt("Locaties van Schaapsvishandel", "Schaapsvishandel locations", "Standorte von Schaapsvishandel"), url: "https://schaapsvishandel.nl/nl/bezoek-ons" },
    ],
    sections: [
      { heading: lt("Wanneer is er markt in Leiden?", "When is the market in Leiden?", "Wann ist Markt in Leiden?"), paragraphs: {
        nl: ["Op woensdag en zaterdag is er doorgaans markt van 08.00 tot 17.00 uur langs de Nieuwe Rijn en de omliggende kades. Woensdag vind je op de Aalmarkt ook een biologische markt. Kijk rond feestdagen en evenementen vooraf of de tijden of standplaatsen afwijken."],
        en: ["The market usually runs from 08:00 to 17:00 on Wednesdays and Saturdays along Nieuwe Rijn and the neighbouring quays. On Wednesdays there is also an organic market on Aalmarkt. Check for changes to hours and locations on holidays and during events."],
        de: ["Mittwochs und samstags ist an der Nieuwe Rijn und den umliegenden Kais normalerweise von 8 bis 17 Uhr Markt. Mittwochs gibt es am Aalmarkt auch einen Biomarkt. An Feiertagen und bei Veranstaltungen können sich Zeiten und Standorte ändern."],
      } },
      { heading: lt("Vis uit een Leidse familiezaak", "A family fish shop in Leiden", "Fisch aus einem Leidener Familienbetrieb"), paragraphs: {
        nl: ["Schaapsvishandel is een Leids familiebedrijf dat sinds 1938 vis verkoopt. Bij de viskar kun je een broodje haring of een portie kibbeling halen. Zoek op woensdag naar Dille & Kamille aan de Botermarkt. Op zaterdag is het waaggebouw aan de Aalmarkt je herkenningspunt."],
        en: ["Schaapsvishandel is a family business that has sold fish in Leiden since 1938. Stop for a herring roll or kibbeling, bite-sized pieces of battered fish. On Wednesdays, look for Dille & Kamille on Botermarkt. On Saturdays your landmark is the old weigh house on Aalmarkt."],
        de: ["Der Familienbetrieb Schaapsvishandel verkauft seit 1938 Fisch in Leiden. Am Stand gibt es Heringsbrötchen und Kibbeling, kleine Fischstücke im Backteig. Achte mittwochs auf Dille & Kamille am Botermarkt. Samstags dient die alte Stadtwaage am Aalmarkt als Orientierungspunkt."],
      } },
      { heading: lt("Waar vind je Schaapsvishandel?", "Where is Schaapsvishandel?", "Wo findest du Schaapsvishandel?"), paragraphs: {
        nl: ["Zowel op woensdag als op zaterdag is de kraam normaal open van 08.30 tot 17.00 uur. De winkel aan de Herenstraat is op marktdagen ook open. Op woensdag kun je daar na de markt nog tot 18.00 uur terecht."],
        en: ["The stall normally opens from 08:30 to 17:00 on both Wednesdays and Saturdays. The Herenstraat shop also trades on market days. On Wednesdays the shop stays open for an extra hour after the market closes."],
        de: ["Mittwochs und samstags ist der Stand gewöhnlich von 8.30 bis 17 Uhr geöffnet. Das Geschäft in der Herenstraat ist auch an Markttagen geöffnet. Mittwochs kannst du nach dem Markt noch bis 18 Uhr dort einkaufen."],
      }, bullets: {
        nl: ["Woensdag bij Dille & Kamille, Botermarkt 10", "Zaterdag bij De Waag, Aalmarkt 21", "Winkel aan Herenstraat 48, dinsdag t/m zaterdag"],
        en: ["Wednesday by Dille & Kamille, Botermarkt 10", "Saturday by De Waag, Aalmarkt 21", "Shop at Herenstraat 48, Tuesday to Saturday"],
        de: ["Mittwoch bei Dille & Kamille, Botermarkt 10", "Samstag bei De Waag, Aalmarkt 21", "Geschäft in der Herenstraat 48, Dienstag bis Samstag"],
      } },
      { heading: lt("Een korte marktlooproute", "A short market walking route", "Eine kurze Markt-Wanderroute"), paragraphs: { nl: ["Start bij de Burcht voor uitzicht over het centrum en daal af richting Nieuwe Rijn. Loop langs de Koornbrug en Vismarkt en volg op marktdagen de kramen langs het water. Combineer dit met de Blauwe Steen en Pieterskerk voor een compacte wandeling door handel en stadsgeschiedenis."], en: ["Start at De Burcht for a view over the centre, then descend towards Nieuwe Rijn. Walk past Koornbrug and the historic fish market and, on market days, follow the stalls along the water. Add the Blue Stone and Pieterskerk for a compact walk through trade and city history."], de: ["Beginne an der Burcht mit Blick über das Zentrum und gehe hinunter zur Nieuwe Rijn. Die Route führt an Koornbrug und Fischmarkt vorbei und folgt an Markttagen den Ständen am Wasser. Mit Blauwe Steen und Pieterskerk entsteht ein kompakter Rundgang zu Handel und Stadtgeschichte."] } },
    ],
  },
  ...seoExpansionBlogPosts,
];

export function getLanding(slug: string): SeoLanding | undefined {
  return seoLandings.find((page) => page.slug === slug);
}

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}
