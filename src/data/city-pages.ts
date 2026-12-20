import type { Locale } from "@/i18n/config";

type Localized = Record<Locale, string>;
const t = (nl: string, en: string, de: string): Localized => ({ nl, en, de });

export const leidenHub = {
  title: t("Leiden ontdekken: routes, bezienswaardigheden en lokale verhalen", "Discover Leiden: routes, sights and local stories", "Leiden entdecken: Routen, Sehenswürdigkeiten und lokale Geschichten"),
  description: t("Plan een dag of weekend in Leiden met zelfgeleide routes, bezienswaardigheden, marktdagen en lokale tips.", "Plan a day or weekend in Leiden with self-guided routes, sights, market days and local tips.", "Plane einen Tag oder ein Wochenende in Leiden mit selbstgeführten Routen, Sehenswürdigkeiten, Markttagen und lokalen Tipps."),
  intro: t("Gebruik deze pagina als startpunt voor je bezoek. Bekijk eerst wat je wilt zien, kies daarna een route en open onderweg alleen de verhalen waar je tijd voor hebt.", "Use this page as the starting point for your visit. Decide what you want to see, choose a route and open only the stories you have time for along the way.", "Nutze diese Seite als Ausgangspunkt für deinen Besuch. Wähle zuerst deine Ziele, dann eine Route und öffne unterwegs nur die Geschichten, für die du Zeit hast."),
  cards: [
    { title: t("Stadsgids Leiden", "Leiden city guide", "Leiden-Reiseführer"), text: t("Praktische planning voor één dag of een weekend, met musea, grachten, hofjes en marktdagen.", "Practical planning for a day or weekend, including museums, canals, courtyards and market days.", "Praktische Planung für einen Tag oder ein Wochenende mit Museen, Grachten, Höfen und Markttagen."), href: "/city-guide-leiden" },
    { title: t("Tours en wandelroutes", "Tours and walking routes", "Touren und Rundgänge"), text: t("Vergelijk de centrumroute, Markt & Ambacht en een langere route langs de singels.", "Compare the city-centre route, Market & Craft and a longer route along the outer canals.", "Vergleiche die Zentrumsroute, Markt & Handwerk und eine längere Route entlang der Singel."), href: "/leiden-tours" },
    { title: t("Wat te doen in Leiden", "Things to do in Leiden", "Aktivitäten in Leiden"), text: t("Een compacte selectie voor historie, musea, wandelen en lokale plekken.", "A compact selection covering history, museums, walking and local places.", "Eine kompakte Auswahl zu Geschichte, Museen, Spaziergängen und lokalen Orten."), href: "/leiden/things-to-do" },
    { title: t("Een echte lokale visboer", "A true local fishmonger", "Ein echter lokaler Fischhändler"), text: t("Ontdek Schaapsvishandel, een Leidse familiezaak sinds 1938: woensdag en zaterdag op de markt, dinsdag tot en met zaterdag aan de Herenstraat.", "Discover Schaapsvishandel, a Leiden family business since 1938: at the market on Wednesdays and Saturdays and on Herenstraat from Tuesday to Saturday.", "Entdecke Schaapsvishandel, einen Leidener Familienbetrieb seit 1938: mittwochs und samstags auf dem Markt, Dienstag bis Samstag in der Herenstraat."), href: "/leiden/schaapsvishandel" },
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
      title: t("Een gratis wandeling van 15 minuten", "Take a free 15-minute walk", "Kostenloser Rundgang in 15 Minuten"),
      text: t(
        "Lees drie verhalen op weg van de Burcht naar de Koornbrug. Vergelijk bij de brug een oude prent met het uitzicht van nu. Je hebt geen account nodig.",
        "Read three stories on the way from De Burcht to the Koornbrug. At the bridge, compare an old print with the view today. No account needed.",
        "Lies auf dem Weg von der Burcht zur Koornbrug drei Geschichten. Vergleiche an der Brücke eine alte Ansicht mit dem Blick von heute. Du brauchst kein Konto.",
      ),
      href: "/sample",
    },
  ],
};

export const schaapsvisPage = {
  title: t("Schaapsvishandel in Leiden", "Schaapsvishandel in Leiden", "Schaapsvishandel in Leiden"),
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
