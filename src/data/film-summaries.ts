import "server-only";
import type { Locale } from "../i18n/config";
import type { filmLengths } from "./film-selection";

type StopId = Exclude<keyof typeof filmLengths, "WELCOME">;
type Summary = { title: string; text: string };

// Keep this collection behind the same access check as the accompanying film.
const summaries: Record<StopId, Record<Locale, Summary>> = {
  L001: {
    nl: {
      title: "Schuilen boven de Rijn",
      text: "Als de Rijn overstroomde, konden bewoners op deze heuvel schuilen. De burcht bood ook bescherming bij een aanval. In 1203 vluchtte gravin Ada hierheen voor de troepen van haar oom Willem. Rond 1250 telde Leiden naar schatting 1.250 inwoners.",
    },
    en: {
      title: "Shelter above the Rhine",
      text: "When the Rhine flooded, people could take refuge on this hill. The fort also offered protection from attack. In 1203, Countess Ada fled here to escape her uncle Willem’s troops. Around 1250, an estimated 1,250 people lived in Leiden.",
    },
    de: {
      title: "Zuflucht über dem Rhein",
      text: "Wenn der Rhein über die Ufer trat, konnten die Menschen auf diesen Hügel flüchten. Die Burg bot auch Schutz vor Angriffen. 1203 floh Gräfin Ada vor den Truppen ihres Onkels Willem hierher. Um 1250 lebten in Leiden schätzungsweise 1.250 Menschen.",
    },
  },
  L002: {
    nl: {
      title: "Een fontein voor de vismarkt",
      text: "Vishandelaren hielden hun vissen levend in manden in de gracht. Toen het water te vuil werd, liet de stad in 1693 deze fontein aanleggen. Een paard dreef de pomp aan die het water de burchtheuvel op bracht. Vandaar stroomde het onder de rivier door naar de markt.",
    },
    en: {
      title: "A fountain for the fish market",
      text: "Traders kept fish alive in baskets in the canal. When the water grew too dirty, the city opened this fountain in 1693. A horse powered a pump that lifted water up the castle hill. From there it flowed through a pipe under the river to the market.",
    },
    de: {
      title: "Ein Brunnen für den Fischmarkt",
      text: "Händler hielten ihre Fische in Körben in der Gracht am Leben. Als das Wasser zu schmutzig wurde, ließ die Stadt 1693 diesen Brunnen bauen. Ein Pferd trieb eine Pumpe an, die Wasser auf den Burghügel beförderte. Von dort floss es unter dem Fluss hindurch zum Markt.",
    },
  },
  L003: {
    nl: {
      title: "Graan boven je hoofd",
      text: "Op de Koornbrug kochten en verkochten mensen eeuwenlang graan. Nat graan kon gaan schimmelen. In de negentiende eeuw kreeg de brug daarom twee daken. Door de openingen in het plafond kwam frisse lucht bij het graan dat daarboven lag opgeslagen.",
    },
    en: {
      title: "Grain above your head",
      text: "People bought and sold grain on this bridge for centuries. Wet grain could turn mouldy, so in the 19th century the city added a roof on each side. Small openings in the ceiling let fresh air reach the grain stored overhead.",
    },
    de: {
      title: "Getreide direkt über dir",
      text: "Auf der Koornbrug handelten die Menschen jahrhundertelang mit Getreide. Feuchte Körner konnten schimmeln. Deshalb bekam die Brücke im 19. Jahrhundert auf beiden Seiten ein Dach. Durch kleine Öffnungen in der Decke kam frische Luft an das Getreide im Dachraum.",
    },
  },
  L006: {
    nl: {
      title: "De predikant die in Leiden bleef",
      text: "Vlak bij de Pieterskerk kwam een groep Engelse vluchtelingen bij elkaar om te bidden. In 1620 voer een deel van deze Pilgrims met de Mayflower naar Noord-Amerika. Hun predikant John Robinson bleef bij de gemeente in Leiden. In 1625 werd hij in deze kerk begraven.",
    },
    en: {
      title: "The pastor who stayed in Leiden",
      text: "The Pilgrims, a group of English religious refugees, met for prayer near this church. In 1620, some sailed to North America on the Mayflower. Their pastor John Robinson stayed to care for the congregation in Leiden. He was buried in this church in 1625.",
    },
    de: {
      title: "Der Pfarrer, der in Leiden blieb",
      text: "Englische Glaubensflüchtlinge trafen sich nahe der Pieterskerk zum Gebet. 1620 fuhr ein Teil dieser Pilger mit der Mayflower nach Nordamerika. Ihr Pfarrer John Robinson blieb bei der Gemeinde in Leiden. 1625 wurde er in dieser Kirche begraben.",
    },
  },
  L009: {
    nl: {
      title: "Waarom hier een park ligt",
      text: "Op 12 januari 1807 ontplofte hier een schip vol buskruit. Zo’n 160 mensen kwamen om. Waar eerst huizen stonden, lag jarenlang de Grote Ruïne. In het park staat nu een beeld van Pieter van der Werff, een van de burgemeesters tijdens het beleg van Leiden in 1574.",
    },
    en: {
      title: "Why there’s a park here",
      text: "Rows of houses once lined this canal. On 12 January 1807 a ship carrying gunpowder exploded here, killing around 160 people. For decades people called the empty space the Great Ruin. The statue in the park honours Pieter van der Werff, one of Leiden’s mayors during the siege of 1574.",
    },
    de: {
      title: "Warum hier ein Park liegt",
      text: "Am 12. Januar 1807 explodierte hier ein Schiff voller Schießpulver. Etwa 160 Menschen starben. Wo einst Häuser standen, blieb die „Große Ruine“. Das Denkmal im Park erinnert an Pieter van der Werff, einen der Bürgermeister während der Belagerung von Leiden 1574.",
    },
  },
  L010: {
    nl: {
      title: "Tulpen achter een hek",
      text: "In 1593 bracht plantkundige Carolus Clusius tulpenbollen mee naar Leiden. Samen met apotheker Dirk Cluyt legde hij de botanische tuin van de universiteit aan. In één groeiseizoen verzamelden ze ruim 700 soorten planten. Een hek moest de kostbare bollen tegen dieven beschermen.",
    },
    en: {
      title: "Tulips behind a fence",
      text: "In 1593 botanist Carolus Clusius brought tulip bulbs to Leiden. Together with apothecary Dirk Cluyt he laid out the university’s botanical garden. They collected over 700 kinds of plants in a single growing season. A fence helped guard the precious bulbs against thieves.",
    },
    de: {
      title: "Tulpen hinter einem Zaun",
      text: "1593 brachte der Botaniker Carolus Clusius Tulpenzwiebeln nach Leiden. Zusammen mit dem Apotheker Dirk Cluyt legte er den botanischen Garten der Universität an. In einer Saison sammelten sie über 700 Pflanzenarten. Ein Zaun sollte die wertvollen Zwiebeln vor Dieben schützen.",
    },
  },
  L013: {
    nl: {
      title: "Wonen naast het weefgetouw",
      text: "Op deze plek woonde in 1561 al een linnenwever. Het huidige huis is jonger. In het museum zie je hoe een weversgezin de kleine ruimte benutte. Het weefgetouw staat in de voorkamer en in de wand tussen de kamers zit een bed. Vrijwilligers weven hier nog op een getouw uit 1830.",
    },
    en: {
      title: "Living beside the loom",
      text: "A linen weaver lived on this plot in 1561. The house you see today came later. Inside the museum, a loom fills the front room and a bed fits into the wall between the rooms. Volunteers still weave here on a loom built in 1830.",
    },
    de: {
      title: "Wohnen neben dem Webstuhl",
      text: "Schon 1561 lebte hier ein Leinenweber. Das heutige Haus entstand später. Im Museum siehst du, wie die Familie Platz sparte. Der Webstuhl füllt das Vorderzimmer aus und das Bett steckt in der Trennwand. Freiwillige weben hier noch auf einem Webstuhl von 1830.",
    },
  },
  L015: {
    nl: {
      title: "Een molen zonder wieken",
      text: "Tijdens de Tweede Wereldoorlog werden de wieken van De Valk gehaald. Dankzij een elektromotor kon molenaar Willem van Rhijn toch blijven malen. In de Hongerwinter van 1944–1945 maalde hij hier groene erwten voor de gaarkeukens.",
    },
    en: {
      title: "A windmill without sails",
      text: "During the Second World War, workers removed the sails from De Valk. An electric motor kept the millstones turning. During the Dutch famine in the winter of 1944–45, miller Willem van Rhijn ground green peas here for soup kitchens.",
    },
    de: {
      title: "Eine Windmühle ohne Flügel",
      text: "Im Zweiten Weltkrieg wurden die Flügel der Mühle De Valk abgenommen. Dank eines Elektromotors konnte Müller Willem van Rhijn weiterarbeiten. Im Hungerwinter 1944/45 mahlte er hier grüne Erbsen für die Suppenküchen.",
    },
  },
  L016: {
    nl: {
      title: "De trap draait mee",
      text: "Archeologen vonden aan de kade de houten fundering van een oud bolwerk waar een molen had gestaan. Leidenaren zamelden geld in voor de herbouw. Sinds 1987 staat hier weer een molen. Om de wieken op de wind te zetten draait de molenaar het hele houten huis, met trap en al.",
    },
    en: {
      title: "Even the stairs turn",
      text: "By the water, archaeologists found the wooden foundations of an old bastion where a windmill once stood. Local people raised money to bring the mill back in 1987. To face the sails into the wind, the miller turns the entire wooden building, stairs and all.",
    },
    de: {
      title: "Die Treppe dreht sich mit",
      text: "Am Ufer fanden Archäologen die Holzfundamente einer alten Bastion, auf der einst eine Mühle stand. Die Leidener sammelten Geld für den Wiederaufbau. Seit 1987 steht hier wieder eine Mühle. Um die Flügel in den Wind zu drehen, bewegt der Müller das ganze Holzhaus samt Treppe.",
    },
  },
  L017: {
    nl: {
      title: "Een gevangenis in de stadspoort",
      text: "De Morspoort gaf toegang tot de natte weilanden buiten de stad. In 1669 verving deze stenen poort een houten voorganger. Het gebouw met de achthoekige koepel diende ook als gevangenis. Van de acht Leidse stadspoorten staan alleen de Morspoort en de Zijlpoort er nog.",
    },
    en: {
      title: "A prison in the city gate",
      text: "The Morspoort led out to wet meadows beyond the city walls. This stone gate replaced a wooden one in 1669. The building with the eight-sided dome also served as a prison. Only two of Leiden’s eight city gates survive, the Morspoort and the Zijlpoort.",
    },
    de: {
      title: "Ein Gefängnis im Stadttor",
      text: "Durch die Morspoort gelangte man zu den feuchten Wiesen vor der Stadt. 1669 ersetzte dieses steinerne Tor seinen hölzernen Vorgänger. Das Gebäude mit der achteckigen Kuppel diente auch als Gefängnis. Von acht Leidener Stadttoren sind nur die Morspoort und die Zijlpoort erhalten.",
    },
  },
  L019: {
    nl: {
      title: "Een kerk die nooit afkwam",
      text: "De bouwers van de Hooglandse Kerk wilden de nabijgelegen Pieterskerk overtreffen. Het dwarsschip werd bijna 66 meter lang. In 1535 stopte de bouw. Aan de sprong in de daklijn kun je nog zien hoeveel hoger het middenschip had moeten worden.",
    },
    en: {
      title: "The unfinished church",
      text: "The builders of the Hooglandse Kerk aimed to outdo the nearby Pieterskerk. The two arms of the church span almost 66 metres. Work stopped in 1535. The sudden drop in the roofline shows how much higher the central part was meant to be.",
    },
    de: {
      title: "Die unvollendete Kirche",
      text: "Die Erbauer der Hooglandse Kerk wollten die nahe Pieterskerk übertreffen. Das Querschiff wurde fast 66 Meter lang. 1535 endeten die Bauarbeiten. Der Höhenunterschied zwischen den Dächern verrät, wie viel höher das Mittelschiff werden sollte.",
    },
  },
  L022: {
    nl: {
      title: "IJspegels aan een brandend stadhuis",
      text: "Op 12 februari 1929 vloog het Leidse stadhuis in brand. Het vroor zo hard dat het bluswater aan de gevel bevroor. Het bevolkingsregister van die tijd ging verloren. De stad liet de oude gevel herstellen en maakte aan de andere kant ruimte voor een nieuw plein.",
    },
    en: {
      title: "Icicles on a burning town hall",
      text: "On 12 February 1929 Leiden’s town hall caught fire. It was so cold that water from the fire hoses froze on the façade. The city lost its current register of residents. During rebuilding, workers restored the old façade and made room for a square on the other side.",
    },
    de: {
      title: "Eiszapfen am brennenden Rathaus",
      text: "Am 12. Februar 1929 brannte das Leidener Rathaus. Es war so kalt, dass das Löschwasser an der Fassade gefror. Das damalige Melderegister ging verloren. Die Stadt ließ die alte Fassade restaurieren. Auf der anderen Seite entstand ein neuer Platz.",
    },
  },
  L023: {
    nl: {
      title: "Wie betaalde voor de schade?",
      text: "Bij de Waag losten schippers kaas en vaten boter. Ging er bij het hijsen iets stuk, dan moest de kraanmeester de schade betalen. Binnen hield de waagmeester toezicht op het wegen. Je herkent hem aan zijn brede hoed, rechts op het beeldhouwwerk boven de ingang.",
    },
    en: {
      title: "Who paid for damaged goods?",
      text: "Boats brought cheese and barrels of butter to the city weigh house. If goods were damaged during unloading, the crane master had to pay. Inside, the weighmaster watched over the scales. Look for his broad hat on the right of the carving above the entrance.",
    },
    de: {
      title: "Wer zahlte für den Schaden?",
      text: "Boote brachten Käse und Butterfässer zur Stadtwaage. Wurde die Ladung beim Abladen beschädigt, musste der Kranmeister dafür aufkommen. Drinnen überwachte der Waagmeister das Wiegen. Auf dem Relief über dem Eingang erkennst du ihn rechts an seinem breiten Hut.",
    },
  },
  L024: {
    nl: {
      title: "Van keurhal tot kunstmuseum",
      text: "Museum De Lakenhal laat kunst en de geschiedenis van Leiden zien. In de zeventiende eeuw keurden controleurs hier laken, een kostbare wollen stof. Ze kookten een reepje zwarte stof om te zien of de kleur hield. Goedgekeurd laken kreeg een loden zegel met de Leidse sleutels.",
    },
    en: {
      title: "From cloth hall to art museum",
      text: "Museum De Lakenhal tells Leiden’s story through art and local history. In the 17th century, inspectors here tested fine woollen cloth. They boiled a strip of black fabric to see if the dye would hold. Cloth that passed earned a lead seal bearing the city’s crossed keys.",
    },
    de: {
      title: "Von der Tuchhalle zum Kunstmuseum",
      text: "Das Museum De Lakenhal zeigt Kunst und Leidener Stadtgeschichte. Im 17. Jahrhundert prüften Kontrolleure hier feines Wolltuch. Sie kochten einen schwarzen Stoffstreifen, um zu sehen, ob die Farbe hielt. Geprüftes Tuch bekam ein Bleisiegel mit den Leidener Schlüsseln.",
    },
  },
  L025: {
    nl: {
      title: "Een Egyptische tempel in Leiden",
      text: "In dit museum voor archeologie staat de tempel van Taffeh. Een nieuwe dam dreigde zijn plek aan de Nijl onder water te zetten. Egypte schonk de tempel aan Nederland als dank voor de hulp bij de redding. Hier in de hal is hij uit 657 zandstenen blokken weer opgebouwd.",
    },
    en: {
      title: "An Egyptian temple in Leiden",
      text: "This archaeology museum houses the Temple of Taffeh. A new dam threatened to flood its site on the Nile. Egypt gave the temple to the Netherlands in thanks for helping with the rescue. Workers rebuilt it in the entrance hall from 657 sandstone blocks.",
    },
    de: {
      title: "Ein ägyptischer Tempel in Leiden",
      text: "In diesem Archäologiemuseum steht der Tempel von Taffeh. Ein neuer Staudamm bedrohte seinen Standort am Nil. Zum Dank für die Hilfe bei der Rettung schenkte Ägypten den Niederlanden den Tempel. In der Eingangshalle setzten Arbeiter die 657 Sandsteinblöcke wieder zusammen.",
    },
  },
  L031: {
    nl: {
      title: "Waar Rembrandt leerde schilderen",
      text: "Als tiener kreeg Rembrandt schilderles van Jacob van Swanenburgh, die dit huis rond 1622 huurde. Een paar jaar later maakte Rembrandt een klein zelfportret. Voor de lichte krullen kraste hij met de achterkant van zijn penseel in de natte verf.",
    },
    en: {
      title: "Where Rembrandt learnt to paint",
      text: "As a teenager, Rembrandt studied with the painter Jacob van Swanenburgh, who rented this house around 1622. A few years later, Rembrandt painted a tiny self-portrait. To catch the light on his curls, he scratched through the wet paint with the handle of his brush.",
    },
    de: {
      title: "Wo Rembrandt malen lernte",
      text: "Als Jugendlicher hatte Rembrandt Malunterricht bei Jacob van Swanenburgh, der dieses Haus um 1622 mietete. Einige Jahre später malte Rembrandt ein kleines Selbstporträt. Für die hellen Locken ritzte er mit dem Pinselstiel Linien in die noch feuchte Farbe.",
    },
  },
  L032: {
    nl: {
      title: "Twee kijkers voor één foto",
      text: "In 1897 kreeg de Leidse sterrenwacht een instrument met twee telescopen. De ene legde sterren vast op een glasplaat. Door de andere volgde een astronoom één heldere ster. Zelfs een kleine afwijking kon een lichtpuntje in een streep veranderen.",
    },
    en: {
      title: "Two telescopes for one photograph",
      text: "In 1897 Leiden Observatory acquired an instrument with two telescopes. One photographed the stars on a glass plate. Through the other, an astronomer tracked a single bright star. Even a small slip could turn a point of light into a streak.",
    },
    de: {
      title: "Zwei Fernrohre für ein Foto",
      text: "1897 erhielt die Leidener Sternwarte ein Instrument mit zwei Fernrohren. Das eine fotografierte den Sternenhimmel auf einer Glasplatte. Durch das andere verfolgte ein Astronom einen hellen Stern. Schon eine kleine Abweichung konnte aus einem Lichtpunkt einen Strich machen.",
    },
  },
  L036: {
    nl: {
      title: "Een Romeins gezicht in de modder",
      text: "Onder het gras van park Matilo liggen de resten van een Romeins fort. De torens die je ziet zijn modern. In 1996 vonden archeologen vlakbij een bronzen masker. Het scharnier boven de krullen verraadt dat het aan de helm van een Romeinse ruiter vastzat.",
    },
    en: {
      title: "A Roman face in the mud",
      text: "The remains of a Roman fort lie beneath the grass at Matilo. The towers you see today are modern. In 1996 archaeologists found a bronze mask nearby. The hinge above the curls reveals how it once attached to a Roman rider’s helmet.",
    },
    de: {
      title: "Ein römisches Gesicht im Schlamm",
      text: "Unter dem Gras im Park Matilo liegen die Reste eines römischen Kastells. Die sichtbaren Türme sind modern. 1996 fanden Archäologen hier in der Nähe eine Bronzemaske. Das Scharnier über den Locken verrät, wie sie am Helm eines römischen Reiters befestigt war.",
    },
  },
  L039: {
    nl: {
      title: "Een bibliotheek voor één verzameling",
      text: "In 1653 bepaalde de jonge jurist Johannes Thysius in zijn testament dat zijn boeken bij elkaar moesten blijven. Andere geleerden mochten ze lezen. Voor de ongeveer 2.500 boeken verrees deze bibliotheek. Onder de bovenramen staat zijn naam nog in steen.",
    },
    en: {
      title: "A library for one collection",
      text: "In 1653 a young lawyer, Johannes Thysius, left instructions in his will to keep his books together for other scholars to read. This library was built to house his collection of around 2,500 books. You can still see his name carved in stone below the upper windows.",
    },
    de: {
      title: "Eine Bibliothek für eine Sammlung",
      text: "1653 bestimmte der junge Jurist Johannes Thysius in seinem Testament, dass seine Bücher zusammenbleiben sollten. Andere Gelehrte sollten sie lesen können. Für seine rund 2.500 Bücher entstand diese Bibliothek. Unter den oberen Fenstern steht sein Name noch in Stein.",
    },
  },
};

export function getFilmSummary(id: string, locale: Locale) {
  return Object.hasOwn(summaries, id) ? summaries[id as StopId][locale] : null;
}
