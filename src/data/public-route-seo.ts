import type { Locale } from "@/i18n/config";

type PublicRouteCopy = {
  title: string;
  subtitle: string;
  metaDescription: string;
  intro: string;
  whyChoose: string;
  highlights: Array<{ name: string; summary: string; entitySlug?: string }>;
};

export type PublicRoutePreviewData = {
  slug: string;
  image: string;
  type: "walking" | "cycling";
  approximateStops: number;
  popular: boolean;
  distance: string;
  duration: Record<Locale, string>;
  familyFriendly: boolean;
  tags: Record<Locale, string[]>;
  copy: Record<Locale, PublicRouteCopy>;
};

export const publicRoutePreviews: PublicRoutePreviewData[] = [
  {
    slug: "centrum-route",
    image: "/images/leiden/gracht.jpg",
    type: "walking",
    approximateStops: 9,
    popular: true,
    distance: "2,5 km",
    duration: { nl: "90–120 min", en: "90–120 min", de: "90–120 min" },
    familyFriendly: true,
    tags: {
      nl: ["Historisch centrum", "Rembrandt", "Lokale markt"],
      en: ["Historic centre", "Rembrandt", "Local market"],
      de: ["Altstadt", "Rembrandt", "Lokaler Markt"],
    },
    copy: {
      nl: {
        title: "Historisch Leiden te voet",
        subtitle: "Van een middeleeuwse burcht tot de straat van Rembrandt",
        metaDescription: "Verken historisch Leiden in negen verhalen. Wandel circa 2,5 km langs De Burcht, de Pieterskerk, de grachten en de geboorteplek van Rembrandt.",
        intro: "Hoe ziet Leiden eruit vanaf een middeleeuwse vesting? En wat zie je als je tussen de klinkers van de Breestraat kijkt? Op deze wandeling wisselen vergezichten en kleine sporen van het verleden elkaar af.",
        whyChoose: "Reken op anderhalf tot twee uur voor negen verhalen, met de terugweg naar het beginpunt. De Burcht heeft trappen. Je kunt ook beneden blijven. Neem bij bewoonde hofjes de tijd om vanaf de straat te kijken.",
        highlights: [
          { name: "De Burcht van Leiden", summary: "Ontdek waarom gravin Ada in 1203 op deze heuvel bescherming zocht tegen haar eigen oom.", entitySlug: "de-burcht" },
          { name: "Pieterskerk en omgeving", summary: "Een buurt vol universiteitsgeschiedenis, hofjes en verhalen over Leidse inwoners.", entitySlug: "pieterskerk" },
          { name: "Rembrandts geboorteomgeving", summary: "Ontdek waar Rembrandt opgroeide en hoe Leiden zijn jonge jaren vormde.", entitySlug: "weddesteeg" },
        ],
      },
      en: {
        title: "Historic Leiden on foot",
        subtitle: "A medieval fortress and the street where Rembrandt grew up",
        metaDescription: "Explore historic Leiden in nine stories. Walk roughly 2.5 km past De Burcht, the Pieterskerk, canals and Rembrandt’s birthplace.",
        intro: "What does Leiden look like from a medieval fortress? And what can you spot between the paving stones of Breestraat? On this walk, broad views alternate with tiny clues to the past.",
        whyChoose: "Allow an hour and a half to two hours for nine stories and the walk back to the start. De Burcht has steps. You can also stay at street level. View residential courtyards from the street.",
        highlights: [
          { name: "De Burcht of Leiden", summary: "Discover why Countess Ada fled to this hill in 1203 to escape her own uncle.", entitySlug: "de-burcht" },
          { name: "Pieterskerk quarter", summary: "University history, hidden courtyards and stories about Leiden's residents.", entitySlug: "pieterskerk" },
          { name: "Rembrandt's early neighbourhood", summary: "See where Rembrandt grew up and how Leiden shaped his early years.", entitySlug: "weddesteeg" },
        ],
      },
      de: {
        title: "Historisches Leiden zu Fuß",
        subtitle: "Von einer mittelalterlichen Burg zur Straße, in der Rembrandt aufwuchs",
        metaDescription: "Erkunde Leiden in neun Geschichten. Rund 2,5 km führen an der Burcht, der Pieterskerk, Grachten und Rembrandts Geburtsort vorbei.",
        intro: "Wie sieht Leiden von einer mittelalterlichen Festung aus? Und was verbirgt sich zwischen den Pflastersteinen der Breestraat? Auf diesem Spaziergang wechseln sich weite Ausblicke und kleine Spuren der Vergangenheit ab.",
        whyChoose: "Plane für neun Geschichten und den Rückweg zum Ausgangspunkt anderthalb bis zwei Stunden ein. Zur Burcht führen Treppen. Du kannst auch unten bleiben. Betrachte bewohnte Hofjes von der Straße aus.",
        highlights: [
          { name: "De Burcht van Leiden", summary: "Erfahre, warum Gräfin Ada 1203 auf diesem Hügel Schutz vor ihrem eigenen Onkel suchte.", entitySlug: "de-burcht" },
          { name: "Pieterskerk-Viertel", summary: "Universitätsgeschichte, Hofjes und Geschichten über Leidener Bewohner.", entitySlug: "pieterskerk" },
          { name: "Rembrandts frühes Viertel", summary: "Entdecke, wo Rembrandt aufwuchs und wie Leiden seine Jugend prägte.", entitySlug: "weddesteeg" },
        ],
      },
    },
  },
  {
    slug: "buiten-de-stad",
    image: "/images/leiden/molen.jpg",
    type: "cycling",
    approximateStops: 8,
    popular: false,
    distance: "5,1 km",
    duration: { nl: "75–105 min", en: "75–105 min", de: "75–105 min" },
    familyFriendly: false,
    tags: {
      nl: ["Fietsroute", "Groen", "Wetenschap"],
      en: ["Cycling route", "Green spaces", "Science"],
      de: ["Fahrradroute", "Grün", "Wissenschaft"],
    },
    copy: {
      nl: {
        title: "Singels & Stad op de fiets",
        subtitle: "Molens, stadspoorten en de tuinen van de universiteit",
        metaDescription: "Ontdek Leiden op de fiets met acht verhalen en een ronde van circa 5,1 km langs molens, oude stadspoorten, het Rapenburg en het Plantsoen.",
        intro: "Volg de oude stadsrand en ontdek wat de molenaar, de poortwachter en de plantkundige aan het water hadden. Vergelijk onderweg de Morspoort met de Zijlpoort, twee totaal verschillende ontwerpen van dezelfde architect.",
        whyChoose: "De afstand is inclusief de terugweg. Stap af bij voetgangerszones en zet je fiets stil om de verhalen te openen. De Hortus en het Academiegebouw delen een ingang aan het Rapenburg. Op 3 oktober vervangt Leidens Ontzet de Hortus en kan de stad druk of deels afgesloten zijn.",
        highlights: [
          { name: "Leidse singels", summary: "Fiets langs het water en bekijk de historische binnenstad vanuit een rustiger perspectief." },
          { name: "Hortus en universiteitsbuurt", summary: "Een gebied waar botaniek, onderwijs en eeuwenoude gebouwen samenkomen.", entitySlug: "hortus-botanicus" },
          { name: "Wetenschap en stad", summary: "Ontdek waarom kennis en onderzoek zo sterk met Leiden verbonden zijn." },
        ],
      },
      en: {
        title: "Canals & City by bike",
        subtitle: "Windmills, city gates and the university gardens",
        metaDescription: "Discover Leiden by bike with eight stories on a roughly 5.1 km circuit past windmills, historic gates, Rapenburg and the Plantsoen park.",
        intro: "Trace the old city limits to see how millers, gatekeepers and botanists used the water. Compare Morspoort and Zijlpoort, two strikingly different gates by the same architect.",
        whyChoose: "The distance includes the return to your starting point. Dismount in pedestrian areas and stop before opening stories. The Hortus and Academy Building share an approach on Rapenburg. On 3 October, the Relief of Leiden replaces the Hortus. Expect crowds and possible closures.",
        highlights: [
          { name: "Leiden's canal ring", summary: "Cycle beside the water and view the old centre from a calmer perspective." },
          { name: "Hortus and university quarter", summary: "A district where botany, education and centuries-old buildings meet.", entitySlug: "hortus-botanicus" },
          { name: "Science and the city", summary: "Discover why knowledge and research are so closely connected to Leiden." },
        ],
      },
      de: {
        title: "Stadt und Grachten mit dem Rad",
        subtitle: "Windmühlen, Stadttore und der Universitätsgarten",
        metaDescription: "Erkunde Leiden per Rad. Acht Geschichten auf einer rund 5,1 km langen Runde führen zu Windmühlen, Stadttoren, dem Rapenburg und dem Park Plantsoen.",
        intro: "Folge der alten Stadtgrenze und entdecke, wie Müller, Torwächter und Botaniker das Wasser nutzten. Vergleiche Morspoort und Zijlpoort, zwei sehr unterschiedliche Tore desselben Architekten.",
        whyChoose: "Die Strecke umfasst den Rückweg. Steige in Fußgängerzonen ab und halte zum Lesen an. Hortus und Akademiegebäude liegen am selben Zugang am Rapenburg. Am 3. Oktober ersetzt die Befreiung Leidens den Hortus. Dann kann es voll sein und Sperrungen geben.",
        highlights: [
          { name: "Leidener Singeln", summary: "Fahre am Wasser entlang und erlebe die Altstadt aus einer ruhigeren Perspektive." },
          { name: "Hortus und Universitätsviertel", summary: "Ein Gebiet, in dem Botanik, Bildung und alte Gebäude zusammentreffen.", entitySlug: "hortus-botanicus" },
          { name: "Wissenschaft und Stadt", summary: "Entdecke, warum Forschung und Wissen so eng mit Leiden verbunden sind." },
        ],
      },
    },
  },
  {
    slug: "markt-en-ambacht",
    image: "/images/leiden/koornbrug.webp",
    type: "walking",
    approximateStops: 8,
    popular: false,
    distance: "3,6 km",
    duration: { nl: "90–120 min", en: "90–120 min", de: "90–120 min" },
    familyFriendly: true,
    tags: {
      nl: ["Markt", "Ambacht", "Lokaal eten"],
      en: ["Market", "Craft", "Local food"],
      de: ["Markt", "Handwerk", "Lokales Essen"],
    },
    copy: {
      nl: {
        title: "Markt & Ambacht",
        subtitle: "Van graan op de brug tot laken in de keurhal",
        metaDescription: "Loop circa 3,6 km door Leiden langs handel en ambacht. Ontdek waar kooplieden hun graan droog hielden, textiel lieten keuren en hun waar wogen.",
        intro: "Volg de weg van grondstof naar eindproduct. Onder de kap van de Koornbrug werd graan verkocht. In een klein huis aan de Middelstegracht hoor je wat de textielnijverheid betekende voor een arbeidersgezin.",
        whyChoose: "De wandeling telt acht verhalen en de afstand is inclusief de terugweg. Op woensdag en zaterdag is er doorgaans markt. Een bezoek aan Schaapsvishandel is een extra uitstapje. Controleer de openingstijden voor je naar de winkel loopt.",
        highlights: [
          { name: "Vismarkt", summary: "Een centraal plein waar handel en dagelijks stadsleven al lang samenkomen.", entitySlug: "vismarkt" },
          { name: "Koornbrug", summary: "Een herkenbare plek die herinnert aan de eeuwenlange graanhandel in Leiden.", entitySlug: "koornbrug" },
          { name: "Museum Het Leids Wevershuis", summary: "Een klein huis waar de werkplaats en de woonkamer samenkwamen.", entitySlug: "wevershuis" },
        ],
      },
      en: {
        title: "Market & Craft",
        subtitle: "From grain on the bridge to wool in the cloth hall",
        metaDescription: "Walk roughly 3.6 km through Leiden’s trading past. Discover how merchants kept grain dry, had cloth inspected and weighed their goods.",
        intro: "Trace the journey from raw material to finished goods. Grain changed hands beneath the roof of the Koornbrug. A small house on Middelstegracht shows what the textile industry meant for a working family.",
        whyChoose: "This walk includes eight stories and the return to your starting point. Market days are usually Wednesday and Saturday. A visit to Schaapsvishandel is an optional detour. Check opening hours before walking to the shop.",
        highlights: [
          { name: "Vismarkt", summary: "A central square where trade and everyday city life have long come together.", entitySlug: "vismarkt" },
          { name: "Koornbrug", summary: "A distinctive reminder of Leiden's centuries of grain trading.", entitySlug: "koornbrug" },
          { name: "Museum Het Leids Wevershuis", summary: "A small house where a family’s workshop and living space came together.", entitySlug: "wevershuis" },
        ],
      },
      de: {
        title: "Markt & Handwerk",
        subtitle: "Vom Korn auf der Brücke zum Tuch in der Prüfhalle",
        metaDescription: "Erkunde auf rund 3,6 km den Leidener Handel. Entdecke, wo Kaufleute ihr Getreide trocken hielten, Stoffe prüfen und Waren wiegen ließen.",
        intro: "Folge dem Weg vom Rohstoff zur fertigen Ware. Unter dem Dach der Koornbrug wechselte Getreide den Besitzer. Ein kleines Haus an der Middelstegracht zeigt, was die Textilarbeit für eine Arbeiterfamilie bedeutete.",
        whyChoose: "Der Rundgang umfasst acht Geschichten und den Rückweg. Mittwochs und samstags ist normalerweise Markt. Ein Besuch bei Schaapsvishandel ist ein zusätzlicher Abstecher. Prüfe vorher die Öffnungszeiten.",
        highlights: [
          { name: "Vismarkt", summary: "Ein zentraler Platz, an dem Handel und städtischer Alltag zusammenkommen.", entitySlug: "vismarkt" },
          { name: "Koornbrug", summary: "Ein markanter Ort, der an Leidens jahrhundertelangen Getreidehandel erinnert.", entitySlug: "koornbrug" },
          { name: "Museum Het Leids Wevershuis", summary: "Ein kleines Haus, in dem Werkstatt und Wohnraum zusammengehörten.", entitySlug: "wevershuis" },
        ],
      },
    },
  },
];

export function getPublicRoutePreview(slug: string): PublicRoutePreviewData | undefined {
  return publicRoutePreviews.find((route) => route.slug === slug);
}
