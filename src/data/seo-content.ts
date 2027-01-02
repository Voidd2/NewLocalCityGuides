import { leidenTrial } from "./city-pages";
import { betaEnabled } from "../lib/beta";
import type { Locale } from "@/i18n/config";
import { seoExpansionBlogPosts } from "./seo-blog-expansion";

export type LocalizedText = Record<Locale, string>;

interface EditorialLink {
  href: string;
  label: LocalizedText;
}

export interface ContentSection {
  link?: EditorialLink;
  // Keep the paid directions and their public alternative together when reordering sections.
  preview?: { text: LocalizedText; link: EditorialLink };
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
  related: [string, string];
  title: LocalizedText;
  description: LocalizedText;
  excerpt: LocalizedText;
  category: LocalizedText;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  image: string;
  imageSize: [width: number, height: number];
  imageAlt: LocalizedText;
  thumbnail?: string;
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
    secondaryCta: lt("Bekijk de stadswandeling", "Explore the Leiden walking tour", "Zum Stadtrundgang durch Leiden"),
    secondaryHref: "/leiden-tours",
    sections: [
      {
        link: {
          href: "/blog/leiden-market-days-schaapsvishandel",
          label: lt("Marktdagen en lokale hapjes", "Market days and local food", "Markttage und Spezialitäten"),
        },
        heading: lt("Een ochtend aan de Nieuwe Rijn", "A morning on the Nieuwe Rijn", "Ein Vormittag am Nieuwe Rijn"),
        paragraphs: {
          nl: ["Op woensdag en zaterdag staan de marktkramen langs het water. Haal een warme stroopwafel en zoek de Koornbrug met zijn twee daken. Op een rustige dag zie je vanaf de kade de bogen van de brug het best."],
          en: ["On Wednesdays and Saturdays, market stalls line the canal. Pick up a warm stroopwafel and look for the two roofs of the Koornbrug. On quieter days, the quay gives you a clear view of the arches underneath."],
          de: ["Mittwochs und samstags stehen Marktstände am Wasser. Hol dir eine warme Stroopwafel und halte nach den beiden Dächern der Koornbrug Ausschau. An ruhigeren Tagen siehst du die Brückenbögen vom Ufer aus besonders gut."],
        },
      },
      {
        link: {
          href: "/blog/leiden-rainy-day",
          label: lt("Tips voor Leiden bij regen", "What to do in Leiden on a rainy day", "Ausflugsziele in Leiden bei Regen"),
        },
        heading: lt("Een tuin of een tempel aan het Rapenburg", "A garden or a temple on Rapenburg", "Garten oder Tempel am Rapenburg"),
        paragraphs: {
          nl: ["Aan dezelfde gracht vind je twee heel verschillende plekken. In de Hortus botanicus loop je van de kleine vakken met planten in de Clusiustuin naar de tropische kassen. Bij regen kun je in het Rijksmuseum van Oudheden in de centrale hal de Egyptische tempel van Taffeh bekijken."],
          en: ["Two very different sights sit along this canal. At the Hortus botanicus, walk from the small planting beds of the Clusius Garden into tropical glasshouses. If it rains, step inside the National Museum of Antiquities to see the Egyptian Temple of Taffeh in the central hall."],
          de: ["An derselben Gracht liegen zwei ganz unterschiedliche Ausflugsziele. Im Hortus botanicus führen die Wege von den kleinen Beeten des Clusiusgartens zu tropischen Gewächshäusern. Bei Regen kannst du im Rijksmuseum van Oudheden in der Eingangshalle den ägyptischen Tempel von Taffeh besichtigen."],
        },
      },
    ],
    faq: [
      {
        question: lt("Wat kan ik in een halve dag doen?", "What can I do in half a day?", "Was kann ich in einem halben Tag unternehmen?"),
        answer: lt(
          "Combineer het uitzicht vanaf De Burcht met een lunch aan de Nieuwe Rijn. Bewaar een uitgebreid museumbezoek voor een volgende keer.",
          "Pair the view from De Burcht with lunch on the Nieuwe Rijn. Save a longer museum visit for another day.",
          "Verbinde den Ausblick von der Burcht mit einem Mittagessen am Nieuwe Rijn. Für ein großes Museum lohnt sich ein eigener Besuch.",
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
    title: lt("Wandelroute door Leiden langs 13 haltes", "Leiden walking tour with films at 13 stops", "Stadtrundgang durch Leiden mit Kurzfilmen"),
    description: betaEnabled ? lt(
      "Volg de Leidse wandelroute langs 13 historische haltes. Kies je eigen startpunt. Met een gratis account krijg je tijdens de bèta de hele gids.",
      "See De Burcht and the covered Koornbrug on a self-guided city walk. During the beta, a free account gives you the full Leiden guide and all 20 films.",
      "Entdecke die Koornbrug und die Burcht auf einem Rundweg mit 13 Stationen. Mit einem kostenlosen Konto siehst du in der Beta alle 20 Filme.",
    ) : lt(
      "Wandel door de Leidse binnenstad langs dertien haltes met verhalen en korte films. Begin waar het jou uitkomt en plan zelf een pauze of museumbezoek.",
      "See De Burcht and the covered Koornbrug on a self-guided city walk. Try the welcome film and one of the 13 stops with a free account.",
      "Erkunde die Altstadt auf eigene Faust. Mit einem kostenlosen Konto siehst du den Begrüßungsfilm und einen Film an einer der 13 Stationen.",
    ),
    eyebrow: lt("Te voet door de binnenstad", "Self-guided city walk", "13 Stationen in der Altstadt"),
    intro: betaEnabled ? lt(
      "Sta je bij de Waag of zit je nog in de trein? Open de gids op je telefoon en kies waar je wilt beginnen. Met een gratis account kun je tijdens de bèta de hele route lopen en alle 20 films bekijken.",
      "Why does the Koornbrug have two roofs? Stand by the canal and watch the story of the bridge on your phone. During the beta, a free account unlocks the whole walk and all 20 films.",
      "Warum hat die Koornbrug zwei Dächer? Schau dir am Ufer der Gracht die Geschichte der Brücke auf dem Handy an. Mit einem kostenlosen Konto kannst du während der Beta die ganze Runde gehen und alle 20 Filme sehen.",
    ) : lt(
      "Sta je bij de Waag of zit je nog in de trein? Probeer de wandeling op je telefoon. Met een gratis account zie je de introductiefilm en de film bij één halte. Je kiest zelf wanneer je begint.",
      "Why does the Koornbrug have two roofs? Choose the bridge as your first stop and watch its story on your phone. A free account includes the welcome film and one stop of your choice.",
      "Warum hat die Koornbrug zwei Dächer? Wähle die Brücke als erste Station und schau dir ihre Geschichte auf dem Handy an. Mit einem kostenlosen Konto siehst du den Begrüßungsfilm und den Film zu einer Station deiner Wahl.",
    ),
    image: "/images/routes/10002-leiden-canal-pieterskerk.jpg",
    primaryCta: leidenTrial.start,
    primaryHref: "/trial",
    secondaryCta: leidenTrial.sample,
    secondaryHref: leidenTrial.sampleHref,
    sections: [
      {
        heading: betaEnabled
          ? lt("Op weg naar je eerste halte", "Walk to your first stop", "Auf zur ersten Station")
          : lt("Wandel naar je proefhalte", "Walk to your trial stop", "Geh zu deiner Probestation"),
        paragraphs: {
          nl: [leidenTrial.arrival.nl, "De films zijn Engels gesproken. Kies voor onderweg Nederlandse, Engelse of Duitse ondertitels."],
          en: [leidenTrial.arrival.en, "The films are narrated in English. Choose English, Dutch or German subtitles for the walk."],
          de: [leidenTrial.arrival.de, "Die Filme sind auf Englisch. Wähle unterwegs deutsche, englische oder niederländische Untertitel."],
        },
        link: {
          href: "/blog/self-guided-walking-tour-leiden",
          label: lt("Praktische tips voor wandelen met je telefoon", "How to pick a starting point and use GPS", "Tipps zu Startpunkt und GPS auf dem Handy"),
        },
      },
      {
        link: {
          href: "/blog/leiden-in-one-day",
          label: lt("Zo plan je een dag in Leiden", "How to plan a day in Leiden", "So planst du einen Tag in Leiden"),
        },
        heading: lt("Je eigen startpunt op de ronde", "Where can I start near the market?", "Wo kann ich am Markt starten?"),
        paragraphs: {
          nl: ["Sta je al bij de Waag? In de volledige stadsgids kun je de wandeling daar beginnen. Kies een van de dertien haltes en neem onderweg de tijd voor een koffie of een museumbezoek."],
          en: ["Look for De Waag, the old weigh house by the water. In the full guide, select De Waag to start the loop here. You can join at any of the 13 stops and pause for a coffee or a museum visit whenever you like."],
          de: ["Halte am Wasser Ausschau nach der alten Stadtwaage. Wähle im vollständigen Stadtführer „De Waag“, um hier loszugehen. Du kannst an jeder der 13 Stationen einsteigen und jederzeit eine Pause für einen Kaffee oder einen Museumsbesuch einlegen."],
        },
      },
    ],
    faq: [
      {
        question: lt("Kan ik de wandeling zonder gps doen?", "Can I walk without GPS?", "Kann ich ohne GPS losgehen?"),
        answer: betaEnabled ? lt(
          "Ja. Kies je startpunt zelf en open de films bij de haltes of thuis. Je hoeft je locatie niet te delen.",
          "Yes. Choose your starting point and watch the films at each stop or at home. You can keep location sharing off.",
          "Ja. Wähle deinen Startpunkt selbst und sieh dir die Filme an den Stationen oder zu Hause an. Du musst deinen Standort nicht teilen.",
        ) : lt(
          "Ja. Kies zelf één proefhalte en tik op ‘Ik ben er’ om de film te openen. Dat werkt ook thuis. Bij de volledige rondwandeling kies je je startpunt zelf.",
          "Yes. Choose one trial stop and tap “Arrived” to play the film, even from home. On the full circuit you can also choose your starting point without sharing your location.",
          "Ja. Wähle eine Station zum Ausprobieren und tippe auf „Ich bin da“, um den Film zu öffnen. Das geht auch zu Hause. Auf der ganzen Runde kannst du deinen Startpunkt selbst wählen.",
        ),
      },
      {
        question: lt("Zijn alle films gratis?", "Are all the films free?", "Sind alle Filme kostenlos?"),
        answer: leidenTrial.offer,
      },
    ],
  },
];

export const blogPosts: BlogPost[] = [
  {
    slug: "leiden-in-one-day",
    related: ["self-guided-walking-tour-leiden", "best-museums-leiden"],
    title: lt("Dagje Leiden met De Burcht, markt en musea", "One day in Leiden with a walk and a museum", "Ein Tag in Leiden mit Markt und Museum"),
    description: lt(
      "Een dagje Leiden op eigen tempo. Wandel in 2 tot 3 uur langs De Burcht en de grachten, lunch aan de Nieuwe Rijn en kies een museum voor de middag.",
      "Plan a day in Leiden with a 2 to 3 hour walk past De Burcht and the canals, lunch by the Nieuwe Rijn and a museum of your choice in the afternoon.",
      "Ein Tag in Leiden auf eigene Faust. Plane 2 bis 3 Stunden für die Burcht und die Grachten ein, iss am Nieuwe Rijn und besuche danach ein Museum.",
    ),
    excerpt: lt(
      "Begin met het uitzicht vanaf De Burcht. Trek voor de wandeling 2 tot 3 uur uit en kies na de lunch één museum. Op woensdag en zaterdag kun je onderweg ook over de markt.",
      "Start with the view from De Burcht. Allow 2 to 3 hours for the walk and pick one museum for the afternoon. On Wednesdays and Saturdays, stop at the market along the way.",
      "Genieße zuerst den Ausblick von der Burcht. Plane für den Spaziergang 2 bis 3 Stunden ein und wähle für den Nachmittag ein Museum. Mittwochs und samstags kannst du unterwegs über den Markt schlendern.",
    ),
    category: lt("Dagplanning", "Trip planning", "Tagesplanung"),
    publishedAt: "2026-09-24",
    updatedAt: "2026-12-31",
    readingMinutes: 2,
    image: "/images/leiden/haven.jpg",
    imageSize: [2200, 1467],
    imageAlt: lt("Boten en huizen aan het water in Leiden", "Boats and waterfront houses in Leiden", "Boote und Häuser am Wasser in Leiden"),
    sections: [
      {
        preview: {
          text: lt(
            "Begin met het uitzicht vanaf de ringmuur. Welke kerktoren herken je straks vanaf de straat? In 1203 zocht gravin Ada hier bescherming toen haar oom Willem de macht opeiste. Lees het fragment op je telefoon voor je de trap op gaat.",
            "Start with the view from the circular wall. Which church tower will you recognise from the street later? In 1203 Countess Ada took refuge here when her uncle Willem challenged her rule. Read the excerpt on your phone before climbing the steps.",
            "Beginne mit dem Blick von der Ringmauer. Welchen Kirchturm erkennst du später von der Straße aus wieder? 1203 suchte Gräfin Ada hier Schutz, als ihr Onkel Willem die Macht beanspruchte. Lies die Leseprobe auf dem Handy, bevor du die Treppe hinaufgehst.",
          ),
          link: { href: leidenTrial.sampleHref, label: leidenTrial.sample },
        },
        heading: lt("Begin de ochtend op de Burcht", "A morning at De Burcht", "Vormittag an der Burcht"), paragraphs: { nl: ["Start bij de Burcht. Vanaf de heuvel zie je hoe compact het centrum is en liggen de Nieuwe Rijn en Hooglandse Kerk vlakbij. Loop daarna via de Koornbrug naar de Vismarkt. Op woensdag en zaterdag vult de markt de kades en bruggen. Op andere dagen is de historische structuur van het plein beter zichtbaar.", "Volg vervolgens de route richting Pieterskerk. De omliggende straten, het Gravensteen en het Rapenburg laten in korte afstand verschillende lagen van de stad zien."], en: ["Start at De Burcht. From the hill you can see how compact the centre is, with Nieuwe Rijn and Hooglandse Kerk close by. Continue across Koornbrug to the fish market. On Wednesday and Saturday the market fills the quays and bridges. On other days the historic layout is easier to see.", "Continue towards Pieterskerk. The surrounding lanes, Gravensteen and Rapenburg reveal several layers of the city within a short distance."], de: ["Beginne an der Burcht. Vom Hügel erkennst du, wie kompakt das Zentrum ist. Nieuwe Rijn und Hooglandse Kerk liegen direkt daneben. Gehe über die Koornbrug zum Fischmarkt. Mittwochs und samstags füllt der Markt die Ufer und Brücken, an anderen Tagen ist die historische Platzstruktur besser sichtbar.", "Weiter geht es zur Pieterskerk. Die umliegenden Gassen, das Gravensteen und der Rapenburg zeigen auf kurzer Strecke verschiedene Epochen der Stadt."] } },
      {
        link: {
          href: "/leiden/schaapsvishandel",
          label: lt("Bekijk de viskraam en openingstijden", "Find the fish stall and opening times", "Fischstand und Öffnungszeiten ansehen"),
        },
        heading: lt("Lunch aan de gracht", "Lunch by the canal", "Mittagspause am Wasser"), paragraphs: {
        nl: ["Loop voor een lunch aan het water naar de Nieuwe Rijn. Op woensdag vind je de viskar van Schaapsvishandel bij Dille & Kamille aan de Botermarkt. Op zaterdag staat de kar bij De Waag aan de Aalmarkt."],
        en: ["Head to Nieuwe Rijn for lunch by the canal. On Wednesdays the Schaapsvishandel fish stall is by Dille & Kamille on Botermarkt. On Saturdays it is beside De Waag on Aalmarkt."],
        de: ["Für eine Mittagspause am Wasser gehst du zur Nieuwe Rijn. Mittwochs steht der Fischwagen von Schaapsvishandel bei Dille & Kamille am Botermarkt, samstags bei De Waag am Aalmarkt."],
      } },
      {
        heading: lt("Een middag in het museum", "An afternoon at the museum", "Ein Nachmittag im Museum"),
        paragraphs: {
          nl: ["Kies één museum voor de middag. Sta voor de Egyptische tempel in het Rijksmuseum van Oudheden, zoek de vroege schilderijen van Rembrandt in Museum De Lakenhal of stap het Anatomisch Theater van Rijksmuseum Boerhaave binnen.", "Wil je T. rex Trix zien? Kies bij Naturalis in het museumoverzicht voor ‘Bus of lopen’. Je kunt de route bekijken vanaf de plek waar je nu bent."],
          en: ["Pick one museum for the afternoon. See the Egyptian temple in the National Museum of Antiquities, find early paintings by Rembrandt at Museum De Lakenhal or step into the Anatomical Theatre at Rijksmuseum Boerhaave.", "Want to see Trix the T. rex? Choose ‘Bus or walk’ under Naturalis in our museum guide to find a route from where you are."],
          de: ["Wähle ein Museum für den Nachmittag. Besuche den ägyptischen Tempel im Rijksmuseum van Oudheden, suche frühe Werke von Rembrandt im Museum De Lakenhal oder betritt das Anatomische Theater im Rijksmuseum Boerhaave.", "Du möchtest Trix, den T. rex, sehen? Wähle in der Museumsübersicht bei Naturalis „Bus oder zu Fuß“ für den Weg von deinem Standort aus."],
        },
        link: { href: "/blog/best-museums-leiden", label: lt("Vergelijk musea en plan je route", "Compare museums and find your route", "Museen vergleichen und Route planen") },
        bullets: { nl: ["Reken op 2 tot 3 uur wandelen, exclusief museum", "Controleer openingstijden op de officiële website", "Kies voor de lunch een plek aan de Nieuwe Rijn"], en: ["Allow 2 to 3 hours of walking, excluding the museum", "Check opening hours on the official website", "Pick a lunch spot on the Nieuwe Rijn"], de: ["Plane 2 bis 3 Stunden Gehzeit ohne Museum ein", "Öffnungszeiten auf der offiziellen Website prüfen", "Plane eine Mittagspause am Nieuwe Rijn ein"] } },
    ],
  },
  {
    slug: "self-guided-walking-tour-leiden",
    related: ["leiden-in-one-day", "leiden-with-children"],
    title: lt("Zelf wandelen in Leiden met je telefoon", "How to walk through Leiden with your phone", "Mit dem Handy zu Fuß durch Leiden"),
    description: lt("Zo bereid je een stadswandeling in Leiden met je telefoon voor. Kies een startpunt, gebruik gps als je wilt en plan een pauze aan de gracht.", "Plan a self-guided walk in Leiden on your phone. Learn how to pick a starting point, use GPS if you want to and take a break by the canal.", "So klappt dein Stadtrundgang durch Leiden mit dem Handy. Wähle einen Startpunkt, nutze bei Bedarf GPS und plane eine Pause an der Gracht."),
    excerpt: lt("Kies waar je begint en lees wat je nodig hebt om de stad op je eigen tempo te ontdekken.", "Choose where to begin and find out what to bring for a walk at your own pace.", "Wähle deinen Startpunkt und erfahre, was du für deinen Spaziergang brauchst."),
    category: lt("Wandeltips", "Walking tips", "Tipps zum Rundgang"),
    publishedAt: "2026-09-24",
    updatedAt: "2026-12-31",
    readingMinutes: 2,
    image: "/images/leiden/straat.jpg",
    imageSize: [1400, 1051],
    imageAlt: lt("Fietsers in een smalle straat in Leiden", "Cyclists on a narrow street in Leiden", "Radfahrer in einer schmalen Straße in Leiden"),
    sections: [
      { link: { href: "/trial", label: leidenTrial.start }, heading: lt("Voor je vertrekt", "Before you leave", "Vor dem Aufbruch"), paragraphs: {
        nl: ["Laad je telefoon op en neem oortjes mee om de historische verhalen op straat te kunnen volgen. De films hebben een Engelse vertelstem. Je kunt ondertitels kiezen in het Nederlands, Engels of Duits.", leidenTrial.offer.nl],
        en: ["Charge your phone and bring headphones so you can follow the stories on a busy street. The films have English narration and subtitles in English, Dutch and German.", leidenTrial.offer.en],
        de: ["Lade dein Handy auf und nimm Kopfhörer mit, damit du die Geschichten auch in einer belebten Straße verstehst. Die Filme sind auf Englisch mit deutschen, englischen und niederländischen Untertiteln.", leidenTrial.offer.de],
      } },
      { link: { href: "/leiden-tours", label: lt(
        "Bekijk de stadswandeling met 13 haltes",
        "See the Leiden city walk with films at 13 stops",
        "Stadtrundgang durch Leiden mit 13 Stationen ansehen",
      ) }, heading: lt("Een startpunt kiezen", "Finding a starting point", "Einen Startpunkt wählen"), paragraphs: {
        nl: ["De volledige wandeling vormt één ronde. Kom je vanaf de markt, dan is de Waag een handig startpunt. Heb je net de Hortus bezocht? Begin dan daar en volg de ronde vanaf de tuin."],
        en: ["The full walk is a single circuit. If you have been browsing the market, De Waag is a handy starting point. Just visited the Hortus? Pick up the walk at the garden instead."],
        de: ["Der vollständige Spaziergang ist ein Rundweg. Nach einem Marktbesuch bietet sich die Waag als Startpunkt an. Wenn du gerade im Hortus warst, kannst du direkt am Garten beginnen."],
      } },
      { link: { href: "/routes/centrum-route", label: lt(
        "Minder tijd? Bekijk de centrumwandeling met 9 haltes",
        "Short on time? Explore the 9-stop walk through the centre",
        "Wenig Zeit? Altstadtrundgang mit 9 Stationen ansehen",
      ) }, heading: lt("Gps en een pauze onderweg", "Using GPS and taking breaks", "GPS und Pausen unterwegs"), paragraphs: {
        nl: ["Kies zelf een halte of deel je locatie om een startpunt in de buurt te vinden. Wijst de gps naar de verkeerde kant van de gracht? Kijk eerst welke brug je nodig hebt en controleer de gevel op de foto.", "Zoek voor een film een rustige plek naast de looproute. Aan de Nieuwe Rijn kan het op woensdag en zaterdag extra druk zijn door de markt."],
        en: ["Select a stop yourself or share your location to find a nearby starting point. If GPS puts you on the wrong side of a canal, check where the nearest crossing is and compare the building with its photo.", "Step out of the flow of people before starting a film. The market can make the Nieuwe Rijn busy on Wednesdays and Saturdays."],
        de: ["Wähle eine Station selbst oder teile deinen Standort, um einen nahen Startpunkt zu finden. Zeigt das GPS die falsche Seite der Gracht an? Schau nach der nächsten Brücke und vergleiche die Fassade mit dem Foto.", "Such dir zum Anschauen eines Films einen ruhigen Platz abseits der Passanten. Am Nieuwe Rijn ist wegen des Markts mittwochs und samstags besonders viel los."],
      } },
    ],
  },
  {
    slug: "leiden-market-days-schaapsvishandel",
    related: ["weekend-in-leiden", "free-things-to-do-leiden"],
    title: lt("Marktdagen in Leiden: woensdag, zaterdag en Schaapsvishandel", "Leiden market days: Wednesday, Saturday and Schaapsvishandel", "Markttage in Leiden: Mittwoch, Samstag und Schaapsvishandel"),
    description: lt(
      "Wanneer is er markt in Leiden? Vind de tijden van de woensdagmarkt en zaterdagmarkt en de plek van de viskraam van Schaapsvishandel op beide dagen.",
      "When is Leiden market open? Find Wednesday and Saturday market hours and the location of the Schaapsvishandel fish stall on each day.",
      "Wann ist Markt in Leiden? Hier findest du die Zeiten am Mittwoch und Samstag und den jeweiligen Standort des Fischstands von Schaapsvishandel.",
    ),
    excerpt: lt("Plan de markt op het juiste moment en vind Schaapsvishandel ook buiten marktdagen.", "Time your market visit and find Schaapsvishandel even outside market days.", "Den Markt passend planen und Schaapsvishandel auch außerhalb der Markttage finden."),
    category: lt("Markt & lokaal", "Market & local", "Markt & lokal"),
    publishedAt: "2026-09-24",
    updatedAt: "2026-12-21",
    readingMinutes: 2,
    image: "/images/locations/10021-vismarkt-leiden.jpg",
    imageSize: [2200, 1716],
    imageAlt: lt("Historische foto van de Vismarkt in Leiden", "Historic photograph of the Vismarkt in Leiden", "Historische Aufnahme des Vismarkts in Leiden"),
    sources: [
      { label: lt("De Leidse markt", "Leiden market", "Leidener Markt"), url: "https://www.visitleiden.nl/nl/doen/winkelen/de-leidse-markt" },
      { label: lt("Locaties van Schaapsvishandel", "Schaapsvishandel locations", "Standorte von Schaapsvishandel"), url: "https://schaapsvishandel.nl/nl/bezoek-ons" },
    ],
    sections: [
      { link: { href: "/routes/markt-en-ambacht", label: lt(
        "Bekijk de wandeling langs de markt en de oude Waag",
        "Preview the walk past the market and the old weigh house",
        "Spaziergang am Markt und an der alten Stadtwaage ansehen",
      ) }, heading: lt("Wanneer is er markt in Leiden?", "When is the market in Leiden?", "Wann ist Markt in Leiden?"), paragraphs: {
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
      {
        preview: {
          text: lt(
            "Wil je voor de lunch nog iets van de stad zien? Kijk bij de Koornbrug vanaf de kade hoeveel daken je telt. Vraag kinderen wat handelaren hier droog wilden houden. De naam van de brug geeft het antwoord weg.",
            "Have time to explore before lunch? Count the roofs of the Koornbrug from the quay. Ask the kids what traders needed to keep dry here. The Dutch name gives it away – koorn means grain.",
            "Noch Zeit vor dem Mittagessen? Zählt vom Ufer aus die Dächer der Koornbrug. Was wollten die Händler hier trocken halten? Der Name der Brücke verrät es, denn „koorn“ bedeutet Getreide.",
          ),
          link: { href: "/leiden", label: lt("Wandelen door het centrum van Leiden", "Walk through historic Leiden", "Spaziergang durch die Altstadt von Leiden") },
        },
        heading: lt("Te voet rond de markt", "On foot around the market", "Rund um den Markt zu Fuß"), paragraphs: { nl: ["Start bij de Burcht voor uitzicht over het centrum en daal af richting Nieuwe Rijn. Loop langs de Koornbrug en Vismarkt en volg op marktdagen de kramen langs het water. Combineer dit met de Blauwe Steen en Pieterskerk voor een compacte wandeling door handel en stadsgeschiedenis."], en: ["Start at De Burcht for a view over the centre, then descend towards Nieuwe Rijn. Walk past Koornbrug and the historic fish market and, on market days, follow the stalls along the water. Add the Blue Stone and Pieterskerk for a compact walk through trade and city history."], de: ["Beginne an der Burcht mit Blick über das Zentrum und gehe hinunter zur Nieuwe Rijn. Die Route führt an Koornbrug und Fischmarkt vorbei und folgt an Markttagen den Ständen am Wasser. Mit Blauwe Steen und Pieterskerk entsteht ein kompakter Rundgang zu Handel und Stadtgeschichte."] } },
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
