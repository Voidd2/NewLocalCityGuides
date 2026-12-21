import type { Locale } from "@/i18n/config";

type Localized = Record<Locale, string>;
const t = (nl: string, en: string, de: string): Localized => ({ nl, en, de });

export const leidenHub = {
  title: t("Stadswandeling Leiden op je eigen tempo", "Self-guided walking tour of Leiden", "Leiden auf eigene Faust zu Fuß entdecken"),
  heading: t("Stadswandeling door Leiden", "Self-guided walking tour of Leiden", "Stadtrundgang durch Leiden"),
  eyebrow: t("Op eigen tempo · Historisch centrum", "At your pace · Historic centre", "Im eigenen Tempo · Altstadt"),
  description: t(
    "Plan je eigen dagje Leiden met een stadswandeling op je telefoon. Volg verhalen langs de grachten, los met kinderen kijkvragen op en pauzeer wanneer je wilt.",
    "Plan your day in Leiden with a self-guided walk on your phone. Discover stories by the canals, solve clues with the kids and stop for a break whenever you like.",
    "Plane deinen Tag in Leiden mit einem Stadtrundgang auf dem Handy. Entdecke Geschichten an den Grachten, löse mit Kindern Rätsel und mach nach Lust und Laune Pause.",
  ),
  intro: t(
    "Waarom staat er een vesting op een heuvel midden in Leiden? Laat de kinderen eerst raden. Ontdek samen wat er met gravin Ada gebeurde en wandel langs de grachten op je eigen tempo. Tijd voor een ijsje? Je gaat verder wanneer jullie er zin in hebben.",
    "Why is there a fortress on a hill in the middle of Leiden? Let the kids guess first. Discover what happened to Countess Ada, then follow the canals at your own pace. Stop for ice cream and pick up the story when you’re ready.",
    "Warum steht mitten in Leiden eine Burg auf einem Hügel? Lass die Kinder zuerst raten. Entdeckt zusammen, was Gräfin Ada widerfuhr, und schlendert an den Grachten entlang. Lust auf ein Eis? Ihr entscheidet, wann es weitergeht.",
  ),
  start: t("Begin bij De Burcht", "Start at De Burcht", "An der Burcht starten"),
  pricing: t("Bekijk de stadsgids", "Explore the city guide", "Zum Stadtführer"),
  imageAlt: t(
    "De verlichte Koornbrug over de Nieuwe Rijn in Leiden bij schemering",
    "The covered Koornbrug lit up at dusk over the Nieuwe Rijn in Leiden",
    "Die beleuchtete Koornbrug über dem Nieuwe Rijn in Leiden bei Dämmerung",
  ),
  accessTitle: t("Zo werkt de wandeling", "How the walk works", "So funktioniert der Rundgang"),
  firstStop: t(
    "Probeer de eerste halte gratis. Lees onder aan de trap hoe gravin Ada hier bescherming zocht. Je kunt het verhaal op je telefoon volgen en daarna naar boven klimmen voor het uitzicht.",
    "Try the first stop for free. At the foot of the steps, read how Countess Ada sought refuge here. You can follow the story on your phone before climbing up for a view over the rooftops.",
    "Die erste Station ist kostenlos. Lies am Fuß der Treppe auf deinem Handy, wie Gräfin Ada hier Zuflucht suchte. Für den Blick über die Dächer kannst du anschließend hinaufsteigen.",
  ),
  filmTitle: t("Introductiefilm", "Introduction video", "Einführungsfilm"),
  film: t(
    "Log in of maak een gratis account aan om de introductiefilm en de film bij De Burcht te bekijken. Beide zijn Engels gesproken, met Nederlandse ondertitels.",
    "Sign in or create a free account to watch the introduction and the film about De Burcht. Both have English narration and subtitles.",
    "Melde dich an oder erstelle ein kostenloses Konto. So kannst du den Einführungsfilm und den Film zur Burcht auf Englisch mit deutschen Untertiteln ansehen.",
  ),
  guideTitle: t("Volledige gids", "Full guide", "Kompletter Stadtführer"),
  guide: t(
    "Met de betaalde gids kies je een startpunt en volg je de kaart langs dertien haltes. Combineer de wandeling met een rondvaart of stap onderweg een museum binnen.",
    "With the paid guide, pick a starting point and follow the map to thirteen stops. Leave time for a canal cruise or step inside a museum along the way.",
    "Mit dem kostenpflichtigen Stadtführer wählst du deinen Startpunkt und folgst der Karte zu dreizehn Stationen. Plane unterwegs eine Grachtenfahrt oder einen Museumsbesuch ein.",
  ),
  moreTitle: t("Verder op pad in Leiden", "More to explore in Leiden", "Noch mehr von Leiden entdecken"),
  links: [
    { href: "/city-guide-leiden", title: t("Een dag in Leiden plannen", "Plan a day in Leiden", "Einen Tag in Leiden planen") },
    { href: "/blog/leiden-with-children", title: t("Leiden met kinderen", "Leiden with children", "Leiden mit Kindern") },
    { href: "/leiden/things-to-do", title: t("Wat te doen in Leiden", "Things to do in Leiden", "Sehenswertes in Leiden") },
    { href: "/blog/leiden-rainy-day", title: t("Tips voor een regenachtige dag", "Leiden on a rainy day", "Leiden bei Regen") },
    { href: "/leiden-tours", title: t("Wandelen door het centrum", "Walks in the city centre", "Spaziergänge im Zentrum") },
    { href: "/leiden/schaapsvishandel", title: t("Haring proeven bij Schaapsvishandel", "Try Dutch herring at Schaapsvishandel", "Hering bei Schaapsvishandel probieren") },
  ],
};

export const thingsToDo = {
  title: t("Wat te doen in Leiden: ideeën voor je bezoek", "Things to do in Leiden: ideas for your visit", "Aktivitäten in Leiden: Ideen für deinen Besuch"),
  description: t("Ontdek wat je kunt doen in Leiden: historische plekken, musea, markten, wandelroutes en lokale stops voor één dag of weekend.", "Discover things to do in Leiden: historic places, museums, markets, walks and local stops for a day or weekend.", "Entdecke Aktivitäten in Leiden: historische Orte, Museen, Märkte, Rundgänge und lokale Stopps für einen Tag oder ein Wochenende."),
  intro: t("Leiden is compact: veel bekende plekken liggen op loopafstand van elkaar. Combineer een wandeling door het historische centrum met één museum, de markt of een rustige stop langs de singels.", "Leiden is compact: many well-known places are within walking distance. Combine a historic-centre walk with one museum, the market or a quiet stop along the outer canals.", "Leiden ist kompakt: Viele bekannte Orte liegen nah beieinander. Verbinde einen Altstadtspaziergang mit einem Museum, dem Markt oder einer ruhigen Pause an der Singel."),
  ideas: [
    { title: t("Loop door het historische centrum", "Walk through the historic centre", "Durch die Altstadt spazieren"), text: t("Verbind De Burcht, de Vismarkt, Pieterskerk en het Rapenburg in een compacte wandeling.", "Link De Burcht, the fish market, Pieterskerk and Rapenburg in one compact walk.", "Verbinde Burcht, Fischmarkt, Pieterskerk und Rapenburg zu einem kompakten Rundgang."), href: "/routes" },
    { title: t("Kies één museum", "Choose one museum", "Ein Museum auswählen"), text: t("Plan voldoende tijd voor een museum en houd de rest van de dag flexibel met de interactieve kaart.", "Allow enough time for one museum and keep the rest of your day flexible with the interactive map.", "Plane genug Zeit für ein Museum ein und bleibe mit der interaktiven Karte flexibel."), href: "/map" },
    { title: t("Bezoek de markt", "Visit the market", "Den Markt besuchen"), text: t("De centrum­markt vindt normaal plaats op woensdag en zaterdag. Rond feestdagen kunnen tijden veranderen.", "The city-centre market normally takes place on Wednesday and Saturday. Times may change around public holidays.", "Der Innenstadtmarkt findet normalerweise mittwochs und samstags statt. Rund um Feiertage können sich Zeiten ändern."), href: "/blog/leiden-market-days-schaapsvishandel" },
    {
      title: t("Probeer de eerste halte bij De Burcht", "Try the first stop at De Burcht", "Die erste Station an der Burcht entdecken"),
      text: t(
        "Lees het verhaal van De Burcht gratis zonder account. Met een gratis account bekijk je ook de introductiefilm en de film bij De Burcht. Voor de overige haltes en films heb je de betaalde gids nodig.",
        "Read the story of De Burcht for free without signing up. A free account lets you watch the introduction and the film about De Burcht. The other stops and films require the paid guide.",
        "Lies die Geschichte der Burcht kostenlos ohne Anmeldung. Mit einem kostenlosen Konto kannst du auch den Einführungsfilm und den Film zur Burcht ansehen. Für die weiteren Stationen und Filme brauchst du den kostenpflichtigen Stadtführer.",
      ),
      href: "/sample",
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
  route: t("Wandelroute Markt & Ambacht", "Market & Craft walk", "Rundgang Markt & Handwerk"),
};
