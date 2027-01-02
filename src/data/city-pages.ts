import type { Locale } from "@/i18n/config";
import { betaEnabled } from "../lib/beta";
import { sampleLink } from "../lib/sample-walk";

type Localized = Record<Locale, string>;
const t = (nl: string, en: string, de: string): Localized => ({ nl, en, de });

export const leidenTrial = {
  sampleHref: sampleLink(0, true),
  start: betaEnabled
    ? t("Start de gratis wandeling", "Start your free walk", "Rundgang kostenlos starten")
    : t("Probeer de wandeling gratis", "Start your free trial", "Rundgang kostenlos testen"),
  sample: t("Lees een fragment over De Burcht", "Read an excerpt about De Burcht", "Eine Leseprobe zur Burcht"),
  offer: betaEnabled ? t(
    "Tijdens de bèta krijg je met een gratis account de volledige stadsgids van Leiden met 13 haltes en alle 20 films. Tickets voor musea en rondvaarten koop je apart.",
    "During the beta, a free account gives you the full Leiden guide with 13 stops and all 20 films. Museum tickets and canal cruises are sold separately.",
    "Während der Beta erhältst du mit einem kostenlosen Konto den kompletten Stadtführer für Leiden mit 13 Stationen und allen 20 Filmen. Tickets für Museen und Grachtenfahrten kaufst du separat.",
  ) : t(
    "Met een gratis account bekijk je de introductiefilm en de film bij één halte naar keuze. De volledige route en de overige films horen bij de betaalde gids.",
    "A free account gives you the introduction and a film at one stop of your choice. The full route and the remaining films are part of the paid guide.",
    "Mit einem kostenlosen Konto siehst du den Einführungsfilm und einen Film an einer Station deiner Wahl. Die ganze Route und die übrigen Filme gehören zum kostenpflichtigen Stadtführer.",
  ),
  arrival: betaEnabled ? t(
    "Kies zelf een eerste halte of deel je locatie om de dichtstbijzijnde te vinden. Bekijk de film ter plekke of alvast thuis. Je kunt onderweg op elk moment pauzeren.",
    "Pick a starting point or share your location to find the nearest stop. Watch the film there or at home before you head out. Pause the walk whenever you like.",
    "Wähle deine erste Station selbst oder teile deinen Standort, um die nächste zu finden. Schau dir den Film vor Ort oder schon zu Hause an. Du kannst jederzeit eine Pause machen.",
  ) : t(
    "Deel je locatie om de dichtstbijzijnde halte te vinden of kies zelf een plek. Wandel erheen en tik op ‘Ik ben er’. Daarmee leg je je proefhalte vast en start je de film. Dat kan ook thuis.",
    "Share your location to find the nearest stop or choose one yourself. Walk there and tap “Arrived” to confirm your one free stop and play the film. You can also do this from home.",
    "Gib deinen Standort frei, um die nächste Station zu finden, oder wähle selbst eine aus. Geh dorthin und tippe auf „Ich bin da“. Damit legst du deine Probestation fest und startest den Film. Das geht auch von zu Hause.",
  ),
};

export const leidenHub = {
  title: t("Stadswandeling Leiden langs 13 haltes", "Leiden city walk with 13 self-guided stops", "Stadtrundgang Leiden mit 13 Stationen"),
  heading: t("Stadswandeling door Leiden", "Self-guided walking tour of Leiden", "Stadtrundgang durch Leiden"),
  eyebrow: t("Op eigen tempo · Historisch centrum", "At your pace · Historic centre", "Im eigenen Tempo · Altstadt"),
  description: betaEnabled ? t(
    "Wandel van De Burcht naar de Waag of kies zelf je startpunt in Leiden. Met een gratis account krijg je tijdens de bèta de hele gids met 20 films.",
    "Explore Leiden on foot from De Burcht, De Waag or any stop you like. A free account gives you the full guide and all 20 films during the beta.",
    "Erkunde Leiden zu Fuß ab der Burcht, der Waage oder einer anderen Station. Mit einem kostenlosen Konto bekommst du in der Beta den ganzen Guide mit 20 Filmen.",
  ) : t(
    "Begin bij De Burcht, de Waag of een andere halte. Wandel op je eigen tempo met films op je telefoon. Probeer de introductie en één halte met een gratis account.",
    "Start your self-guided Leiden walking tour at De Burcht, De Waag or another stop. Try the intro and one stop on your phone with a free account.",
    "Starte an der Burcht, der Waage oder einer anderen Station. Erkunde Leiden im eigenen Tempo. Teste mit einem kostenlosen Konto den Einstieg und eine Station.",
  ),
  intro: t(
    "Waarom staat er een vesting op een heuvel midden in Leiden? Laat de kinderen eerst raden. Ontdek samen wat er met gravin Ada gebeurde en wandel langs de grachten op je eigen tempo. Tijd voor een ijsje? Je gaat verder wanneer jullie er zin in hebben.",
    "Why is there a fortress on a hill in the middle of Leiden? Let the kids guess first. Discover what happened to Countess Ada, then follow the canals at your own pace. Stop for ice cream and pick up the story when you’re ready.",
    "Warum steht mitten in Leiden eine Burg auf einem Hügel? Lass die Kinder zuerst raten. Entdeckt zusammen, was Gräfin Ada widerfuhr, und schlendert an den Grachten entlang. Lust auf ein Eis? Ihr entscheidet, wann es weitergeht.",
  ),
  trialHint: betaEnabled ? t(
    "Hele gids gratis tijdens de bèta · Account nodig",
    "Full guide free during the beta · Account required",
    "Ganzer Stadtführer in der Beta kostenlos · Konto erforderlich",
  ) : t(
    "Gratis account · Introductiefilm en één halte",
    "Free account · Introduction and one stop",
    "Kostenloses Konto · Einführung und eine Station",
  ),
  imageAlt: t(
    "De verlichte Koornbrug over de Nieuwe Rijn in Leiden bij schemering",
    "The covered Koornbrug lit up at dusk over the Nieuwe Rijn in Leiden",
    "Die beleuchtete Koornbrug über dem Nieuwe Rijn in Leiden bei Dämmerung",
  ),
  accessTitle: t("Zo werkt de wandeling", "How the walk works", "So funktioniert der Rundgang"),
  burcht: t(
    "In 1203 zocht gravin Ada haar toevlucht in De Burcht toen haar oom Willem de macht opeiste. Vanaf de ringmuur kijk je nu uit over de daken van Leiden.",
    "In 1203 Countess Ada sought refuge in De Burcht when her uncle Willem challenged her rule. Today the circular wall gives you a view over the rooftops of Leiden.",
    "Als ihr Onkel Willem die Macht beanspruchte, suchte Gräfin Ada 1203 Schutz in der Burcht. Von der Ringmauer blickst du heute über die Dächer von Leiden.",
  ),
  filmTitle: t("Bekijk de introductie", "Watch the introduction", "Einführung ansehen"),
  film: t(
    "Maak een gratis account aan of log in. De korte introductiefilm laat je kennismaken met Leiden. Je hoort een Engelse vertelstem en kunt Nederlandse, Engelse of Duitse ondertitels kiezen.",
    "Create a free account or sign in. Get to know Leiden in a short introduction with English narration and a choice of English, Dutch or German subtitles.",
    "Erstelle ein kostenloses Konto oder melde dich an. Lerne Leiden in einem kurzen Film kennen. Du hörst eine englische Erzählstimme und kannst deutsche, englische oder niederländische Untertitel wählen.",
  ),
  stopTitle: betaEnabled
    ? t("Kies je startpunt", "Choose where to start", "Startpunkt wählen")
    : t("Kies één proefhalte", "Pick one stop to try", "Eine Station ausprobieren"),
  guideTitle: t("Volledige gids", "Full guide", "Kompletter Stadtführer"),
  guide: betaEnabled ? leidenTrial.offer : t(
    "De betaalde gids bevat de volledige route langs dertien haltes en alle films. Combineer de wandeling met een rondvaart of stap onderweg een museum binnen.",
    "The paid guide includes the full route with thirteen stops and all the films. Leave time for a canal cruise or step inside a museum along the way.",
    "Der kostenpflichtige Stadtführer enthält die ganze Route mit dreizehn Stationen und alle Filme. Plane unterwegs eine Grachtenfahrt oder einen Museumsbesuch ein.",
  ),
  moreTitle: t("Verder op pad in Leiden", "More to explore in Leiden", "Noch mehr von Leiden entdecken"),
  links: [
    { href: "/leiden/attractions/de-burcht", title: t("De Burcht beklimmen", "Climb up to De Burcht", "Hinauf zur Burcht") },
    { href: "/blog/leiden-market-days-schaapsvishandel", title: t("Naar de markt op woensdag of zaterdag", "Visit the market on Wednesday or Saturday", "Mittwochs oder samstags auf den Markt") },
    { href: "/city-guide-leiden", title: t("Een dag in Leiden plannen", "Plan a day in Leiden", "Einen Tag in Leiden planen") },
    { href: "/blog/leiden-with-children", title: t("Leiden met kinderen", "Leiden with children", "Leiden mit Kindern") },
    { href: "/leiden/things-to-do", title: t("Wat te doen in Leiden", "Things to do in Leiden", "Sehenswertes in Leiden") },
    { href: "/blog/leiden-rainy-day", title: t("Tips voor een regenachtige dag", "Leiden on a rainy day", "Leiden bei Regen") },
    { href: "/leiden-tours", title: t("Wandelen door het centrum", "Walks in the city centre", "Spaziergänge im Zentrum") },
    { href: "/blog/best-museums-leiden", title: t("Welk museum past bij jou?", "Which museum should you visit?", "Welches Museum passt zu dir?") },
    { href: "/blog/weekend-in-leiden", title: t("Een weekend in Leiden", "A weekend in Leiden", "Ein Wochenende in Leiden") },
    { href: "/leiden/schaapsvishandel", title: t("Haring proeven bij Schaapsvishandel", "Try Dutch herring at Schaapsvishandel", "Hering bei Schaapsvishandel probieren") },
  ],
};

export const thingsToDo = {
  title: t("Wat te doen in Leiden: ideeën voor je bezoek", "Things to do in Leiden: ideas for your visit", "Aktivitäten in Leiden: Ideen für deinen Besuch"),
  description: t("Ontdek wat je kunt doen in Leiden: historische plekken, musea, markten, wandelroutes en lokale stops voor één dag of weekend.", "Discover things to do in Leiden: historic places, museums, markets, walks and local stops for a day or weekend.", "Entdecke Aktivitäten in Leiden: historische Orte, Museen, Märkte, Rundgänge und lokale Stopps für einen Tag oder ein Wochenende."),
  intro: t("Leiden is compact: veel bekende plekken liggen op loopafstand van elkaar. Combineer een wandeling door het historische centrum met één museum, de markt of een rustige stop langs de singels.", "Leiden is compact: many well-known places are within walking distance. Combine a historic-centre walk with one museum, the market or a quiet stop along the outer canals.", "Leiden ist kompakt: Viele bekannte Orte liegen nah beieinander. Verbinde einen Altstadtspaziergang mit einem Museum, dem Markt oder einer ruhigen Pause an der Singel."),
  ideas: [
    {
      title: t("Verken de binnenstad te voet", "Explore the old town on foot", "Die Altstadt zu Fuß entdecken"),
      text: betaEnabled ? leidenHub.description : t("Bekijk de introductiefilm met een gratis account en probeer één halte. Je telefoon kan de dichtstbijzijnde plek voorstellen. Je kunt ook zelf kiezen.", "Watch the introduction with a free account and try one stop. Your phone can suggest the nearest spot or you can pick one yourself.", "Mit einem kostenlosen Konto kannst du den Einführungsfilm ansehen und eine Station testen. Lass dir die nächste Station vorschlagen oder wähle selbst."),
      href: "/leiden-tours",
      label: t("Bekijk de wandelroute met 13 haltes", "Explore the 13-stop walk", "Rundgang mit 13 Stationen ansehen"),
    },
    {
      title: t("Zoek de torens vanaf De Burcht", "Spot the towers from De Burcht", "Türme von der Burcht aus suchen"),
      text: leidenHub.burcht,
      href: leidenTrial.sampleHref,
      label: leidenTrial.sample,
    },
    {
      title: t("Kies één museum", "Choose one museum", "Ein Museum auswählen"),
      text: t("Liever een tempel uit Egypte of de geschiedenis van de Leidse lakenhandel? Vergelijk het Rijksmuseum van Oudheden, De Lakenhal en andere musea.", "An Egyptian temple or the story of Leiden’s cloth trade? Compare the National Museum of Antiquities, De Lakenhal and other museums.", "Ein ägyptischer Tempel oder die Geschichte des Leidener Tuchhandels? Vergleiche das Rijksmuseum van Oudheden, De Lakenhal und weitere Museen."),
      href: "/blog/best-museums-leiden",
      label: t("Vergelijk de Leidse musea", "Compare Leiden’s museums", "Museen in Leiden vergleichen"),
    },
    {
      title: t("Proef iets op de markt", "Try a market snack", "Auf dem Markt probieren"),
      text: t("Op woensdag en zaterdag vind je langs de Nieuwe Rijn kramen met onder meer vis en poffertjes. Rond feestdagen kan de markt verschuiven.", "On Wednesdays and Saturdays, try fresh fish or poffertjes, little Dutch pancakes, along the Nieuwe Rijn. Market days can change around public holidays.", "Mittwochs und samstags findest du am Nieuwe Rijn unter anderem Fisch und Poffertjes, kleine niederländische Pfannkuchen. An Feiertagen können sich die Markttage ändern."),
      href: "/blog/leiden-market-days-schaapsvishandel",
      label: t("Bekijk marktdagen en standplaatsen", "Find market days and stalls", "Markttage und Standorte ansehen"),
    },
    {
      title: t("Maak er een speurtocht van", "Turn the walk into a treasure hunt", "Eine kleine Schatzsuche machen"),
      text: t("Wie ziet als eerste een brug met een dak? Laat kinderen om de beurt een detail aanwijzen dat de anderen moeten vinden.", "Who can spot a bridge with a roof first? Let the kids take turns choosing a detail for everyone else to find.", "Wer entdeckt zuerst eine Brücke mit Dach? Lasst die Kinder abwechselnd ein Detail aussuchen, das die anderen finden sollen."),
      href: "/blog/leiden-with-children",
      label: t("Meer tips voor Leiden met kinderen", "More ideas for Leiden with kids", "Weitere Tipps für Leiden mit Kindern"),
    },
  ],
};

export const schaapsvisPage = {
  title: t("Schaap’s Vishandel en de markt in Leiden", "Schaap’s fish shop and Leiden market stall", "Schaaps Fischladen und Marktstand in Leiden"),
  description: t("Vind de viswinkel aan de Herenstraat en de marktkar op woensdag bij de Botermarkt en zaterdag bij De Waag. Met openingstijden en wandelroute.", "Find the fish shop on Herenstraat and the market stall on Botermarkt on Wednesdays and by De Waag on Saturdays. Includes hours and walking directions.", "Finde den Fischladen an der Herenstraat und den Marktstand mittwochs am Botermarkt, samstags bei De Waag. Mit Öffnungszeiten und Fußweg."),
  intro: t("Een broodje haring of een portie kibbeling bij de gracht? Gerrit Schaap opende de zaak in 1938. Cor Haasnoot nam haar in 1957 over en behield de naam Schaap. Op marktdagen wisselt de kar van plek.", "Fancy a herring roll or some kibbeling, Dutch battered fish, by the canal? Gerrit Schaap opened the shop in 1938. Cor Haasnoot took over in 1957 and kept the Schaap name. The stall moves between two quays.", "Lust auf ein Heringsbrötchen oder Kibbeling, kleine Stücke Fisch im Backteig, an der Gracht? Gerrit Schaap eröffnete den Laden 1938. Cor Haasnoot übernahm ihn 1957 und behielt den Namen Schaap. Der Stand wechselt je nach Markttag den Platz."),
  shop: t("De viswinkel", "Fish shop", "Fischgeschäft"),
  wednesday: t("Woensdagmarkt", "Wednesday market", "Mittwochsmarkt"),
  saturday: t("Zaterdagmarkt", "Saturday market", "Samstagsmarkt"),
  shopHours: t("Di–vr 09.00–18.00 · za 09.00–17.00", "Tue–Fri 09:00–18:00 · Sat 09:00–17:00", "Di–Fr 09:00–18:00 · Sa 09:00–17:00"),
  marketHours: t("08.30–17.00 uur", "08:30–17:00", "08:30–17:00 Uhr"),
  footnote: t("De route naar een marktkraam brengt je naar het herkenningspunt ernaast. Controleer bij feestdagen en evenementen of de tijden of standplaatsen afwijken.", "Walking directions take you to the landmark beside each market stall. Check for changes to hours and locations on holidays and during events.", "Die Wegbeschreibung führt zum Orientierungspunkt direkt neben dem Marktstand. An Feiertagen und bei Veranstaltungen können sich Zeiten und Standorte ändern."),
  mapCta: t("Looproute", "Walking directions", "Fußweg"),
  official: t("Bekijk actuele openingstijden", "Check current opening hours", "Aktuelle Öffnungszeiten prüfen"),
  marketGuide: t("Marktdagen en proeftips in Leiden", "Market days and local food in Leiden", "Markttage und Spezialitäten in Leiden"),
};
