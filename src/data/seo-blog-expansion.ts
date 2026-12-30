import type { BlogPost, LocalizedText } from "./seo-content";
import { leidenTrial } from "./city-pages";

const lt = (nl: string, en: string, de: string): LocalizedText => ({ nl, en, de });

const visitLeidenSource = {
  label: lt("Praktische tips voor een dag in Leiden", "Visitor information for Leiden", "Praktische Informationen für Leiden"),
  url: "https://www.visitleiden.nl/nl/doen",
};

export const seoExpansionBlogPosts: BlogPost[] = [
  {
    slug: "leiden-with-children",
    related: ["free-things-to-do-leiden", "self-guided-walking-tour-leiden"],
    title: lt("Leiden met kinderen: musea, routes en pauzes", "Leiden with children: museums, walks and breaks", "Leiden mit Kindern: Museen, Wege und Pausen"),
    description: lt("Praktische gids voor Leiden met kinderen, met kindvriendelijke musea, korte wandelingen, parken en een haalbare dagindeling.", "A practical guide to Leiden with children, including family-friendly museums, short walks, parks and a realistic itinerary.", "Praktischer Guide für Leiden mit Kindern: familienfreundliche Museen, kurze Wege, Parks und ein entspannter Tagesplan."),
    excerpt: lt("Combineer één echte publiekstrekker met een korte stadsroute en genoeg ruimte om te spelen.", "Combine one major attraction with a short city walk and enough time to play.", "Eine große Attraktion, ein kurzer Stadtrundgang und genügend Zeit zum Spielen."),
    category: lt("Met kinderen", "Family travel", "Mit Kindern"),
    publishedAt: "2026-09-27",
    updatedAt: "2026-12-21",
    readingMinutes: 2,
    image: "/images/locations/10020-de-burcht-leiden.jpg",
    imageSize: [3300, 2304],
    imageAlt: lt("De ronde muur van de Burcht tussen de bomen", "The circular wall of De Burcht among the trees", "Die Ringmauer der Burcht zwischen den Bäumen"),
    sections: [
      {
        heading: lt("Wat kun je in Leiden met kinderen doen?", "What can you do in Leiden with children?", "Was kann man in Leiden mit Kindern machen?"),
        paragraphs: {
          nl: ["Leiden werkt goed voor gezinnen omdat het centrum compact is en musea, grachten en pleinen dicht bij elkaar liggen. Kies voor één groot museum en maak de rest van de dag licht: een korte route door het centrum, uitzicht vanaf de Burcht en een pauze aan het water.", "Naturalis is een logische keuze voor natuur en dinosaurussen. Rijksmuseum Boerhaave draait om wetenschap en experimenten, terwijl het Rijksmuseum van Oudheden kinderen meeneemt naar Egyptenaren, Romeinen en andere oude culturen. Controleer leeftijdsadvies, familieworkshops en tickets altijd bij het museum zelf."],
          en: ["Leiden suits families because the compact centre puts museums, canals and squares close together. Pick one major museum and keep the rest of the day flexible: follow a short city walk, climb De Burcht for a view and leave time for a break by the water.", "Naturalis is an obvious choice for nature and dinosaurs. Rijksmuseum Boerhaave focuses on science and experiments, while the National Museum of Antiquities introduces children to Egyptians, Romans and other ancient cultures. Always check age guidance, family activities and tickets with the museum itself."],
          de: ["Leiden eignet sich gut für Familien, weil Museen, Grachten und Plätze im kompakten Zentrum nah beieinander liegen. Wähle ein großes Museum und plane den Rest locker: einen kurzen Rundgang, den Ausblick von der Burcht und eine Pause am Wasser.", "Naturalis ist eine gute Wahl für Natur und Dinosaurier. Im Rijksmuseum Boerhaave geht es um Wissenschaft und Experimente, während das Rijksmuseum van Oudheden Kinder zu Ägyptern, Römern und anderen alten Kulturen mitnimmt. Altersangaben, Familienprogramme und Tickets solltest du immer direkt beim Museum prüfen."],
        },
      },
      {
        preview: {
          text: lt(
            "Laat de kinderen de route even bepalen. Wie ziet een brug met een dak of een gevel met een jaartal? Spreek af dat de vinder de volgende opdracht mag verzinnen. Bewaar na twee of drie opdrachten tijd voor iets lekkers aan de gracht.",
            "Put the kids in charge for a while. Who can spot a bridge with a roof or a year on a façade? Let whoever finds it set the next challenge. After two or three rounds, stop for a treat by the canal.",
            "Lasst die Kinder eine Weile führen. Wer entdeckt eine Brücke mit Dach oder eine Jahreszahl an einem Haus? Wer etwas findet, darf sich die nächste Aufgabe ausdenken. Nach zwei oder drei Runden ist Zeit für eine Pause an der Gracht.",
          ),
          link: { href: "/leiden-tours", label: lt("Zo werkt de wandeling op je telefoon", "How the walk works on your phone", "So läuft der Rundgang auf dem Handy ab") },
        },
        heading: lt("Een haalbare familieroute", "A realistic family route", "Eine entspannte Familienroute"),
        paragraphs: {
          nl: ["Begin waar je bent. Klim bij De Burcht naar de ronde muur, zoek de overdekte brug over de gracht en wandel naar de Pieterskerk. Liever eerst naar de dinosaurussen? Kies bij Naturalis ‘Bus of lopen’ om de route vanaf je eigen plek te bekijken. Op woensdag en zaterdag kun je de markt toevoegen, maar reken dan op meer drukte.", "Laat kinderen onderweg een brug, gevelsteen of hofjespoort zoeken. Wie ziet als eerste de twee gekruiste sleutels van Leiden?"],
          en: ["Start wherever you are. Climb up to the circular wall at De Burcht, look for the covered bridge over the canal and walk on to Pieterskerk. Dinosaurs first? Select ‘Bus or walk’ for Naturalis to plan your journey from where you are. Add the market on Wednesday or Saturday, but expect larger crowds.", "Ask children to find a bridge, a carved plaque or the entrance to a courtyard. Who can spot Leiden’s two crossed keys first?"],
          de: ["Starte dort, wo du gerade bist. Steige zur Ringmauer der Burcht hinauf, suche die überdachte Brücke und gehe weiter zur Pieterskerk. Lieber zuerst zu den Dinosauriern? Wähle bei Naturalis „Bus oder zu Fuß“ für den Weg von deinem Standort aus. Mittwochs und samstags kannst du den Markt ergänzen, musst aber mit mehr Betrieb rechnen.", "Lasst die Kinder nach einer Brücke, einem Hauszeichen oder einem Hoftor suchen. Wer entdeckt zuerst die beiden gekreuzten Schlüssel von Leiden?"],
        },
        bullets: {
          nl: ["Kies één groot museum", "Houd de stadswandeling kort en speels", "Controleer actuele kinderactiviteiten vooraf"],
          en: ["Choose one major museum", "Keep the city walk short and playful", "Check current family activities in advance"],
          de: ["Nur ein großes Museum einplanen", "Den Stadtrundgang kurz und spielerisch halten", "Aktuelle Familienangebote vorher prüfen"],
        },
      },
    ],
    faq: [
      { question: lt("Welk museum in Leiden is leuk voor kinderen?", "Which Leiden museum is good for children?", "Welches Museum in Leiden eignet sich für Kinder?"), answer: lt("Naturalis past bij natuur- en dinofans, Boerhaave bij nieuwsgierige kinderen die van wetenschap houden en het Rijksmuseum van Oudheden bij liefhebbers van Egyptenaren en Romeinen.", "Naturalis suits nature and dinosaur fans, Boerhaave curious children interested in science, and the National Museum of Antiquities young visitors fascinated by Egyptians and Romans.", "Naturalis passt zu Natur- und Dinosaurierfans, Boerhaave zu neugierigen Kindern mit Interesse an Wissenschaft und das Rijksmuseum van Oudheden zu Fans von Ägyptern und Römern.") },
      { question: lt("Kun je Leiden met een kinderwagen bezoeken?", "Can you visit Leiden with a pushchair?", "Kann man Leiden mit Kinderwagen besuchen?"), answer: lt("Veel centrumstraten zijn beloopbaar, maar bruggen, klinkers en historische gebouwen kunnen minder praktisch zijn. Controleer toegankelijkheid per museum en kies een korte wandeling.", "Much of the centre is walkable, although bridges, cobbles and historic buildings can be less convenient. Check accessibility with each museum and keep your walk short.", "Viele Wege im Zentrum sind gut begehbar, doch Brücken, Pflaster und historische Gebäude können umständlicher sein. Prüfe die Barrierefreiheit beim jeweiligen Museum und wähle eine kurze Route.") },
    ],
    sources: [visitLeidenSource, { label: lt("Leiden met kinderen", "Leiden for families", "Leiden für Familien"), url: "https://www.visitleiden.nl/en/what-to-do/With-children" }],
  },
  {
    slug: "leiden-rainy-day",
    related: ["best-museums-leiden", "weekend-in-leiden"],
    title: lt("Wat te doen in Leiden bij regen?", "What to do in Leiden on a rainy day", "Was kann man bei Regen in Leiden machen?"),
    description: lt(
      "Plan een regenachtige dag in Leiden. Kies een museum voor de ochtend, zoek beschutting op de Koornbrug en bewaar de hofjes voor een droge middag.",
      "Plan a rainy day in Leiden. Pick a museum for the morning, find shelter on the Koornbrug and save a courtyard walk for a dry afternoon.",
      "Plane einen Regentag in Leiden. Wähle ein Museum für den Vormittag, finde Schutz auf der Koornbrug und besuche die Innenhöfe bei trockenem Wetter.",
    ),
    excerpt: lt(
      "Wat doe je bij een bui en waar kun je met gemak een hele middag doorbrengen? Kies een museum en houd buitenplannen flexibel.",
      "Where can you duck out of a shower or spend a whole afternoon indoors? Pick a museum and keep outdoor plans flexible.",
      "Wo kannst du dich bei einem Schauer unterstellen oder einen Nachmittag im Trockenen verbringen? Wähle ein Museum und plane den Rest flexibel.",
    ),
    category: lt("Slecht weer", "Rainy day", "Bei Regen"),
    publishedAt: "2026-09-27",
    updatedAt: "2026-12-21",
    readingMinutes: 2,
    image: "/images/locations/10025-pieterskerk-leiden.jpg",
    imageSize: [1845, 2200],
    imageAlt: lt("De gevel van de Pieterskerk in Leiden met twee spitse torentjes", "The façade of the Pieterskerk in Leiden with two pointed turrets", "Die Fassade der Pieterskerk in Leiden mit zwei spitzen Türmchen"),
    thumbnail: "/images/museums/anatomie.jpg",
    sections: [
      {
        heading: lt("Wat doe je in Leiden als het regent?", "What should you do in Leiden when it rains?", "Was unternimmt man in Leiden bei Regen?"),
        paragraphs: {
          nl: ["Kies eerst één museum dat minimaal twee uur van je dag kan dragen. Museum De Lakenhal combineert kunst en stadsgeschiedenis, Rijksmuseum Boerhaave wetenschap, het Rijksmuseum van Oudheden archeologie en Naturalis natuur. Zo hoef je bij een stevige bui niet voortdurend van gebouw naar gebouw.", "Maak vóór of na het museum alleen een compacte centrumlus. Pieterskerk, Rapenburg en Academiegebouw liggen dicht bij elkaar. Rond Nieuwe Rijn, Koornbrug en Burcht zijn de afstanden eveneens kort, al blijft een paraplu nodig."],
          en: ["First choose one museum that can comfortably fill at least two hours. Museum De Lakenhal combines art and city history, Rijksmuseum Boerhaave science, the National Museum of Antiquities archaeology and Naturalis natural history. This avoids repeatedly crossing the city during heavy rain.", "Before or after the museum, follow only a compact centre loop. Pieterskerk, Rapenburg and the Academy Building are close together. Nieuwe Rijn, Koornbrug and De Burcht also sit within a short distance, although you will still need an umbrella."],
          de: ["Wähle zuerst ein Museum, in dem du mindestens zwei Stunden verbringen kannst. Museum De Lakenhal verbindet Kunst und Stadtgeschichte, Rijksmuseum Boerhaave Wissenschaft, das Rijksmuseum van Oudheden Archäologie und Naturalis Naturkunde. So musst du bei starkem Regen nicht ständig das Gebäude wechseln.", "Vor oder nach dem Museum genügt eine kurze Runde. Pieterskerk, Rapenburg und Akademiegebäude liegen nah beieinander. Auch Nieuwe Rijn, Koornbrug und Burcht lassen sich mit kurzen Wegen verbinden – einen Schirm brauchst du trotzdem."],
        },
      },
      {
        link: {
          href: "/leiden/places",
          label: lt("Bekijk musea en andere bezienswaardigheden", "Explore museums and other sights", "Museen und Sehenswürdigkeiten entdecken"),
        },
        heading: lt("Wat als de bui voorbij is?", "What if the rain stops?", "Was tun, wenn der Regen aufhört?"),
        paragraphs: {
          nl: ["Openingstijden, tijdelijke tentoonstellingen en beschikbare tijdsloten veranderen. Gebruik deze gids daarom om te kiezen, maar controleer op de bezoekdag de officiële museumsite. Reserveer bij populaire weekenden vooraf als het museum met tijdsloten werkt.", "Bewaar de hofjes en het Singelpark voor een droge periode. Loop bij een korte bui even onder het dak van de Koornbrug en kijk of je de bloemvormige openingen in het plafond kunt vinden."],
          en: ["Opening hours, temporary exhibitions and available time slots change. Use this guide to choose, then check the museum's official website on the day of your visit. Book ahead on busy weekends when timed entry applies.", "Save the courtyards and Singelpark for a dry spell. During a quick shower, shelter under the roof of the Koornbrug and look for the flower-shaped openings in the ceiling."],
          de: ["Öffnungszeiten, Sonderausstellungen und verfügbare Zeitfenster ändern sich. Nutze diesen Guide zur Auswahl und prüfe am Besuchstag die offizielle Museumsseite. An beliebten Wochenenden solltest du bei Zeitfenstern vorab buchen.", "Hebe dir die Höfe und den Singelpark für eine trockene Stunde auf. Bei einem kurzen Schauer kannst du dich unter dem Dach der Koornbrug unterstellen. Findest du die blütenförmigen Öffnungen in der Decke?"],
        },
      },
    ],
    faq: [
      { question: lt("Is Leiden leuk bij slecht weer?", "Is Leiden worth visiting in bad weather?", "Lohnt sich Leiden bei schlechtem Wetter?"), answer: lt("Ja. Door de compacte binnenstad kun je een groot museum combineren met korte stukken door het historische centrum.", "Yes. The compact city centre makes it easy to combine a major museum with short sections through the historic centre.", "Ja. Im kompakten Zentrum lässt sich ein großes Museum mit kurzen Wegen durch die Altstadt verbinden.") },
      { question: lt("Moet je Leidse musea reserveren?", "Should you book Leiden museums in advance?", "Sollte man Museen in Leiden vorab buchen?"), answer: lt("Dat verschilt per museum en datum. Controleer altijd de officiële website, vooral in weekenden, vakanties en bij tijdelijke tentoonstellingen.", "It depends on the museum and date. Always check the official website, especially for weekends, holidays and temporary exhibitions.", "Das hängt vom Museum und Datum ab. Prüfe besonders an Wochenenden, in Ferien und bei Sonderausstellungen die offizielle Website.") },
    ],
    sources: [visitLeidenSource, { label: lt("Overzicht van de Leidse musea", "Overview of Leiden museums", "Übersicht der Leidener Museen"), url: "https://www.visitleiden.nl/nl/cultuur/musea" }],
  },
  {
    slug: "free-things-to-do-leiden",
    related: ["leiden-with-children", "leiden-market-days-schaapsvishandel"],
    title: lt("Gratis doen in Leiden: wandeling, hofjes en uitzicht", "Free things to do in Leiden: walks, courtyards and views", "Leiden kostenlos entdecken: Wege, Höfe und Ausblicke"),
    description: lt("Ontdek gratis activiteiten in Leiden, van Burcht en grachten tot hofjes, markt en Singelpark, met een praktische wandelindeling.", "Discover free things to do in Leiden, from De Burcht and canals to courtyards, the market and Singelpark.", "Kostenlose Aktivitäten in Leiden: Burcht, Grachten, Höfe, Markt und Singelpark als praktische Route."),
    excerpt: lt("De historische binnenstad is zelf al de belangrijkste gratis bezienswaardigheid.", "The historic city centre is the city's most important free attraction in its own right.", "Die historische Innenstadt ist selbst Leidens wichtigste kostenlose Sehenswürdigkeit."),
    category: lt("Budgettips", "Budget travel", "Kostenlos"),
    publishedAt: "2026-09-27",
    updatedAt: "2026-12-21",
    readingMinutes: 2,
    image: "/images/leiden/avond.jpg",
    imageSize: [2200, 1467],
    imageAlt: lt("Terrassen langs een Leidse gracht in de avondzon", "Café terraces beside a Leiden canal in the evening sun", "Caféterrassen an einer Leidener Gracht in der Abendsonne"),
    sections: [
      {
        preview: {
          text: lt(
            "Voor het uitzicht vanaf De Burcht heb je geen kaartje nodig. Klim de trap op en kijk vanaf de ringmuur over de daken. Liever een vlakke wandeling? Bekijk de gevels aan het Rapenburg of neem een picknick mee naar het Singelpark.",
            "You don’t need a ticket for the view from De Burcht. Climb the steps and look over the rooftops from the circular wall. Prefer a level walk? Admire the houses along Rapenburg or pack a picnic for the Singelpark.",
            "Für den Blick von der Burcht brauchst du keine Eintrittskarte. Steig die Treppe hinauf und schau von der Ringmauer über die Dächer. Lieber ohne Treppen? Betrachte die Fassaden am Rapenburg oder nimm ein Picknick mit in den Singelpark.",
          ),
          link: { href: "/sample", label: leidenTrial.sample },
        },
        heading: lt("Wat kun je gratis doen in Leiden?", "What can you do in Leiden for free?", "Was kann man in Leiden kostenlos machen?"),
        paragraphs: {
          nl: ["Begin aan de gracht bij het Rijksmuseum van Oudheden. Loop langs de hoge grachtenhuizen naar de Pieterskerk en wandel door naar De Burcht. De straten, grachten en gevels vormen samen een gratis openluchtintroductie tot de stad. Vanaf de Burcht krijg je overzicht over het compacte centrum.", "Vervolg langs Nieuwe Rijn, Koornbrug en Vismarkt. Op woensdag en zaterdag geeft de markt extra sfeer zonder dat je iets hoeft te kopen. Een rondje door het Singelpark is eveneens gratis en past goed bij droog weer."],
          en: ["Start by the canal at the National Museum of Antiquities. Walk past the tall canal houses to Pieterskerk and continue to De Burcht. Streets, canals and façades form a free open-air introduction to the city, while De Burcht gives you an overview of the compact centre.", "Continue along Nieuwe Rijn, Koornbrug and the historic fish market. On Wednesday and Saturday the market adds atmosphere without requiring a purchase. A Singelpark walk is also free and works especially well in dry weather."],
          de: ["Beginne an der Gracht beim Rijksmuseum van Oudheden. Gehe an den hohen Grachtenhäusern vorbei zur Pieterskerk und weiter zur Burcht. Straßen, Grachten und Fassaden bilden eine kostenlose Einführung unter freiem Himmel. Von der Burcht bekommst du einen guten Überblick über das kompakte Zentrum.", "Weiter geht es über Nieuwe Rijn, Koornbrug und Fischmarkt. Mittwochs und samstags sorgt der Markt für zusätzliche Atmosphäre, ohne dass du etwas kaufen musst. Bei trockenem Wetter ist auch eine Runde durch den Singelpark kostenlos."],
        },
      },
      {
        heading: lt("Hofjes bezoeken met respect voor bewoners", "Visit courtyards respectfully", "Höfe respektvoll besuchen"),
        paragraphs: {
          nl: ["Sommige Leidse hofjes zijn overdag toegankelijk, maar het blijven woonplekken. Ga alleen naar binnen wanneer de poort duidelijk open is, praat zacht, blijf op de paden en fotografeer geen bewoners. Een gesloten poort is geen uitnodiging om aan te bellen.", "Kerken, ateliers en evenementen kunnen soms gratis toegankelijk zijn, maar dit wisselt per dag. Zie zulke extra's als bonus en baseer je route op openbare straten, de Burcht en het park."],
          en: ["Some Leiden courtyards are accessible during the day, but they remain residential spaces. Enter only when a gate is clearly open, keep your voice down, stay on paths and do not photograph residents. A closed gate is not an invitation to ring the bell.", "Churches, studios and events may occasionally offer free entry, but this varies. Treat them as a bonus and base your route on public streets, De Burcht and the park."],
          de: ["Einige Leidener Höfe sind tagsüber zugänglich, bleiben aber Wohnorte. Betritt sie nur bei eindeutig geöffnetem Tor, sprich leise, bleibe auf den Wegen und fotografiere keine Bewohner. An einem geschlossenen Tor solltest du nicht klingeln.", "Kirchen, Ateliers und Veranstaltungen sind gelegentlich kostenlos zugänglich, doch das ändert sich. Plane deine Route deshalb mit öffentlichen Straßen, Burcht und Park; alles Weitere ist ein Bonus."],
        },
        bullets: {
          nl: ["Burcht en uitzicht over het centrum", "Rapenburg, Nieuwe Rijn en historische bruggen", "Singelpark en respectvol bezochte hofjes"],
          en: ["De Burcht and its city-centre view", "Rapenburg, Nieuwe Rijn and historic bridges", "Singelpark and respectfully visited courtyards"],
          de: ["Burcht mit Blick über das Zentrum", "Rapenburg, Nieuwe Rijn und historische Brücken", "Singelpark und respektvoll besuchte Höfe"],
        },
      },
    ],
    faq: [
      { question: lt("Is de stadswandeling van CityWalkStories gratis?", "Is the CityWalkStories walking tour free?", "Ist der Rundgang von CityWalkStories kostenlos?"), answer: leidenTrial.offer },
      { question: lt("Kun je de Burcht van Leiden gratis bezoeken?", "Can you visit De Burcht in Leiden for free?", "Kann man die Burcht in Leiden kostenlos besuchen?"), answer: lt("De Burcht is normaal vrij toegankelijk. Controleer ter plaatse of er door werkzaamheden of evenementen tijdelijke beperkingen zijn.", "De Burcht is normally free to enter. Check locally for temporary restrictions caused by works or events.", "Die Burcht ist normalerweise frei zugänglich. Prüfe vor Ort, ob Arbeiten oder Veranstaltungen den Zugang vorübergehend einschränken.") },
      { question: lt("Zijn alle hofjes in Leiden openbaar?", "Are all Leiden courtyards public?", "Sind alle Höfe in Leiden öffentlich?"), answer: lt("Nee. Toegang en tijden verschillen en bewoners moeten rust houden. Ga alleen naar binnen wanneer een hofje duidelijk geopend is voor bezoekers.", "No. Access and hours vary and residents need privacy. Enter only when a courtyard is clearly open to visitors.", "Nein. Zugang und Zeiten unterscheiden sich, und Bewohner brauchen Ruhe. Betritt einen Hof nur, wenn er eindeutig für Besucher geöffnet ist.") },
    ],
    sources: [visitLeidenSource],
  },
  {
    slug: "weekend-in-leiden",
    related: ["leiden-market-days-schaapsvishandel", "leiden-rainy-day"],
    title: lt("Weekend Leiden: een rustige planning voor twee dagen", "A weekend in Leiden: a relaxed two-day itinerary", "Wochenende in Leiden: entspannter Plan für zwei Tage"),
    description: lt("Plan een weekend Leiden met historische binnenstad, markt, een passend museum en ruimte voor Singelpark, lokale winkels en pauzes.", "Plan a weekend in Leiden with the historic centre, market, one well-chosen museum, Singelpark and local stops.", "Plane ein Wochenende in Leiden mit Altstadt, Markt, passendem Museum, Singelpark und lokalen Pausen."),
    excerpt: lt(
      "Proef op zaterdag iets op de markt en maak op zondag tijd voor een museum en een wandeling langs de singels.",
      "Try a market snack on Saturday and make time for a museum and a walk along the canals on Sunday.",
      "Probiere am Samstag etwas auf dem Markt und nimm dir am Sonntag Zeit für ein Museum und einen Spaziergang an den Grachten.",
    ),
    category: lt("Weekend", "Weekend trip", "Wochenende"),
    publishedAt: "2026-09-27",
    updatedAt: "2026-12-21",
    readingMinutes: 2,
    image: "/images/leiden/haven.jpg",
    imageSize: [2200, 1467],
    imageAlt: lt("Boten aan de kade in de Leidse haven", "Boats moored in Leiden harbour", "Boote am Kai im Leidener Hafen"),
    sections: [
      {
        preview: {
          text: lt(
            "Plan de markt op zaterdag. Langs de Nieuwe Rijn vind je de kramen normaal tussen 08.00 en 17.00 uur. Neem iets mee voor de lunch en kies voor de middag één plek waar je rustig wilt rondkijken. Bij regen is de tempel van Taffeh in het Rijksmuseum van Oudheden een mooie aanleiding om naar binnen te gaan.",
            "Save the market for Saturday. The stalls along the Nieuwe Rijn usually open from 8 am to 5 pm. Pick up lunch and choose one place to explore in the afternoon. If it rains, head indoors to see the Temple of Taffeh in the National Museum of Antiquities.",
            "Plane den Markt für Samstag ein. Die Stände am Nieuwe Rijn öffnen in der Regel von 8 bis 17 Uhr. Hol dir dort etwas zum Mittagessen und wähle für den Nachmittag ein einzelnes Ziel aus. Bei Regen lohnt sich der Tempel von Taffeh im Rijksmuseum van Oudheden.",
          ),
          link: { href: "/leiden/things-to-do", label: lt("Ideeën voor de zaterdagmiddag", "Ideas for Saturday afternoon", "Ideen für den Samstagnachmittag") },
        },
        heading: lt("Dag één: historische binnenstad en markt", "Day one: historic centre and market", "Tag eins: Altstadt und Markt"),
        paragraphs: {
          nl: ["Begin bij de Burcht en loop via Nieuwe Rijn, Koornbrug en Vismarkt naar de Pieterskerk. Daarna passen Rapenburg, Academiegebouw en eventueel de Hortus in dezelfde centrumdag. Kies maximaal één groot museum, anders blijft er weinig tijd over om de stad zelf te ervaren.", "Op zaterdag is de markt aan de Nieuwe Rijn een goede plek voor de lunch. Proef haring of kibbeling bij de Waag en neem een warme stroopwafel mee voor onderweg."],
          en: ["Start at De Burcht and walk via Nieuwe Rijn, Koornbrug and the fish market to Pieterskerk. Rapenburg, the Academy Building and possibly the botanical garden fit into the same city-centre day. Choose no more than one major museum or you will leave too little time for the city itself.", "On Saturdays, the market along the Nieuwe Rijn is a good lunch stop. Try herring or battered fish bites called kibbeling by De Waag, then pick up a warm stroopwafel for later."],
          de: ["Beginne an der Burcht und gehe über Nieuwe Rijn, Koornbrug und Fischmarkt zur Pieterskerk. Rapenburg, Akademiegebäude und eventuell der Botanische Garten passen in denselben Altstadttag. Wähle höchstens ein großes Museum, damit genug Zeit für die Stadt selbst bleibt.", "Samstags bietet sich der Markt am Nieuwe Rijn für eine Mittagspause an. Probiere Hering oder Kibbeling an der Waag und hol dir für unterwegs eine warme Stroopwafel."],
        },
      },
      {
        heading: lt("Dag twee: museum, Singelpark en eigen keuzes", "Day two: museum, Singelpark and personal choices", "Tag zwei: Museum, Singelpark und eigene Auswahl"),
        link: { href: "/routes/buiten-de-stad", label: lt(
          "Liever op de fiets? Bekijk de ronde langs de singels",
          "Prefer to cycle? Preview the route along the canals",
          "Lieber mit dem Rad? Sieh dir die Runde an den Grachten an",
        ) },
        paragraphs: {
          nl: ["Kies voor zondagochtend één museum. Bekijk kunst en stadsgeschiedenis in De Lakenhal of duik in de wetenschap bij Rijksmuseum Boerhaave.", "Bewaar het tweede dagdeel voor een wandeling door het Singelpark. Bij regen kun je de volgorde omdraaien en eerst een tentoonstelling bezoeken. Controleer de openingstijden voor zondag bij het museum zelf."],
          en: ["Choose one museum for Sunday morning. Try De Lakenhal for art and local history or Rijksmuseum Boerhaave for science.", "Leave the afternoon for a walk in Singelpark. If rain is forecast, switch the order and fit in an exhibition during the showers. Check Sunday opening hours with the museum."],
          de: ["Wähle für den Sonntagvormittag ein Museum. Entdecke Kunst und Stadtgeschichte in De Lakenhal oder tauche im Rijksmuseum Boerhaave in die Welt der Wissenschaft ein.", "Plane am Nachmittag einen Spaziergang durch den Singelpark ein. Sollte es regnen, kannst du die Reihenfolge tauschen und während des Schauers eine Ausstellung besuchen. Prüfe die Sonntagsöffnungszeiten direkt beim Museum."],
        },
        bullets: {
          nl: ["Dag 1: centrum, markt en één museum", "Dag 2: tweede museum of Singelpark", "Plan pauzes en wissel de dagen indien nodig"],
          en: ["Day 1: centre, market and one museum", "Day 2: second museum or Singelpark", "Plan breaks and swap days when needed"],
          de: ["Tag 1: Zentrum, Markt und ein Museum", "Tag 2: zweites Museum oder Singelpark", "Pausen einplanen und Tage bei Bedarf tauschen"],
        },
      },
    ],
    faq: [
      { question: lt("Is twee dagen genoeg voor Leiden?", "Are two days enough for Leiden?", "Reichen zwei Tage für Leiden?"), answer: lt("Ja. In twee dagen kun je het historische centrum, één of twee musea en een deel van de singels combineren zonder voortdurend te haasten.", "Yes. Two days allow you to combine the historic centre, one or two museums and part of the outer canals without constantly rushing.", "Ja. In zwei Tagen lassen sich Altstadt, ein oder zwei Museen und ein Teil des Singelparks ohne ständige Eile verbinden.") },
      { question: lt("Welke dagen is de markt in Leiden?", "Which days is Leiden market held?", "An welchen Tagen ist Markt in Leiden?"), answer: lt("De centrum­markt vindt normaal plaats op woensdag en zaterdag. Controleer rond feestdagen en evenementen altijd de actuele informatie.", "The city-centre market normally takes place on Wednesday and Saturday. Always check current information around public holidays and events.", "Der Innenstadtmarkt findet normalerweise mittwochs und samstags statt. Prüfe rund um Feiertage und Veranstaltungen immer die aktuellen Angaben.") },
    ],
    sources: [visitLeidenSource],
  },
  {
    slug: "best-museums-leiden",
    related: ["leiden-rainy-day", "leiden-in-one-day"],
    title: lt("Welke musea in Leiden passen bij jou?", "Which Leiden museums suit you?", "Welche Museen in Leiden passen zu dir?"),
    description: lt(
      "Ontdek musea in Leiden met een Egyptische tempel, een T. rex en schilderijen van Rembrandt. Vergelijk tickets en vind de weg vanaf je eigen locatie.",
      "Explore Leiden museums with an Egyptian temple, a T. rex and paintings by Rembrandt. Compare tickets and plan your route from wherever you are.",
      "Entdecke Museen in Leiden mit einem ägyptischen Tempel, einem T. rex und Gemälden von Rembrandt. Vergleiche Tickets und plane den Weg von deinem Standort.",
    ),
    excerpt: lt(
      "Liever Egyptische oudheden, Leidse schilderkunst of een dinosaurus? Ontdek welk museum bij je plannen past.",
      "Egyptian antiquities, paintings from Leiden or a dinosaur? Find a museum that fits your plans.",
      "Ägyptische Altertümer, Malerei aus Leiden oder ein Dinosaurier? Finde das passende Museum für deinen Besuch.",
    ),
    category: lt("Musea", "Museums", "Museen"),
    publishedAt: "2026-09-27",
    updatedAt: "2026-12-21",
    readingMinutes: 2,
    image: "/images/museums/taffeh-detail.jpg",
    imageSize: [960, 640],
    imageAlt: lt(
      "Gevleugelde zonneschijven boven de ingang van de Egyptische tempel van Taffeh in Leiden",
      "Winged sun discs above the entrance of the Egyptian Temple of Taffeh in Leiden",
      "Geflügelte Sonnenscheiben über dem Eingang des ägyptischen Tempels von Taffeh in Leiden",
    ),
    sections: [
      {
        heading: lt("Waar wil je als eerste naar binnen?", "Where would you like to start?", "Was möchtest du zuerst sehen?"),
        paragraphs: {
          nl: [
            "Kijk eens naar de vleugels op de foto. Je vindt ze boven de deur van de Egyptische tempel van Taffeh, midden in het Rijksmuseum van Oudheden. Tijdens openingstijden kun je de Tempelzaal zonder kaartje in.",
            "Wil je meer van de stad zelf zien? In Museum De Lakenhal ontdek je wat Rembrandt schilderde toen hij nog in Leiden woonde. Met kinderen kun je bij Naturalis de tanden van een T. rex tellen.",
          ],
          en: [
            "Notice the wings in the photo? Look for them above the door of the Egyptian Temple of Taffeh inside the National Museum of Antiquities. You can visit the Temple Hall without a ticket during opening hours.",
            "For a taste of local history, visit Museum De Lakenhal to see what Rembrandt painted while he lived in Leiden. With children, try looking up at the teeth of a T. rex at Naturalis.",
          ],
          de: [
            "Siehst du die Flügel auf dem Foto? Du findest sie über der Tür des ägyptischen Tempels von Taffeh im Rijksmuseum van Oudheden. Den Tempelsaal kannst du während der Öffnungszeiten ohne Eintrittskarte besuchen.",
            "Im Museum De Lakenhal siehst du, was Rembrandt malte, als er noch in Leiden lebte. Mit Kindern lohnt sich im Naturalis ein Blick hinauf zu den Zähnen eines T. rex.",
          ],
        },
      },
      {
        link: {
          href: "/activiteiten",
          label: lt("Bekijk museumtickets en prijzen", "See museum tickets and prices", "Museumstickets und Preise ansehen"),
        },
        heading: lt("Hoeveel musea passen in één dag?", "How many museums fit into one day?", "Wie viele Museen passen in einen Tag?"),
        paragraphs: {
          nl: [
            "Met één groot museum houd je tijd over voor een wandeling en een lunch aan het water. Liever twee korte bezoeken? Combineer de Japanse prenten in het SieboldHuis met de orchideeën in de Hortus. Je loopt langs dezelfde gracht van het ene naar het andere.",
          ],
          en: [
            "Choose one large museum to leave time for a walk and lunch by the water. Prefer two short visits? Pair the Japanese prints at SieboldHuis with the orchids in the botanical garden. Both are on the same canal.",
          ],
          de: [
            "Mit einem großen Museum bleibt Zeit für einen Spaziergang und ein Mittagessen am Wasser. Lieber zwei kurze Besuche? Verbinde die japanischen Drucke im SieboldHuis mit den Orchideen im Botanischen Garten. Beide liegen an derselben Gracht.",
          ],
        },
      },
    ],
    faq: [
      {
        question: lt("Hoeveel musea heeft Leiden?", "How many museums does Leiden have?", "Wie viele Museen hat Leiden?"),
        answer: lt(
          "In en rond Leiden vind je 13 musea. Daar hoort ook CORPUS in het naburige Oegstgeest bij. Daar reis je door een reusachtig menselijk lichaam, van de knie tot de hersenen.",
          "There are 13 museums in and around Leiden. That includes CORPUS in neighbouring Oegstgeest, where you travel through a giant human body from the knee to the brain.",
          "In und um Leiden gibt es 13 Museen. Dazu gehört auch CORPUS im benachbarten Oegstgeest. Dort reist du vom Knie bis zum Gehirn durch einen riesigen menschlichen Körper.",
        ),
      },
      {
        question: lt("Welke musea kan ik te voet bereiken?", "Which museums can I walk to?", "Welche Museen erreiche ich zu Fuß?"),
        answer: lt(
          "Vanaf Museum De Lakenhal loop je in ongeveer vijf minuten naar Rijksmuseum Boerhaave. Naar het Rijksmuseum van Oudheden is het vanaf De Lakenhal zo’n tien minuten lopen. Ook de botanische tuin en het Wereldmuseum liggen op loopafstand.",
          "From Museum De Lakenhal it’s about a five-minute walk to Rijksmuseum Boerhaave or ten minutes to the National Museum of Antiquities. The botanical garden and Wereldmuseum are within walking distance too.",
          "Vom Museum De Lakenhal gehst du etwa fünf Minuten zum Rijksmuseum Boerhaave oder zehn Minuten zum Rijksmuseum van Oudheden. Auch den Botanischen Garten und das Wereldmuseum erreichst du gut zu Fuß.",
        ),
      },
      {
        question: lt("Hoe kom ik bij Naturalis?", "How do I get to Naturalis?", "Wie komme ich zum Naturalis?"),
        answer: lt(
          "Vanaf De Waag in het centrum is het zo’n 20 tot 25 minuten lopen naar Naturalis. Kies hierboven bij Naturalis ‘Bus of lopen’. We helpen je op weg vanaf je eigen locatie, ook als je al een ticket hebt.",
          "It takes about 20 to 25 minutes to walk to Naturalis from De Waag in the city centre. Select ‘Bus or walk’ under Naturalis above to find the route from where you are, even if you already have a ticket.",
          "Von der Waag in der Altstadt gehst du etwa 20 bis 25 Minuten zum Naturalis. Wähle oben bei Naturalis „Bus oder zu Fuß“. Wir zeigen dir den Weg von deinem Standort aus, auch wenn du schon ein Ticket hast.",
        ),
      },
    ],
    sources: [{ label: lt("Officieel overzicht van de dertien Leidse musea", "Official overview of Leiden's thirteen museums", "Offizielle Übersicht der dreizehn Leidener Museen"), url: "https://www.visitleiden.nl/nl/cultuur/musea/alle-13-leidse-musea" }],
  },
];
