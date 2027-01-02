import type { Locale } from "../i18n/config";

type Visit = {
  title: string;
  description: string;
};

// Public visitor questions only. Keep snippets independent of the private
// story, release schedule and any prices that can change with the season.
type Listing = Record<Locale, Visit> & { pair: string; article: string };
const copy = (title: string, description: string): Visit => ({ title, description });

export const visitSearch: Partial<Record<string, Listing>> = {
  L001: {
    nl: copy("De Burcht van Leiden bezoeken", "Waar begint de klim naar De Burcht van Leiden? Vind de ingang, kijk over de daken en lees waarom gravin Ada in 1203 naar de heuvel vluchtte."),
    en: copy("De Burcht in Leiden and its hilltop views", "Find the entrance to Leiden’s hilltop fortress, look out over the rooftops and read a short excerpt about Countess Ada’s escape in 1203."),
    de: copy("Die Burcht in Leiden und der Blick über die Stadt", "Wo beginnt der Aufstieg zur Burcht? Finde den Eingang, schau über Leidens Dächer und lies eine kurze Geschichte über die Flucht von Gräfin Ada."),
    pair: "L041", article: "leiden-in-one-day",
  },
  L005: {
    nl: copy("Gravensteen Leiden bezoeken met een rondleiding", "Herken het voormalige gevangenisgebouw aan de rode luiken op het Gerecht. Bekijk hoe je een rondleiding boekt en waar je steile trappen tegenkomt."),
    en: copy("Visiting the Gravensteen prison in Leiden", "Spot the red shutters of Leiden’s former prison on the Gerecht. Find out how to book a guided visit and what to expect on the stairs inside."),
    de: copy("Gravensteen Leiden mit Führung besichtigen", "Am Platz Gerecht erkennst du Leidens ehemaliges Gefängnis an den roten Fensterläden. Hier findest du Infos zur Führung und zu den steilen Treppen."),
    pair: "L006", article: "free-things-to-do-leiden",
  },
  L006: {
    nl: copy("Pieterskerk Leiden bezoeken en tickets", "Welke ingang van de Pieterskerk heb je nodig? Bekijk de adressen voor kerkbezoek en concerten en combineer je bezoek met het Pilgrim Museum."),
    en: copy("Pieterskerk Leiden tickets and entrances", "Visiting the Pieterskerk in Leiden? Find the right entrance for the church or a concert and see how to combine your visit with the Pilgrim Museum."),
    de: copy("Pieterskerk Leiden besuchen und Tickets finden", "Welcher Eingang führt in die Pieterskerk, welcher zum Konzert? Plane deinen Besuch in Leiden und verbinde ihn mit dem Pilgrim Museum."),
    pair: "L030", article: "leiden-in-one-day",
  },
  L010: {
    nl: copy("Hortus botanicus Leiden bezoeken en tickets", "Van tropische kassen tot de Clusiustuin. Bekijk de entreeprijzen van de Hortus in Leiden en ontdek wat je met je kaartje in de Oude Sterrewacht ziet."),
    en: copy("Leiden botanical garden tickets and greenhouses", "Visit the tropical greenhouses and Clusius Garden at Hortus botanicus Leiden. Check ticket prices and see what’s included at the Old Observatory."),
    de: copy("Botanischer Garten Leiden und Eintrittspreise", "Besuche die Tropenhäuser und den Clusiusgarten im Hortus Leiden. Prüfe die Eintrittspreise und was dein Ticket in der Alten Sternwarte abdeckt."),
    pair: "L032", article: "weekend-in-leiden",
  },
  L024: {
    nl: copy("Museum De Lakenhal Leiden bezoeken en tickets", "Van Leids laken tot de jonge Rembrandt. Bekijk de ticketprijzen voor Museum De Lakenhal en ontdek waar je het drieluik van Lucas van Leyden vindt."),
    en: copy("Museum De Lakenhal in Leiden and ticket prices", "Explore Leiden’s cloth trade and the young Rembrandt at Museum De Lakenhal. Check admission prices and find the triptych by Lucas van Leyden."),
    de: copy("Museum De Lakenhal in Leiden und Eintritt", "Vom Tuchhandel bis zum jungen Rembrandt. Finde die Eintrittspreise für das Museum De Lakenhal und den Saal mit dem Triptychon von Lucas van Leyden."),
    pair: "L031", article: "best-museums-leiden",
  },
  L025: {
    nl: copy("Rijksmuseum van Oudheden Leiden en de tempel", "Kun je de tempel van Taffeh zonder ticket bekijken? Lees wat je in de hal van het Rijksmuseum van Oudheden ziet en wanneer je een kaartje nodig hebt."),
    en: copy("Leiden’s National Museum of Antiquities", "See the Egyptian Temple of Taffeh in Leiden. Find out which part of the Rijksmuseum van Oudheden you can visit without a ticket and what admission costs."),
    de: copy("Rijksmuseum van Oudheden in Leiden besuchen", "Den Tempel von Taffeh ohne Ticket sehen? Erfahre, was in der Eingangshalle des Antikenmuseums in Leiden zu sehen ist und wann du Eintritt zahlst."),
    pair: "L028", article: "best-museums-leiden",
  },
  L026: {
    nl: copy("Rijksmuseum Boerhaave in Leiden met kinderen", "Hoe zag een anatomieles er vroeger uit? Bekijk het Anatomisch Theater in dit Leidse wetenschapsmuseum en vergelijk tickets voor volwassenen en kinderen."),
    en: copy("Rijksmuseum Boerhaave in Leiden with kids", "Step into a recreated anatomy lecture hall at Leiden’s science museum. See what to look for at Rijksmuseum Boerhaave and check admission for families."),
    de: copy("Rijksmuseum Boerhaave in Leiden mit Kindern", "Wie lief früher eine Anatomiestunde ab? Besuche das Anatomische Theater im Leidener Wissenschaftsmuseum und prüfe die Preise für Kinder und Erwachsene."),
    pair: "S012", article: "leiden-with-children",
  },
  L027: {
    nl: copy("Wereldmuseum Leiden bezoeken en tickets", "Waar vind je de Japanse boeddhabeelden in het Wereldmuseum Leiden? Plan je museumbezoek, bekijk de ticketprijzen en combineer het met het SieboldHuis."),
    en: copy("Wereldmuseum Leiden tickets and the Buddha Room", "Find the Japanese statues in the Buddha Room at Wereldmuseum Leiden. Check admission prices and plan a second stop at Japan Museum SieboldHuis."),
    de: copy("Wereldmuseum Leiden und der Buddha-Saal", "Entdecke die japanischen Buddhafiguren im Wereldmuseum Leiden. Vergleiche die Eintrittspreise und plane einen Abstecher ins SieboldHuis."),
    pair: "L028", article: "best-museums-leiden",
  },
  L028: {
    nl: copy("Japanmuseum SieboldHuis Leiden bezoeken", "Een kort bezoek aan het SieboldHuis aan het Rapenburg? Kies tussen het dagelijks leven in Japan en de natuurcollectie en bekijk de ticketprijzen."),
    en: copy("Japan Museum SieboldHuis in Leiden", "Short on time at Leiden’s Japan Museum? Choose between daily life in Japan and Siebold’s natural history collection and check ticket prices."),
    de: copy("Japanmuseum SieboldHuis in Leiden besuchen", "Wenig Zeit im SieboldHuis am Rapenburg? Wähle zwischen japanischem Alltagsleben und Siebolds Naturkundesammlung und prüfe die Eintrittspreise."),
    pair: "L027", article: "best-museums-leiden",
  },
  L029: {
    nl: copy("Naturalis Leiden met kinderen en tickets", "Waar staat T. rex Trix in Naturalis? Vind de dinosaurussen, bekijk de prijzen voor kinderen en volwassenen en kies vooraf een tijdslot voor je bezoek."),
    en: copy("Naturalis Leiden tickets and dinosaur exhibits", "Where can you see Trix the T. rex at Naturalis in Leiden? Find the dinosaur gallery, check adult and child prices and choose a time slot in advance."),
    de: copy("Naturalis Leiden mit Kindern und Tickets", "Wo findest du T. rex Trix im Naturalis? Plane den Besuch bei den Dinosauriern in Leiden und prüfe Preise und Zeitfenster für die ganze Familie."),
    pair: "L026", article: "leiden-with-children",
  },
  L030: {
    nl: copy("Pilgrim Museum Leiden bij de Pieterskerk", "Bezoek de voormalige kosterswoning aan de Kloksteeg. Vind de ingang van het Pilgrim Museum en ontdek hoe je ook de Pieterskerk van binnen kunt zien."),
    en: copy("Leiden Pilgrim Museum and Pieterskerk tickets", "Explore the Pilgrims’ time in Leiden before the Mayflower voyage. Find the museum entrance on Kloksteeg and plan a combined visit to the Pieterskerk."),
    de: copy("Pilgrim Museum Leiden und Pieterskerk", "Besuche das ehemalige Küsterhaus in Leiden. Hier findest du den Eingang zum Pilgrim Museum und Tipps für einen kombinierten Besuch der Pieterskerk."),
    pair: "L006", article: "leiden-rainy-day",
  },
  L031: {
    nl: copy("Young Rembrandt Studio in Leiden bezoeken", "Bekijk een korte film over de jonge Rembrandt aan de Langebrug in Leiden. Vind het adres en combineer de studio met zijn vroege werk in De Lakenhal."),
    en: copy("Visit the Young Rembrandt Studio in Leiden", "Watch a short film about Rembrandt’s early years on Langebrug in Leiden. Find the studio and pair your visit with his early work at Museum De Lakenhal."),
    de: copy("Young Rembrandt Studio in Leiden besuchen", "Ein kurzer Film an der Langebrug erzählt von Rembrandts Jugend in Leiden. Finde das Studio und entdecke seine frühen Werke im Museum De Lakenhal."),
    pair: "L024", article: "leiden-rainy-day",
  },
  L032: {
    nl: copy("Oude Sterrewacht Leiden bezoeken via de Hortus", "Wat zie je met je Hortuskaartje en wanneer boek je een rondleiding? Vind de ingang, het startpunt en de tickets voor de koepel van de Oude Sterrewacht."),
    en: copy("Visit Leiden’s Old Observatory via the Hortus", "Find the garden entrance and meeting point at Leiden’s Old Observatory. See what your Hortus ticket includes and how to book the telescope tour."),
    de: copy("Alte Sternwarte Leiden über den Hortus besuchen", "Finde den Eingang und den Treffpunkt an der Alten Sternwarte Leiden. Was ist im Garteneintritt enthalten und wie buchst du die Führung zum Teleskop?"),
    pair: "L010", article: "weekend-in-leiden",
  },
  L041: {
    nl: copy("Rondvaart Leiden vanaf de Blauwpoortsbrug", "Vaar in 50 minuten door de Leidse grachten. Bekijk de opstapplaats, de prijzen voor volwassenen en kinderen en wat er gebeurt als het regent."),
    en: copy("Leiden canal cruise from Blauwpoortsbrug", "Take a 50-minute cruise through Leiden’s canals. Find the boarding point, compare adult and child fares and see how the boat handles rainy days."),
    de: copy("Grachtenfahrt Leiden ab Blauwpoortsbrug", "In 50 Minuten durch Leidens Grachten. Finde die Anlegestelle, prüfe die Preise für Kinder und Erwachsene und erfahre, wie du bei Regen trocken bleibst."),
    pair: "L001", article: "weekend-in-leiden",
  },
  L044: {
    nl: copy("Leids Weeshuis bezoeken in Leiden", "Bekijk de Regentenkamer of luister naar oud-bewoners in de tentoonstelling De Wezen Spreken. Kies welk bezoek aan het Leids Weeshuis bij je past."),
    en: copy("Visit the historic orphanage in Leiden", "Explore the Regents’ Room on a tour or hear former residents speak in filmed interviews. Plan a visit to Leiden’s historic orphanage, the Leids Weeshuis."),
    de: copy("Das ehemalige Waisenhaus in Leiden besuchen", "Besuche das Regentenzimmer oder höre in der Ausstellung ehemalige Bewohner erzählen. Plane deinen Besuch im historischen Waisenhaus von Leiden."),
    pair: "L001", article: "leiden-in-one-day",
  },
  S012: {
    nl: copy("CORPUS bij Leiden met kinderen bezoeken", "Hoe werkt een bezoek aan CORPUS bij Leiden? Bekijk de reis door het lichaam, de proefjes na afloop en de tickets voor een gezinsuitje."),
    en: copy("Visiting CORPUS near Leiden with kids", "Plan a family day at CORPUS near Leiden. See how the journey through the human body works, allow time for experiments and check ticket options."),
    de: copy("CORPUS bei Leiden mit Kindern besuchen", "Wie läuft ein Besuch im CORPUS bei Leiden ab? Plane die Reise durch den Körper, die Experimente danach und die Tickets für deinen Familienausflug."),
    pair: "L029", article: "leiden-with-children",
  },
};
