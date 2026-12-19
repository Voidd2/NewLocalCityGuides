export interface LocationStory {
  voiceOver: { nl: string; en: string; de: string };
  readingText: { nl: string; en: string; de: string };
}

// Only the visitor editions belong in the guide. The L001–L042 source files
// in the project root retain the extended research and editorial notes.
type LocalizedStory = LocationStory["readingText"];

function edition(text: LocalizedStory, transcript?: LocalizedStory): LocationStory {
  return { readingText: text, voiceOver: transcript ?? text };
}

const locationStories: Record<string, LocationStory> = {
  L001: edition({
    nl: `Kijk eens omhoog. Die heuvel waarop de Burcht staat? Die hoort hier eigenlijk niet. Hij is door mensen gemaakt. Laag voor laag. Aarde die naar deze plek werd gebracht en opgestapeld, totdat er midden tussen het water een veilige hoogte ontstond.

En om te begrijpen waarom... moet je bijna alles wat je nu om je heen ziet wegdenken. Geen winkels. Geen terrassen. Geen universiteit. Geen stenen grachtenpanden. Zelfs Leiden als echte stad bestaat nog niet.

Je staat in een nat landschap van rivieren, modder, riet en kleine nederzettingen. Juist hier komen belangrijke waterwegen bij elkaar. En ergens in de negende of tiende eeuw beginnen mensen deze heuvel op te werpen. Archeologisch onderzoek laat zien dat de motte volledig kunstmatig is. Rond het jaar 1000 stond hier waarschijnlijk al een houten bouwwerk en de heuvel werd uiteindelijk ongeveer tien meter boven zijn omgeving gebracht.

Stel je voor dat er gevaar dreigt. Je pakt wat je kunt dragen. Misschien neem je vee mee. Je klimt omhoog, achter een houten palissade, en kijkt vanaf deze plek naar het vlakke land beneden.

Later verandert hout in steen. Onder graaf Dirk VI wordt een stenen ringmuur aangelegd. De Burcht wordt een plaats van macht. Hier zetelen burggraven die rechten hebben waar gewone Leidenaren weinig tegen kunnen beginnen: belastingen innen, bestuurders benoemen, controle uitoefenen over grond en handel.

Maar kijk goed naar de Burcht. Je ziet geen enorm kasteel met torens, slaapzalen en ridderzalen. Dat is belangrijk. Dit was geen sprookjeskasteel zoals je dat misschien voor je ziet wanneer je het woord “burcht” hoort. Het was een versterkte plek op een motte: een verdedigbaar punt dat boven de omgeving uitstak.

En dan groeit Leiden. Huizen verschijnen. Straten ontstaan. Kerken steken boven de daken uit. Grachten vormen zich rondom de bebouwing. Langzaam gebeurt iets merkwaardigs: de vesting die ooit boven een kleine nederzetting lag, komt midden in een stad te liggen.

Loop straks naar boven. Draai op de weergang langzaam een rondje. De Pieterskerk. De Hooglandse Kerk. De daken. De grachten. Bijna alles wat je ziet kwam ná deze heuvel. En misschien is dat het mooiste aan de Burcht: je kijkt hier niet alleen óver Leiden.

Je kijkt vanaf een plek waar het verhaal van Leiden al begon voordat Leiden de stad werd die je nu ziet.`,
    en: `Look up for a moment. That hill beneath the Burcht does not naturally belong here. People built it. Layer by layer, earth was carried to this spot and piled up until a defensive mound rose above a landscape dominated by water. Now try to remove modern Leiden from your view.

No cafés. No university. No brick canal houses. No busy shopping streets. In fact, Leiden is not yet a city at all.

Around you is a wet landscape of rivers, reeds, mud and scattered settlement. Several waterways meet nearby, making this a strategically important place. Archaeological research shows that the mound was entirely man-made and that its earliest phases date to roughly the ninth or tenth century. By around the year 1000 there was already a wooden structure here. Over time, the mound was raised until it stood roughly ten metres above its surroundings.

Imagine danger approaching. You take what you can carry. Livestock may be driven uphill with you. Behind a wooden palisade, this elevated ground offers something precious in a flat landscape: protection.

Eventually, timber gives way to stone. Under Count Dirk VI a stone ring wall replaces an earlier wooden enclosure. The site also becomes a centre of local power. Medieval castellans based here possessed significant rights, including collecting taxes and influencing local administration.

But do not picture a giant fairy-tale castle. There were no huge royal apartments or dramatic towers like those of later castles. This was a motte stronghold: a fortified position built around an artificial mound. Then Leiden began to grow around it.

Houses multiplied. Streets formed. Churches rose above the rooftops. Waterways became part of an increasingly dense urban landscape. A fortress that had once stood above a small settlement slowly found itself surrounded by a city. When you climb to the top, walk around the circular wall.

Look for the Pieterskerk. Find the Hooglandse Kerk. Follow the canals through the roofs below you. Almost everything in that panorama belongs to chapters that came later. And that may be the most powerful thing about standing here. The Burcht is not simply a viewpoint over Leiden.

It is a viewpoint from almost before Leiden itself. People stood on this mound when the skyline around you did not yet exist. The city you see below grew around this place. So as you look out over modern Leiden, remember: you are standing on one of the places from which its story began.`,
    de: `Schauen Sie einmal nach oben. Dieser Hügel unter der Burcht ist nicht natürlich entstanden. Menschen haben ihn geschaffen. Schicht für Schicht wurde Erde herangeschafft und aufgeschüttet, bis sich mitten in einer wasserreichen Landschaft ein geschützter, erhöhter Ort befand.

Versuchen Sie nun, das heutige Leiden gedanklich verschwinden zu lassen. Keine Cafés. Keine Universität. Keine prächtigen Grachtenhäuser. Keine Einkaufsstraßen. Leiden ist noch nicht einmal die Stadt, die wir heute kennen.

Um Sie herum liegen Wasserläufe, Schilf, feuchter Boden und kleine Ansiedlungen. Gerade hier treffen wichtige Wasserwege aufeinander. Archäologische Untersuchungen zeigen, dass die Motte vollständig künstlich angelegt wurde und ihre ersten Bauphasen wahrscheinlich in das 9. oder 10. Jahrhundert zurückreichen. Um das Jahr 1000 befand sich bereits ein hölzernes Bauwerk auf dem Hügel. Später wurde er weiter erhöht – bis ungefähr zehn Meter über seine Umgebung.

Stellen Sie sich vor, Gefahr nähert sich. Sie nehmen mit, was Sie tragen können. Vielleicht wird sogar das Vieh mit auf den Hügel getrieben. Hinter einer hölzernen Palisade bietet die Höhe Schutz.

Später wird aus Holz Stein. Unter Graf Dirk VI entsteht eine steinerne Ringmauer. Gleichzeitig wird die Burcht zu einem Ort politischer Macht. Burggrafen besitzen hier wichtige Rechte, erheben Abgaben und haben Einfluss auf die Verwaltung der jungen Siedlung.

Doch stellen Sie sich kein riesiges Märchenschloss vor. Die Burcht war vor allem eine befestigte Anlage auf einer Motte – ein strategisch erhöhter und verteidigbarer Punkt. Dann wächst Leiden. Häuser entstehen. Straßen entwickeln sich. Kirchen ragen über die Dächer. Wasserläufe werden Teil einer immer dichter bebauten Stadt.

Die Befestigung, die einst über einer kleinen Siedlung lag, befindet sich plötzlich mitten in Leiden. Gehen Sie nachher hinauf und laufen Sie langsam über den Wehrgang. Suchen Sie die Pieterskerk. Die Hooglandse Kerk. Folgen Sie mit den Augen den Grachten.

Fast alles, was Sie dort sehen, entstand später. Und genau darin liegt die besondere Wirkung dieses Ortes. Von hier oben sehen Sie nicht nur Leiden. Sie stehen an einem Ort, dessen Geschichte älter ist als ein großer Teil der Stadt unter Ihnen.

Menschen haben hier hinuntergeblickt, als die heutige Skyline noch nicht existierte. Die Stadt ist gewissermaßen um diesen Hügel herumgewachsen.`,
  }, {
    nl: `Kijk eens omhoog.
Die heuvel waarop de Burcht staat? Die hoort hier eigenlijk niet.
Hij is door mensen gemaakt. Laag voor laag. Aarde die naar deze plek werd gebracht en opgestapeld, totdat er midden tussen het water een veilige hoogte ontstond.
En om te begrijpen waarom... moet je bijna alles wat je nu om je heen ziet wegdenken.
Geen winkels. Geen terrassen. Geen universiteit. Geen stenen grachtenpanden. Zelfs Leiden als echte stad bestaat nog niet.
Je staat in een nat landschap van rivieren, modder, riet en kleine nederzettingen. Juist hier komen belangrijke waterwegen bij elkaar. En ergens in de negende of tiende eeuw beginnen mensen deze heuvel op te werpen. Archeologisch onderzoek laat zien dat de motte volledig kunstmatig is. Rond het jaar 1000 stond hier waarschijnlijk al een houten bouwwerk en de heuvel werd uiteindelijk ongeveer tien meter boven zijn omgeving gebracht.
Stel je voor dat er gevaar dreigt.
Je pakt wat je kunt dragen. Misschien neem je vee mee. Je klimt omhoog, achter een houten palissade, en kijkt vanaf deze plek naar het vlakke land beneden.
Later verandert hout in steen. Onder graaf Dirk VI wordt een stenen ringmuur aangelegd. De Burcht wordt een plaats van macht. Hier zetelen burggraven die rechten hebben waar gewone Leidenaren weinig tegen kunnen beginnen: belastingen innen, bestuurders benoemen, controle uitoefenen over grond en handel.
Maar kijk goed naar de Burcht.
Je ziet geen enorm kasteel met torens, slaapzalen en ridderzalen. Dat is belangrijk. Dit was geen sprookjeskasteel zoals je dat misschien voor je ziet wanneer je het woord “burcht” hoort. Het was een versterkte plek op een motte: een verdedigbaar punt dat boven de omgeving uitstak.
En dan groeit Leiden.
Huizen verschijnen. Straten ontstaan. Kerken steken boven de daken uit. Grachten vormen zich rondom de bebouwing. Langzaam gebeurt iets merkwaardigs: de vesting die ooit boven een kleine nederzetting lag, komt midden in een stad te liggen.
Loop straks naar boven.
Draai op de weergang langzaam een rondje.
De Pieterskerk. De Hooglandse Kerk. De daken. De grachten.
Bijna alles wat je ziet kwam ná deze heuvel.
En misschien is dat het mooiste aan de Burcht: je kijkt hier niet alleen óver Leiden.
Je kijkt vanaf een plek waar het verhaal van Leiden al begon voordat Leiden de stad werd die je nu ziet.`,
    en: `Look up for a moment.
That hill beneath the Burcht does not naturally belong here.
People built it.
Layer by layer, earth was carried to this spot and piled up until a defensive mound rose above a landscape dominated by water.
Now try to remove modern Leiden from your view.
No cafés. No university. No brick canal houses. No busy shopping streets. In fact, Leiden is not yet a city at all.
Around you is a wet landscape of rivers, reeds, mud and scattered settlement. Several waterways meet nearby, making this a strategically important place. Archaeological research shows that the mound was entirely man-made and that its earliest phases date to roughly the ninth or tenth century. By around the year 1000 there was already a wooden structure here. Over time, the mound was raised until it stood roughly ten metres above its surroundings.
Imagine danger approaching.
You take what you can carry. Livestock may be driven uphill with you. Behind a wooden palisade, this elevated ground offers something precious in a flat landscape: protection.
Eventually, timber gives way to stone. Under Count Dirk VI a stone ring wall replaces an earlier wooden enclosure. The site also becomes a centre of local power. Medieval castellans based here possessed significant rights, including collecting taxes and influencing local administration.
But do not picture a giant fairy-tale castle.
There were no huge royal apartments or dramatic towers like those of later castles. This was a motte stronghold: a fortified position built around an artificial mound.
Then Leiden began to grow around it.
Houses multiplied. Streets formed. Churches rose above the rooftops. Waterways became part of an increasingly dense urban landscape.
A fortress that had once stood above a small settlement slowly found itself surrounded by a city.
When you climb to the top, walk around the circular wall.
Look for the Pieterskerk.
Find the Hooglandse Kerk.
Follow the canals through the roofs below you.
Almost everything in that panorama belongs to chapters that came later.
And that may be the most powerful thing about standing here. The Burcht is not simply a viewpoint over Leiden.
It is a viewpoint from almost before Leiden itself.
People stood on this mound when the skyline around you did not yet exist. The city you see below grew around this place.
So as you look out over modern Leiden, remember:
you are standing on one of the places from which its story began.`,
    de: `Schauen Sie einmal nach oben.
Dieser Hügel unter der Burcht ist nicht natürlich entstanden.
Menschen haben ihn geschaffen.
Schicht für Schicht wurde Erde herangeschafft und aufgeschüttet, bis sich mitten in einer wasserreichen Landschaft ein geschützter, erhöhter Ort befand.
Versuchen Sie nun, das heutige Leiden gedanklich verschwinden zu lassen.
Keine Cafés. Keine Universität. Keine prächtigen Grachtenhäuser. Keine Einkaufsstraßen. Leiden ist noch nicht einmal die Stadt, die wir heute kennen.
Um Sie herum liegen Wasserläufe, Schilf, feuchter Boden und kleine Ansiedlungen. Gerade hier treffen wichtige Wasserwege aufeinander. Archäologische Untersuchungen zeigen, dass die Motte vollständig künstlich angelegt wurde und ihre ersten Bauphasen wahrscheinlich in das 9. oder 10. Jahrhundert zurückreichen. Um das Jahr 1000 befand sich bereits ein hölzernes Bauwerk auf dem Hügel. Später wurde er weiter erhöht – bis ungefähr zehn Meter über seine Umgebung.
Stellen Sie sich vor, Gefahr nähert sich.
Sie nehmen mit, was Sie tragen können. Vielleicht wird sogar das Vieh mit auf den Hügel getrieben. Hinter einer hölzernen Palisade bietet die Höhe Schutz.
Später wird aus Holz Stein. Unter Graf Dirk VI entsteht eine steinerne Ringmauer. Gleichzeitig wird die Burcht zu einem Ort politischer Macht. Burggrafen besitzen hier wichtige Rechte, erheben Abgaben und haben Einfluss auf die Verwaltung der jungen Siedlung.
Doch stellen Sie sich kein riesiges Märchenschloss vor.
Die Burcht war vor allem eine befestigte Anlage auf einer Motte – ein strategisch erhöhter und verteidigbarer Punkt.
Dann wächst Leiden.
Häuser entstehen. Straßen entwickeln sich. Kirchen ragen über die Dächer. Wasserläufe werden Teil einer immer dichter bebauten Stadt.
Die Befestigung, die einst über einer kleinen Siedlung lag, befindet sich plötzlich mitten in Leiden.
Gehen Sie nachher hinauf und laufen Sie langsam über den Wehrgang.
Suchen Sie die Pieterskerk.
Die Hooglandse Kerk.
Folgen Sie mit den Augen den Grachten.
Fast alles, was Sie dort sehen, entstand später.
Und genau darin liegt die besondere Wirkung dieses Ortes.
Von hier oben sehen Sie nicht nur Leiden.
Sie stehen an einem Ort, dessen Geschichte älter ist als ein großer Teil der Stadt unter Ihnen.
Menschen haben hier hinuntergeblickt, als die heutige Skyline noch nicht existierte.
Die Stadt ist gewissermaßen um diesen Hügel herumgewachsen.`,
  }),
  L002: edition({
    nl: `Luister eens naar de markt om je heen. Stemmen. Tassen. Fietsbellen. Een verkoper die iets roept. Misschien ruik je gebakken vis, brood of koffie. Het klinkt modern. Maar het idee achter deze plek is dat helemaal niet.

Op en rond de Vismarkt komen Leidenaren al eeuwen samen om eten te kopen, nieuws uit te wisselen, prijzen te vergelijken en elkaar tegen te komen. De weekmarkt in dit deel van de stad heeft een geschiedenis van bijna negen eeuwen. En nog altijd verandert de omgeving iedere woensdag en zaterdag in een markt.

Kijk naar het water. Dat water was geen decoratie. Het was de snelweg. Vis, graan, groenten en andere goederen konden per schip de stad in worden gebracht. De nabijgelegen Visbrug was al in de middeleeuwen een cruciale oversteek. De eerste versie wordt in de twaalfde eeuw geplaatst en de ligging hielp van dit gebied een natuurlijk handelscentrum te maken.

Probeer je de plek nu voor te stellen zonder koelkasten, supermarkten of bestelbusjes. Vis is bederfelijk. Wat binnenkomt, moet verkocht worden. Mensen onderhandelen. Handelaren roepen. De geur is veel sterker dan nu. Afval en vuil verdwijnen niet netjes achter gesloten deuren.

Dit is geen romantische schilderijmarkt. Dit is voedselvoorziening. Werk. Overleven. En het bijzondere is: de functie is niet verdwenen. Kom hier woensdag of zaterdag terug en er wordt nog steeds vis verkocht.

Schaap's Vishandel staat tegenwoordig op beide Leidse marktdagen. De winkel werd in 1938 door Gerrit Schaap geopend; in 1957 nam Cor Haasnoot de zaak over en hield de naam Schaap in ere. De familie staat generaties later nog altijd achter de toonbank en op de markt.

Dus als je hier een haring of warme kibbeling eet, doe je iets heel eenvoudigs. Maar juist daardoor past het zo goed bij deze plek. Je kijkt niet alleen naar geschiedenis. Je doet iets wat Leidenaren hier al generaties doen: naar de markt gaan... vis halen... en verderlopen door de stad.`,
    en: `Stop for a moment and listen. Voices. Bicycle bells. Bags being filled. Traders speaking to customers. On market days you may smell fried fish, bread, fruit or coffee. It feels completely contemporary. And yet the basic function of this place is centuries old.

The area around Leiden's Vismarkt has been associated with the weekly market for almost nine hundred years. Even today, every Wednesday and Saturday, the streets around the Nieuwe Rijn fill with stalls and shoppers. Now look at the water.

For medieval Leiden, this was infrastructure. Before lorries and refrigerated vans, waterways carried food and merchandise directly into the urban centre. Fish, grain and other goods arrived by boat. Nearby, the Visbrug was an important crossing over the Rhine and helped turn this area into a natural meeting point for traders, farmers and customers.

Try to remove every modern convenience from the scene. No supermarkets. No refrigeration. No sealed plastic packaging. Fresh fish has to be sold quickly. Traders call out. Customers inspect the catch. Prices are negotiated. The smell would have been stronger than it is today. The market was not a picturesque attraction created for visitors.

It was part of the city's food supply. This is where everyday urban life happened. And that is why the Vismarkt still works so well as a historical stop: the activity has never disappeared completely. Visit on Wednesday or Saturday and fish is still being sold in the centre of Leiden.

One local example is Schaap's Vishandel. Gerrit Schaap opened the shop in 1938. Cor Haasnoot later worked there and took over the business in 1957, while preserving the Schaap name. Generations of the Haasnoot family have continued the business, and today it still trades on Leiden's Wednesday and Saturday markets as well as from its shop on Herenstraat.

That creates an unusual opportunity. History here does not require you to imagine everything. You can participate. Buy a herring. Order some kibbeling. Stand beside the water and watch the market continue around you. Of course, today's hygiene, transport and commerce are completely different from those of medieval Leiden.

But the basic human action has survived: people come into the centre... they meet a fishmonger... they choose their food... and they carry it home. The Vismarkt is therefore not merely a place where trade used to happen. On the right day of the week, it still does.`,
    de: `Hören Sie einen Moment lang einfach zu. Stimmen. Fahrradklingeln. Einkaufstaschen. Händler, die mit ihren Kunden sprechen. An Markttagen vielleicht der Geruch von gebratenem Fisch, Brot oder Kaffee. Alles wirkt sehr gegenwärtig. Doch die Grundidee dieses Ortes ist viele Jahrhunderte alt.

Im Bereich der Vismarkt findet seit fast neunhundert Jahren Markt statt. Noch heute verwandelt sich das Gebiet mittwochs und samstags in einen lebendigen Wochenmarkt. Schauen Sie nun auf das Wasser. Für das mittelalterliche Leiden war es keine hübsche Kulisse.

Es war Verkehrsweg. Bevor Lastwagen und Kühltransporter existierten, gelangten Waren über die Flüsse und Grachten direkt in die Stadt. Fisch, Getreide und andere Lebensmittel konnten mit Booten angeliefert werden. Die nahe Visbrug bildete eine wichtige Verbindung über den Rhein und trug dazu bei, dass sich hier früh ein Handelszentrum entwickelte.

Versuchen Sie sich den Platz ohne moderne Technik vorzustellen. Keine Kühlschränke. Keine Supermärkte. Keine vakuumverpackte Ware. Frischer Fisch muss verkauft werden. Schnell. Händler rufen. Kunden prüfen die Ware. Preise werden ausgehandelt.

Der Geruch dürfte wesentlich intensiver gewesen sein als heute. Dies war keine romantische Kulisse. Hier ging es um die Versorgung der Stadt. Und genau deshalb ist die Vismarkt bis heute interessant: Die ursprüngliche Funktion ist nicht vollständig verschwunden.

Mittwochs und samstags wird im Zentrum noch immer Fisch verkauft. Zu den heutigen Händlern gehört Schaap's Vishandel. Gerrit Schaap gründete das Geschäft 1938. Cor Haasnoot übernahm es 1957 und behielt den Namen Schaap bei. Die Familie führt das Unternehmen über Generationen weiter und steht auch heute auf dem Leidener Markt.

Wenn Sie also hier einen Hering oder Kibbeling essen, ist das zunächst nur eine kleine Mahlzeit. Doch an diesem Ort bekommt sie eine andere Bedeutung. Sie betrachten die Geschichte nicht ausschließlich. Sie nehmen für einen Moment an einer Tradition des alltäglichen Stadtlebens teil.

Menschen kommen auf den Markt. Sie kaufen Fisch. Sie begegnen einander. Und anschließend gehen sie weiter durch Leiden. So wie Generationen vor ihnen.`,
  }),
  L003: edition({
    nl: `Ga eens midden onder het dak van de Koornbrug staan. En kijk dan omhoog. Dat dak is hier niet neergezet omdat iemand de brug mooier wilde maken. Het was bedrijfsapparatuur. Eeuwenlang werd op deze plek graan verhandeld. Graan betekende brood. En brood betekende dat een stad kon eten.

De stenen brug die je nu onder je voeten hebt, dateert uit 1642. Hij kreeg drie gemetselde bogen en werd opvallend breed uitgevoerd omdat dit niet alleen een plek was om het water over te steken. Hier moest gehandeld kunnen worden. Maar handelaren hadden een probleem.

Regen. Graan en vocht gaan slecht samen. Dus werd in 1825 boven de brug een houten galerijconstructie gebouwd, ontworpen door stadsarchitect Salomon van der Paauw. De overkapping hield koopwaar droog en bovenin kon voorraad worden opgeslagen. Ventilatieopeningen hielpen voorkomen dat het graan vochtig bleef.

Kijk nog eens omhoog. Je kijkt eigenlijk naar een negentiende-eeuwse oplossing voor een heel praktisch logistiek probleem. En dat verandert de brug. Dit is niet alleen infrastructuur. Het is een markthal boven een rivier. Stel je de brug vol zakken graan voor. Handelaren die kwaliteit controleren. Prijzen die worden afgesproken. Knechten die zware zakken verplaatsen. Schepen onder je. Voetgangers tussendoor.

Geen rustige fotoplek. Een werkplek. De brug vertelt hoe afhankelijk Leiden van handel was. Vis een paar meter verderop. Graan hier. Water onder je. De hele stad draaide op goederen die moesten worden aangevoerd, opgeslagen, verkocht en gegeten.

Dus wanneer je straks van de brug afloopt, kijk nog één keer naar het dak. Wat er elegant uitziet... begon met iets heel eenvoudigs: de noodzaak om het brood van een stad droog te houden.`,
    en: `Stand beneath the roof of the Koornbrug and look up. That roof was not originally added simply to make the bridge attractive. It was commercial infrastructure. For centuries, grain was traded here. And grain meant bread. Bread meant that a city could eat.

The stone bridge beneath your feet dates to 1642. It was built with three masonry arches and made unusually broad because this was more than a crossing over the Nieuwe Rijn. It also had to function as a marketplace. That created a practical problem.

Rain. Grain and moisture are a poor combination. In 1825, a covered gallery designed by city architect Salomon van der Paauw was added above the bridge. The structure helped protect the merchandise from the weather. Grain could also be stored beneath the roof, while openings allowed ventilation.

Look upward again. You are looking at an early nineteenth-century answer to a logistics problem. That makes the Koornbrug much more interesting than an attractive historic bridge. It is effectively a market building constructed over a river.

Now fill the bridge with activity. Sacks of grain. Merchants inspecting quality. Prices being negotiated. Workers carrying heavy loads. Boats passing beneath you. Customers and pedestrians moving through the same space. This would not have been the peaceful photo spot it often is today.

It was a place of work. The bridge reveals how a city functioned. A few metres away, fish was sold. Here, grain changed hands. Below you, water connected Leiden with other places. Food did not magically appear in shops. It had to be transported, protected, stored, measured and sold.

So before you leave, look once more at the elegant roof above your head. Something that now looks decorative was built for a very ordinary reason: to keep one of the city's most important foods dry.`,
    de: `Stellen Sie sich unter das Dach der Koornbrug. Und schauen Sie nach oben. Diese Überdachung entstand nicht einfach deshalb, weil jemand die Brücke verschönern wollte. Sie erfüllte eine wirtschaftliche Funktion. Hier wurde über Jahrhunderte Getreide gehandelt.

Getreide bedeutete Brot. Und Brot bedeutete Versorgung. Die steinerne Brücke unter Ihren Füßen stammt aus dem Jahr 1642. Sie besitzt drei gemauerte Bögen und wurde ungewöhnlich breit angelegt, denn sie sollte nicht nur Menschen über die Nieuwe Rijn bringen.

Auf der Brücke musste Platz für Handel sein. Dabei gab es ein praktisches Problem. Regen. Getreide darf nicht dauerhaft feucht werden. Deshalb erhielt die Brücke 1825 eine überdachte Galerie nach einem Entwurf des Stadtarchitekten Salomon van der Paauw. Die Konstruktion schützte die Ware vor dem Wetter. Unter dem Dach konnte außerdem Getreide gelagert werden; Öffnungen sorgten für Belüftung.

Schauen Sie noch einmal nach oben. Sie betrachten eine technische Lösung des frühen 19. Jahrhunderts für ein logistisches Problem. Und plötzlich ist diese Brücke mehr als eine Brücke. Sie ist eine Markthalle über einem Fluss. Stellen Sie sich Säcke voller Korn vor.

Händler prüfen die Qualität. Preise werden ausgehandelt. Arbeiter tragen schwere Lasten. Unter Ihnen fahren Boote. Zwischen allem bewegen sich Fußgänger und Kunden. Heute ist dies ein beliebtes Fotomotiv. Damals war es vor allem ein Arbeitsplatz.

Wichtiger ist ohnehin, was die Brücke über Leiden erzählt. Ein paar Meter weiter wurde Fisch verkauft. Hier Getreide. Darunter floss das Wasser, über das Waren in die Stadt gelangten. Bevor Sie weitergehen, schauen Sie deshalb noch einmal auf das elegante Dach.

Sein Ursprung ist erstaunlich praktisch: Das Getreide für eine hungrige Stadt musste trocken bleiben.`,
  }),
  L004: edition({
    nl: `Kijk naar beneden. Niet naar de gevels. Niet naar het stadhuis. Naar de straat. Tussen al die stenen ligt er één die je waarschijnlijk voorbij zou lopen als niemand je erop wees: de Blauwe Steen. Hij ziet er klein uit. Onbelangrijk bijna.

Maar in het middeleeuwse Leiden stond je hier op een plek die letterlijk en symbolisch in het hart van de stad lag. De oude stad was verdeeld in verschillende bestuurlijke wijken. De vier oudste daarvan kwamen hier, bij deze steen, bij elkaar. De Blauwe Steen werd daardoor het symbolische middelpunt van Leiden. En al in 1321 duikt hij op in bronnen die verband houden met de stedelijke rechtspraak.

Denk even weg wat je nu om je heen ziet. Geen verkeer. Geen winkelruiten. Geen telefoons. Op deze Breestraat staan mensen bij elkaar. Een stadsbestuurder spreekt. Er wordt een beslissing bekendgemaakt waarvan iemands leven kan veranderen.

Hier moeten we voorzichtig zijn met het verhaal. Je hoort soms dat veroordeelden op deze steen als een soort schandpaal werden tentoongesteld. Daar is geen hard bewijs voor.

Er bestaat wél een historische veronderstelling dat verdachten of veroordeelden op of bij de steen stonden wanneer hun vonnis werd uitgesproken. Dat vonnis zou vanaf de Roepstoel bij het stadhuis bekend zijn gemaakt. Maar precies hoe dat ritueel eruitzag, weten we niet.

En juist die onzekerheid maakt deze plek interessant. Geschiedenis laat niet altijd een compleet script achter. Soms blijft er één steen over. Een vermelding in een document. Een oude gewoonte waarvan we de contouren kennen, maar niet ieder detail.

Kijk nu richting het stadhuis. Eeuwen geleden was rechtspraak iets zichtbaars. Het gebeurde niet ergens achter een computerscherm of in een anonieme kantoorruimte. Macht moest worden gezien. Een vonnis kon midden in de stad worden afgekondigd, in aanwezigheid van andere inwoners.

Later verschoof een belangrijk deel van de Leidse rechtspraak naar het gebied rond het Gravensteen en het Gerecht. Daarmee is deze kleine steen eigenlijk het begin van een veel groter verhaal. Over wie regels mocht maken. Wie iemand mocht veroordelen.

En wat er gebeurde als je aan de verkeerde kant van die regels terechtkwam. Dus voordat je verderloopt... kijk nog één keer naar beneden. Je staat misschien op een van de minst opvallende monumenten van Leiden. Maar zeven eeuwen geleden wist vrijwel iedereen in de stad wat deze plek betekende.`,
    en: `Look down. Not at the grand façades around you. Not at the town hall. At the street itself. Among the paving stones is one object that most visitors would probably walk straight past: the Blue Stone, or Blauwe Steen. It does not look monumental.

There is no tower above it. No gate. No huge inscription telling you what happened here. And yet, in medieval Leiden, this was one of the symbolic centres of the city. The oldest part of Leiden was divided into administrative quarters. Four of those early districts met at this point, making the Blue Stone a physical marker in the organisation of the medieval town. By 1321, the stone was already associated with urban justice.

Now try to remove the modern Breestraat from your imagination. No bicycles. No shops. No traffic lights. Instead, picture townspeople gathering in the street while an official decision is announced. This is where the story becomes less certain.

A popular version says that criminals were publicly displayed on the stone as a form of humiliation. The surviving evidence does not allow us to state that as fact.

Historians do suggest that accused or convicted people may have stood on or near this spot while a sentence was proclaimed. Nearby, the town hall had a raised place known as the Roepstoel — literally a place from which public announcements could be called out. But the precise ritual has not been preserved.

And that uncertainty matters. Historical cities are full of stories that have been repeated so often that legend slowly becomes “fact”. Here, the more interesting approach is to admit what we know and what we do not. We know the stone existed in connection with justice by the early fourteenth century.

We know it marked a central point in the old urban structure. We know that justice in medieval towns was much more public and visible than it usually is today. What we do not know is exactly what every person standing here would have seen.

Later, Leiden's judicial centre shifted toward the Gravensteen and the square known as the Gerecht — literally “the place of justice”. So this small stone is a useful place to begin thinking about power. Who made the rules? Who announced the judgment?

And what did justice mean in a city seven hundred years ago? Before you move on, look down once more. The Blue Stone may be one of Leiden's easiest monuments to miss. In medieval Leiden, it was a place almost everyone would have understood.`,
    de: `Schauen Sie nach unten. Nicht auf die Fassaden. Nicht auf das Rathaus. Auf das Pflaster. Zwischen all den Steinen liegt ein Objekt, an dem die meisten Besucher wahrscheinlich einfach vorbeigehen würden: der Blaue Stein, auf Niederländisch De Blauwe Steen.

Er wirkt unscheinbar. Keine hohe Mauer weist auf ihn hin. Kein Denkmal erhebt sich darüber. Im mittelalterlichen Leiden war diese Stelle jedoch von großer symbolischer Bedeutung.

Der ältere Teil der Stadt war in Verwaltungsbezirke gegliedert. Vier der ältesten Bezirke trafen sich genau hier. Dadurch wurde der Blaue Stein zu einem symbolischen Mittelpunkt der Stadt. Bereits 1321 erscheint er im Zusammenhang mit der städtischen Rechtsprechung.

Versuchen Sie, die heutige Breestraat für einen Moment auszublenden. Keine Fahrräder. Keine Geschäfte. Kein moderner Verkehr. Stellen Sie sich stattdessen Menschen vor, die sich auf der Straße versammeln, weil eine Entscheidung der städtischen Obrigkeit verkündet wird.

An dieser Stelle müssen wir mit der Geschichte vorsichtig umgehen. Man hört gelegentlich, Verurteilte seien auf diesem Stein öffentlich zur Schau gestellt worden. Dafür gibt es keinen ausreichenden historischen Beweis.

Es wird allerdings vermutet, dass Angeklagte oder Verurteilte auf oder bei dem Stein standen, wenn ihr Urteil bekanntgegeben wurde. Am Rathaus befand sich die sogenannte Roepstoel, eine erhöhte Stelle, von der aus öffentliche Mitteilungen verkündet werden konnten. Wie ein solcher Vorgang genau ablief, wissen wir nicht.

Gerade diese Unsicherheit ist wichtig. Geschichte ist nicht immer vollständig. Manchmal bleibt kein Augenzeugenbericht erhalten. Nur ein Gegenstand. Ein Eintrag. Eine Tradition. Und daraus muss vorsichtig rekonstruiert werden, was wahrscheinlich geschehen ist.

Später verlagerte sich ein wichtiger Teil der Leidener Rechtsprechung in Richtung Gravensteen und auf den Platz, der bis heute Gerecht heißt — Recht oder Gericht. Damit ist dieser unscheinbare Stein ein guter Ausgangspunkt für eine größere Frage: Wer hatte in einer mittelalterlichen Stadt Macht?

Wer durfte urteilen? Und was geschah mit einem Menschen, der gegen die Regeln verstieß? Schauen Sie noch einmal nach unten, bevor Sie weitergehen. Heute fahren und laufen täglich Menschen über diese Stelle. Vor siebenhundert Jahren wusste vermutlich fast jeder Leidener, warum sie wichtig war.`,
  }),
  L005: edition({
    nl: `Kijk naar die muren. Dik. Gesloten. Kleine ramen. Dit gebouw hoefde vroeger niet vriendelijk te zijn. Het moest mensen binnenhouden. Maar dat is niet hoe het verhaal begon.

In de late twaalfde of vroege dertiende eeuw stond hier een zware stenen toren die verbonden was met de graven van Holland. Waarschijnlijk was het oorspronkelijk een veilige toevlucht of machtsplek van de graaf. In een stad waarin veel gebouwen nog van hout waren, moet zo'n massieve stenen toren indrukwekkend zijn geweest.

Langzaam veranderde de functie. De plek werd gebruikt voor gevangenschap. En in 1463 gebeurde iets beslissends: Filips de Goede schonk het Gravensteen aan de stad Leiden. Vanaf dat moment werd deze plek steeds sterker verbonden met stedelijke rechtspraak.

Gevangenis. Rechtbank. Tuchthuis. En buiten, op het plein dat nog altijd Gerecht heet, ook met straf. Stel je voor dat je hier als verdachte binnenkwam. Geen moderne gevangeniscel. Geen televisie. Geen advocaat die ieder uur naast je staat.

Je wacht. Misschien in een kleine cel. Je weet dat rechters over je lot beslissen. En als het vonnis zwaar genoeg is, ligt de plaats waar de straf wordt uitgevoerd letterlijk buiten de muren.

In de zestiende eeuw kwam er een cellenblok bij. In de zeventiende eeuw werd het complex verder uitgebreid met ruimtes voor gedwongen arbeid en met nieuwe vertrekken voor de rechtspraak. Gevangenen konden worden ingezet in een spin- of rasphuis: straf betekende niet alleen opsluiting, maar ook discipline en zwaar werk.

Kijk naar de galerij. Rechters konden vanaf het complex zicht hebben op het Gerecht. Daar werden publieke straffen uitgevoerd. De laatste executie bij het Gravensteen vond plaats in 1856. Daarna veranderde de wereld rond dit gebouw langzaam.

Het Gravensteen kreeg uiteindelijk compleet andere functies. Boeken werden opgeslagen waar ooit gevangenen zaten. Studenten kregen college in een gebouw waar eeuwen eerder verdachten op hun vonnis wachtten. En tegenwoordig is het gebouw eigendom van de gemeente Leiden. De Universiteit Leiden is vertrokken; Erfgoed Leiden gebruikt een deel tijdelijk en sinds 2025 organiseert de Pieterskerk rondleidingen door het complex.

Dat maakt deze plek bijna duizelingwekkend. De muren bleven. Maar wat mensen binnen die muren deden, veranderde volledig. Van macht... naar straf... naar kennis... naar erfgoed.`,
    en: `Look at the walls. Thick. Closed. Small windows. For much of its history, this building did not need to feel welcoming. Its job was to keep people inside. But that is not how the story began.

In the late twelfth or early thirteenth century, a heavy stone tower stood here in connection with the Counts of Holland. It was probably conceived as a fortified refuge or stronghold associated with comital power. In a town where timber buildings were still common, a massive stone tower would have made an unmistakable statement.

Then its purpose changed. The site became associated with imprisonment. And in 1463, Philip the Good transferred the Gravensteen to the city of Leiden. From that point onward, this became one of the physical centres of urban justice. Prison.

Court. House of correction. And, immediately outside, punishment. The square in front of the complex is still called Gerecht — literally “Justice” or “Court”. Imagine entering this building as a prisoner. Forget everything you know about a modern prison system.

There is no assumption of comfort. Long prison sentences were not even the dominant form of punishment for much of the medieval period. A person might be fined. Banished. Beaten. Or, in the gravest cases, condemned to death.

The building developed as those ideas about punishment changed. A cell block was added in the sixteenth century. In the seventeenth, the complex expanded again to include facilities connected with forced labour and new judicial rooms. Now look toward the gallery.

Judges could look out toward the place of punishment. Execution was public. Justice was meant not only to punish the convicted person, but also to be seen by everyone else. The final execution associated with the Gravensteen took place in 1856.

After that, the story becomes almost surreal. A place built around imprisonment eventually stored books. Later, Leiden University used the complex for academic purposes. Students attended classes in rooms connected with centuries of punishment and law.

And the transformation is still continuing. The university has now left. The building is owned by the municipality of Leiden. Heritage Leiden is temporarily using parts of it, while guided tours organised by the Pieterskerk have allowed visitors inside since 2025.

The architecture has survived. Its meaning has not stayed fixed. Power. Prison. Punishment. Scholarship. Heritage. The same walls have held all of them.`,
    de: `Sehen Sie sich die Mauern an. Dick. Geschlossen. Kleine Fenster. Dieses Gebäude musste lange Zeit nicht einladend wirken. Es sollte Menschen festhalten. Doch so begann seine Geschichte nicht.

Im späten 12. oder frühen 13. Jahrhundert stand hier ein massiver steinerner Turm, der mit den Grafen von Holland verbunden war. Wahrscheinlich diente er ursprünglich als befestigter Rückzugsort oder als Ausdruck gräflicher Macht. In einer Stadt, in der viele Häuser noch aus Holz bestanden, muss ein solches Steingebäude außergewöhnlich gewirkt haben.

Dann änderte sich seine Funktion. Der Ort wurde zum Gefängnis. 1463 übergab Philipp der Gute das Gravensteen an die Stadt Leiden. Von nun an wurde dieser Komplex immer enger mit der städtischen Justiz verbunden. Gefängnis. Gericht. Zuchthaus.

Und unmittelbar davor: öffentliche Bestrafung. Der Platz vor dem Gebäude heißt bis heute Gerecht — Gericht beziehungsweise Recht. Stellen Sie sich vor, Sie werden als Gefangener durch diese Türen geführt. Ein modernes Gefängnissystem existiert nicht.

Lange Haftstrafen waren im Mittelalter noch keineswegs selbstverständlich. Menschen konnten Geldstrafen erhalten. Aus der Stadt verbannt werden. Körperlich bestraft werden. Oder zum Tode verurteilt werden. Mit den Jahrhunderten veränderte sich auch das Gebäude.

Im 16. Jahrhundert entstand ein Zellenblock. Im 17. Jahrhundert kamen Räume für Zwangsarbeit sowie neue Gerichtsbereiche hinzu. Gefängnis bedeutete nun zunehmend auch Disziplinierung durch Arbeit. Schauen Sie zur Galerie. Von dort aus konnten Vertreter des Gerichts auf den Platz blicken.

Strafe war öffentlich. Sie sollte gesehen werden. Die letzte Hinrichtung am Gravensteen fand 1856 statt. Danach erhielt das Gebäude vollkommen andere Aufgaben. Wo einst Gefangene saßen, wurden später Bücher gelagert. Die Universität Leiden nutzte das Gravensteen jahrzehntelang für Lehre und Forschung.

Heute gehört das Gebäude der Stadt Leiden. Die Universität ist ausgezogen; Erfgoed Leiden nutzt Teile vorübergehend. Seit dem Sommer 2025 werden außerdem Führungen durch den historischen Komplex angeboten. Die Mauern blieben. Ihre Bedeutung änderte sich immer wieder.

Herrschaft. Gefangenschaft. Strafe. Wissenschaft. Kulturerbe. Alles fand innerhalb derselben Mauern statt.`,
  }),
  L006: edition({
    nl: `Ga naar binnen en doe iets wat hier al eeuwenlang gebeurt. Kijk omhoog. Je blik wordt vanzelf meegenomen naar de gewelven, de hoge ramen, de enorme ruimte boven je hoofd. En probeer je dan voor te stellen hoeveel verschillende Leidse levens hier zijn begonnen, geëindigd of herdacht.

Op deze plek stond in de twaalfde eeuw al een kerk. De huidige Pieterskerk kreeg haar vorm vooral vanaf het einde van de veertiende eeuw en groeide generaties lang verder. Mensen begonnen eraan zonder ooit het eindresultaat te zien. Kinderen werden geboren terwijl er gebouwd werd. Ze werden oud. Hun kinderen zagen weer een nieuw deel ontstaan.

En ooit zag dit gebouw er heel anders uit. Aan de westkant stond een enorme toren. Op 5 maart 1512 stortte hij in. Denk even aan het geluid. Steen dat breekt. Hout dat splintert. Een wolk stof boven de stad. Wonderlijk genoeg meldt een eigentijdse bron over de instorting zelf geen dodelijke slachtoffers. De toren werd daarna nooit in zijn oude vorm herbouwd.

Maar de Pieterskerk gaat niet alleen over architectuur. Kijk naar de vloer. Eeuwenlang werden mensen hier begraven. Rembrandts ouders liggen hier. Professoren. Bestuurders. En John Robinson, de predikant van de Engelse separatisten die wij tegenwoordig kennen als de Pilgrims.

Robinson kwam met zijn geloofsgemeenschap naar Leiden nadat zij Engeland hadden verlaten. Een deel van die groep vertrok in 1620 verder richting Amerika. Robinson zelf ging niet mee. Hij bleef in Leiden om de leden van de gemeenschap bij te staan die achterbleven.

Hij stierf hier in 1625 en werd bij deze kerk begraven. Voor veel Amerikaanse bezoekers maakt juist dat deze plek emotioneel. Het Mayflower-verhaal voelt vaak alsof het in Engeland begint en in Amerika eindigt. Maar elf belangrijke jaren liggen hier tussenin.

In Leiden. En een deel daarvan ligt letterlijk onder je voeten. Sinds 1971 wordt de Pieterskerk niet meer als gewone parochiekerk gebruikt. Vandaag is het een monument en ontmoetingsplek voor tentoonstellingen, concerten, academische bijeenkomsten en andere evenementen.

De functie veranderde. Maar mensen komen nog steeds samen onder hetzelfde dak. En misschien is dat de rode draad van deze plek. Bijna negen eeuwen lang hebben Leidenaren hier naar boven gekeken... net zoals jij nu doet.`,
    en: `Step inside. Then do something people have done here for centuries. Look up. Your eyes are pulled toward the vaults, the windows and the huge volume of space above you. Now imagine how many individual lives have passed through this building.

Children were baptised here. Families mourned here. People prayed here. Generations were buried beneath the floor. A church has stood on this site since the medieval period. A Romanesque church associated with the year 1121 preceded the Gothic structure around you. Most of the present building developed through major campaigns beginning in the late fourteenth century and continuing for generations.

Medieval churches were rarely created by one architect in one lifetime. A mason could spend years working on walls he would never see completed. A child could grow into an old person while the building around them was still changing. And once, the skyline above you looked dramatically different.

A huge western tower rose from the church. On 5 March 1512, it collapsed. Imagine the noise. Stone breaking. Timber cracking. Dust rolling across the surrounding streets. A contemporary account indicates that the collapse itself caused no deaths — remarkable for an event of that scale. The great tower was never rebuilt in its previous form.

But architecture is only half the story. Look down now. The floor of the Pieterskerk is also a landscape of memory. Rembrandt's parents were buried here. Scholars and prominent citizens were buried here. And so was John Robinson. For visitors from Britain or the United States, that name connects Leiden directly with the Pilgrim story.

Robinson led an English Separatist congregation that had fled England and eventually settled in Leiden. Members of that community lived here for more than a decade before some decided to cross the Atlantic in 1620. Robinson did not sail on the Mayflower.

He remained in Leiden to care for members of the congregation who could not yet leave. He died here in 1625 and was buried in connection with the Pieterskerk. That matters because the familiar Mayflower story often jumps from England directly to America.

Leiden disappears from the middle. But for the Pilgrims, those Leiden years were not an intermission. They were part of their lives. Today, the building is no longer used as an ordinary parish church. Since the 1970s it has functioned as a historic monument and public meeting place, hosting concerts, exhibitions, university events and cultural programmes.

The purpose changed. The gathering did not. For centuries, people have entered this space carrying very different hopes, fears and memories. And every generation... just like you... looked up.`,
    de: `Betreten Sie die Kirche. Und tun Sie etwas, das Menschen hier seit Jahrhunderten tun. Schauen Sie nach oben. Der Blick folgt automatisch den hohen Fenstern, den Gewölben und dem gewaltigen Raum über Ihnen. Versuchen Sie sich nun vorzustellen, wie viele einzelne Menschenleben mit diesem Ort verbunden sind.

Hier wurde gebetet. Getauft. Getrauert. Begraben. An dieser Stelle stand bereits im Mittelalter eine Kirche. Ein romanischer Vorgängerbau wird mit dem Jahr 1121 verbunden. Die heutige gotische Pieterskerk entstand größtenteils in langen Bauphasen seit dem späten 14. Jahrhundert.

Solche Kirchen waren keine Projekte einer einzigen Generation. Ein Handwerker konnte jahrelang an einem Bau arbeiten, dessen endgültige Form er nie erleben würde. Kinder wurden geboren, während gebaut wurde. Sie wurden erwachsen. Und die Kirche war noch immer nicht fertig.

Damals sah auch die Silhouette völlig anders aus. An der Westseite erhob sich ein gewaltiger Turm. Am 5. März 1512 stürzte er ein. Stellen Sie sich das Geräusch vor. Brechender Stein. Splitterndes Holz. Staub über den Dächern. Ein zeitgenössischer Bericht deutet darauf hin, dass beim eigentlichen Einsturz erstaunlicherweise niemand ums Leben kam. Der große Turm wurde anschließend nicht in seiner früheren Form wieder aufgebaut.

Doch schauen Sie nun nach unten. Auch der Boden erzählt Geschichte. Über Jahrhunderte wurden Menschen in und bei der Pieterskerk bestattet. Die Eltern Rembrandts. Gelehrte. Bedeutende Bürger. Und John Robinson, Prediger jener englischen Glaubensgemeinschaft, deren Mitglieder später als Pilgrims bekannt wurden.

Robinson führte eine Gruppe englischer Separatisten, die ihre Heimat aus religiösen Gründen verlassen hatte und in Leiden lebte. Ein Teil der Gemeinde brach 1620 Richtung Amerika auf. Robinson selbst blieb zurück. Er kümmerte sich weiterhin um jene Mitglieder, die nicht mitreisen konnten.

1625 starb er in Leiden und wurde bei der Pieterskerk begraben. Für viele amerikanische Besucher ist das einer der bewegendsten Aspekte dieses Ortes. Die bekannte Geschichte der Mayflower scheint oft direkt von England nach Amerika zu führen.

Doch dazwischen lagen mehr als zehn Jahre in Leiden. Heute ist die Pieterskerk keine gewöhnliche Gemeindekirche mehr. Seit den 1970er Jahren dient sie als historisches Monument und Veranstaltungsort für Konzerte, Ausstellungen, universitäre Veranstaltungen und kulturelle Begegnungen.

Die Nutzung hat sich verändert. Aber Menschen kommen immer noch zusammen. Unter demselben Dach. In demselben Licht. Und sie schauen nach oben. So wie Generationen vor ihnen.`,
  }),
  L007: edition({
    nl: `Kijk eens naar deze smalle straten rond de Pieterskerk. Het is moeilijk voor te stellen dat een van de bekendste verhalen uit de vroege Amerikaanse geschiedenis hier bijna twaalf jaar lang gewoon... dagelijks leven was. Geen schip. Geen oceaan. Geen Plymouth.

Leiden.

De mensen die we tegenwoordig de Pilgrims noemen, noemden zichzelf destijds eerder Separatisten. Ze waren Engelse protestanten die vonden dat de Church of England niet ver genoeg was hervormd. Onder koning Jacobus I konden zulke overtuigingen juridische vervolging opleveren. Na mislukte vluchtpogingen wist een deel van de gemeenschap Engeland te verlaten. Eerst gingen ze naar Amsterdam. In 1609 kregen John Robinson en zijn groep toestemming om zich in Leiden te vestigen.

En hier begon geen eenvoudig vluchtelingenverhaal met een gelukkig einde. Vrijheid betekende niet automatisch een gemakkelijk leven.

Veel van deze Engelsen kwamen van het platteland. Leiden was een drukke textielstad. Ze moesten ander werk leren, verdienden vaak weinig en probeerden ondertussen hun eigen geloofsgemeenschap bij elkaar te houden. Ouders zagen hun kinderen Nederlands leren en integreren... en begonnen bang te worden dat de volgende generatie uiteindelijk niet meer Engels zou zijn.

Loop richting Kloksteeg 21. Op deze plek kochten John Robinson en drie anderen in 1611 grond en gebouwen bij wat toen de Groenepoort heette. Robinson woonde hier met leden van zijn gemeente. De aanwezigheid van de Engelse gemeenschap werd zo opvallend dat de plek later bekend kwam te staan als de Engelse Poort.

Maar hun wereld reikte verder dan deze binnenplaats. Een paar straten verder woonde William Brewster. In wat toen de weinig elegante naam Stinksteeg droeg, werkte hij aan een geheime drukpers. Daar werden religieuze en politieke teksten gedrukt die tegen het Engelse gezag ingingen en vervolgens naar Engeland werden gesmokkeld. De drukkerij veroorzaakte zelfs diplomatieke problemen.

En toen kwam opnieuw de vraag: blijven we? Of vertrekken we? Na bijna twaalf jaar besloot een deel van de gemeenschap Leiden achter zich te laten. Ze verkochten bezittingen, regelden het schip Speedwell en vertrokken in 1620 via de Vliet naar Delfshaven. Daar begon de route richting Engeland, waar uiteindelijk de Mayflower zou vertrekken.

Niet iedereen ging mee. John Robinson bleef hier. Ook veel andere leden bleven achter. En zelfs op de Mayflower vormden de Leidse Separatisten minder dan de helft van de 102 passagiers. Dus als je hier staat, kijk dan niet alleen naar Amerika.

Kijk naar Leiden. Want vóór de Mayflower een symbool werd... waren het gezinnen die hier werkten, kinderen opvoedden, ruzie maakten, trouwden, geloofden, twijfelden... en zich voor de tweede keer in hun leven afvroegen waar ze thuis konden zijn.`,
    en: `Look around these narrow streets beside the Pieterskerk. For many American visitors, the familiar story begins with a ship. The Mayflower. But if you start there, you miss almost twelve years of people's lives. Before Plymouth, there was Leiden.

The people we now call the Pilgrims were English religious Separatists. They believed the Church of England had not reformed far enough, and under King James I, separation from the established church could bring serious legal consequences. Some members of the community were arrested while trying to leave England. Eventually they escaped to the Dutch Republic, first settling in Amsterdam and then, in 1609, receiving permission to live here in Leiden.

Now imagine arriving here. You speak English. You come largely from rural communities. And suddenly you are living in a crowded Dutch textile city. Leiden gave the group more room to practice their faith, but religious freedom did not solve every problem. Many struggled economically. Their old skills did not always transfer easily to urban work. Some entered the textile industry and earned very little.

Meanwhile, their children were growing up. Speaking Dutch. Making Dutch friends. Becoming part of Leiden. For parents who had already sacrificed almost everything to preserve their religious community, that created another fear: what if their children eventually stopped being English at all?

Now look toward Kloksteeg 21. In March 1611, John Robinson and three associates purchased property here at a site then known as the Groenepoort. Robinson became the pastor at the centre of the congregation, and English families lived around him. The English presence became so strongly associated with the site that it later acquired another name: the English Gate.

And the community was not politically quiet. Nearby, William Brewster operated a printing press in an alley then known as the Stinksteeg — today the William Brewstersteeg. Books attacking English religious policy were printed here and smuggled back across the North Sea. The press became serious enough to contribute to a diplomatic dispute between England and the Dutch Republic.

Then, after almost twelve years, part of the community chose to leave again. This decision was not simply a romantic search for adventure. Money was difficult. They worried about their children's identity. The political situation in Europe was uncertain. And they wanted to establish a community where they could shape religious and social life themselves.

They acquired a small ship, the Speedwell. In 1620, a group left Leiden by water for Delfshaven. From there they sailed to England, where the Speedwell was supposed to cross the Atlantic alongside the Mayflower. The Speedwell repeatedly leaked, however, and was eventually abandoned. Some passengers returned home; others crowded onto the Mayflower.

One correction matters here. The Mayflower did not carry 102 Leiden Pilgrims. It carried 102 passengers in total, and fewer than half belonged to the Separatist group. The others were colonists whom the Separatists referred to as “Strangers.”

And John Robinson? He never crossed the Atlantic. He stayed in Leiden with those who remained behind and died here in 1625. So stand here for a moment before turning the story into an American one. These people were refugees, workers, parents and neighbours in Leiden long before they became historical symbols. For almost twelve years... this was home.`,
    de: `Schauen Sie sich die engen Straßen rund um die Pieterskerk an. Eines der bekanntesten Kapitel der frühen amerikanischen Geschichte bestand hier fast zwölf Jahre lang aus etwas sehr Alltäglichem: Arbeiten. Wohnen. Kinder erziehen. Glauben.

Die Menschen, die wir heute als Pilgrims kennen, bezeichneten sich damals eher als englische Separatisten. Sie waren Protestanten, denen die englische Staatskirche nicht weit genug reformiert erschien. Unter König Jakob I. konnten sie wegen ihrer religiösen Haltung verfolgt werden. Nach mehreren Fluchtversuchen gelangte ein Teil der Gemeinschaft in die Niederlande. Zunächst lebten sie in Amsterdam; 1609 durfte sich die Gruppe um John Robinson in Leiden niederlassen.

Die Niederländische Republik bot vergleichsweise mehr religiösen Spielraum. Doch Freiheit war nicht dasselbe wie Wohlstand. Viele kamen aus ländlichen Gegenden Englands. Leiden war eine dicht bebaute, geschäftige Textilstadt. Die Neuankömmlinge mussten sich an andere Arbeitsbedingungen anpassen, manche verdienten nur wenig.

Gleichzeitig wuchsen ihre Kinder in einer niederländischen Umgebung auf. Sie lernten die Sprache. Sie integrierten sich. Und ihre Eltern begannen sich zu fragen, ob die nächste Generation ihre englische Identität verlieren würde. Gehen Sie gedanklich nun zur Kloksteeg 21.

Im Jahr 1611 kauften John Robinson und drei weitere Männer hier Grundbesitz an einer Stelle, die damals Groenepoort hieß. Robinson lebte hier mit Mitgliedern seiner Gemeinde. Die englische Präsenz prägte den Ort so stark, dass die Anlage später als Engelse Poort, Englisches Tor, bekannt wurde.

Einige Straßen weiter arbeitete William Brewster. In einer Gasse, die damals den wenig schmeichelhaften Namen Stinksteeg trug, betrieb er eine Druckerei. Dort entstanden oppositionelle Schriften, die heimlich nach England gebracht wurden. Die Tätigkeit der Druckerei führte sogar zu diplomatischen Spannungen.

Nach fast zwölf Jahren stand die Gemeinschaft wieder vor einer Entscheidung. Bleiben? Oder erneut alles zurücklassen? Ein Teil entschied sich für die Auswanderung nach Amerika. 1620 verließen Mitglieder der Gruppe Leiden auf dem Wasserweg Richtung Delfshaven. Dort wartete die Speedwell, die sie nach England bringen sollte. Anschließend war geplant, gemeinsam mit der Mayflower den Atlantik zu überqueren.

Doch nicht alle gingen. John Robinson blieb. Viele Gemeindemitglieder blieben ebenfalls. Und selbst auf der Mayflower gehörte weniger als die Hälfte der 102 Passagiere zur separatistischen Glaubensgemeinschaft. Deshalb sollte man diesen Ort nicht nur als Vorgeschichte Amerikas betrachten. Fast zwölf Jahre lang war Leiden kein Zwischenstopp. Es war ihr Zuhause.`,
  }),
  L008: edition({
    nl: `Bekijk de poort vanaf de straat. Achter de poort ligt een bewoond hofje. Buiten: stemmen, fietsen, de Pieterskerk, de stad. Binnen: een kleine tuin. Huisjes. Stilte. Dat contrast is precies waarom Leidse hofjes zo bijzonder zijn.

Een hofje is geen paleis en ook geen klooster. Het is een groep kleine woningen rond een gezamenlijke binnenplaats, meestal gesticht uit liefdadigheid. Vermogende mensen lieten geld of bezit na om ouderen, weduwen of andere mensen met weinig middelen een veilige woning te geven.

En dit hofje heeft twee geschiedenissen over elkaar heen liggen. De eerste ken je inmiddels. Hier woonde vanaf 1611 de Engelse predikant John Robinson met mensen uit de gemeenschap die later bekend zou worden als de Pilgrims. Hij stierf hier in 1625. De plek werd de Engelse Poort genoemd.

Maar kijk om je heen. De huisjes die je nu ziet behoren tot een later verhaal. Jean Pesijn en Marie de Lannoy waren Franstalige protestantse vluchtelingen uit de omgeving van het huidige Lille. Ze behoorden tot de Waalse Hervormde gemeenschap in Leiden.

Hun nalatenschap moest arme, oudere Waalse mannen en vrouwen onderdak geven. Na hun overlijden voerden executeurs die wens uit. Op de plek van de Engelse Poort werden twaalf woningen gebouwd. Boven de toegangspoort staat nog altijd het jaar 1683.

En daarmee zie je iets dat gemakkelijk verdwijnt uit geschiedenisboeken. Niet iedere vorm van macht was een stadhuis. Niet iedere erfenis was een schilderij. Sommige mensen lieten woningen achter. Een kamer. Een dak. Een deur die dicht kon.

Een kleine gemeenschap waarin iemand met weinig geld toch een zekere mate van veiligheid had. Het hofje is bovendien geen decor. Er wonen nog steeds mensen. Dat betekent dat jij hier geen museumzaal binnenloopt, maar iemands woonomgeving.

Praat zacht. Blijf op de paden. Richt je camera niet op ramen of bewoners. De beste manier om deze geschiedenis te respecteren is eigenlijk heel eenvoudig: gedraag je als gast. En wanneer je straks weer door de poort naar buiten stapt, merk dan hoe snel de stad terugkomt.

Dat was juist de kracht van een hofje. Een kleine wereld van rust... verborgen midden in de grote.`,
    en: `Look at the gate from the street. Beyond it lies a courtyard where people still live. Outside: bicycles, voices, the Pieterskerk, the movement of the city. Inside: small houses, a garden and quiet. This is a hofje. There is no perfect one-word English translation.

An almshouse courtyard comes close: a group of modest homes arranged around a shared enclosed garden, usually created through a charitable endowment to house people who had limited financial means. Leiden has many of them. And this particular courtyard contains two very different histories.

The first belongs to the English Separatists. John Robinson lived on this site from 1611 until his death in 1625, surrounded by members of the congregation later associated with the Pilgrims. The area became known as the English Gate. But the houses around you today belong to a later chapter.

Jean Pesijn and Marie de Lannoy were French-speaking Protestant refugees connected with Leiden's Walloon Reformed community. They arranged for their wealth to support elderly Walloon men and women who were poor. After their deaths, the people responsible for executing their wishes acquired the site and created a courtyard of twelve homes.

Look above the entrance. The date 1683 remains there. Think about what charity meant before the modern welfare state. No national pension system. No broad public social housing network. If you were elderly and poor, security might depend on family, church, municipal poor relief... or the generosity of someone who had died years earlier.

A hofje could offer something very basic. A room. A roof. A community. Some dignity. And unlike many historic places you will visit in Leiden, this one still performs its most fundamental function. People live here. This is not an open-air museum.

When you walk into the courtyard, you are entering somebody's home environment. Visit Leiden explicitly asks visitors to come during daytime, keep their voices low and respect residents' privacy. So resist the urge to treat every doorway as a photograph.

Stand still instead. Notice the proportions. The enclosed garden. The way the noise of the city is filtered out by a single gateway. Then walk back through the arch. Within a few steps, the city surrounds you again. That contrast is the architecture of the hofje. A protected little world... hidden inside Leiden.`,
    de: `Betrachten Sie das Tor von der Straße aus. Dahinter liegt ein noch heute bewohnter Hof. Draußen: Fahrräder, Stimmen, die Pieterskerk, städtische Bewegung. Drinnen: kleine Häuser, ein Garten, Ruhe. Das ist ein hofje.

Eine ganz exakte deutsche Übersetzung gibt es kaum. Man kann es als einen gestifteten Wohnhof verstehen: kleine Wohnungen gruppieren sich um einen gemeinsamen Innenhof und wurden häufig durch privates Vermögen finanziert, um älteren oder armen Menschen Unterkunft zu bieten.

Dieses Hofje besitzt zwei historische Schichten. Die erste haben Sie bereits kennengelernt. John Robinson lebte von 1611 bis zu seinem Tod 1625 an dieser Stelle zusammen mit Mitgliedern jener englischen Gemeinde, aus der später ein Teil der Pilgrims hervorging.

Der Ort wurde als Engelse Poort, Englisches Tor, bekannt. Die heutigen Häuser stammen jedoch aus einer späteren Zeit. Jean Pesijn und Marie de Lannoy waren französischsprachige protestantische Flüchtlinge und gehörten zur wallonisch-reformierten Gemeinschaft in Leiden.

Ihr Vermögen sollte armen älteren Männern und Frauen dieser Gemeinde Unterkunft sichern. Nach ihrem Tod wurde dieser Wunsch umgesetzt. An der Stelle der Englischen Pforte entstand ein Hof mit zwölf Wohnungen. Über dem Eingang steht das Jahr 1683.

Denken Sie daran, was soziale Fürsorge damals bedeutete. Es gab keinen modernen Wohlfahrtsstaat. Keine staatliche Altersrente, wie wir sie heute kennen. Wer arm und alt war, war auf Familie, Kirche, städtische Armenhilfe oder private Stiftungen angewiesen.

Ein Hofje konnte deshalb etwas sehr Konkretes bedeuten: ein Dach. ein Zimmer. Nachbarn. Sicherheit. Und dieser Ort ist bis heute kein Museum. Hier wohnen Menschen. Wenn Sie den Hof betreten, besuchen Sie eine reale Wohnumgebung. Sprechen Sie leise.

Bleiben Sie respektvoll. Fotografieren Sie keine Bewohner oder direkt in ihre Fenster. Gehen Sie anschließend wieder durch das Tor. Mit wenigen Schritten sind Sie zurück im Lärm der Stadt. Genau dieser Übergang macht das Hofje verständlich. Eine kleine geschützte Welt... mitten in Leiden.`,
  }),
  L009: edition({
    nl: `Kijk om je heen. Bomen. Gras. Mensen op een bankje. Misschien hoor je vogels. En probeer nu dit te begrijpen: de rust die je hier ziet bestaat voor een deel omdat er ooit bijna alles verdween. Op een maandagmiddag ligt in het Steenschuur een schip.

Het is 12 januari 1807. Aan boord ligt ongeveer 17.760 kilo buskruit — in de bronnen van toen ongeveer 37.000 pond. Het schip is onderweg van Haarlem naar Delft. Om kwart over vier 's middags gebeurt iets waarvan we de oorzaak nog altijd niet zeker weten.

Het kruit ontploft. Kijk naar de ruimte om je heen. Daar waar jij nu groen ziet, stonden huizen. Straten. Kamers waarin mensen aten, lazen, werkten en sliepen. De explosie vernietigt in seconden een deel van de binnenstad.

Meer dan 150 mensen komen om. Meer dan tweeduizend raken gewond. Ongeveer 220 woningen worden vernietigd of zo zwaar beschadigd dat ze onbewoonbaar zijn. Zelfs verder van de explosie springen ramen en worden dakpannen van huizen geblazen.

En daarna is er stilte... gevolgd door chaos. Mensen zoeken familieleden. Gewonden moeten worden verzorgd. Huizen staan open of zijn verdwenen. Diezelfde avond verschijnt koning Lodewijk Napoleon op de plaats van de ramp. Dat bezoek is vastgelegd in prenten die tegenwoordig in het Rijksmuseum worden bewaard.

Maar een stad repareer je niet in één nacht. De open plek bleef jarenlang bestaan. Leidenaren noemden haar de Grote Ruïne. Een deel van de noordzijde werd later opnieuw bebouwd. Op een groot deel van het open terrein kwam uiteindelijk dit park. Het huidige Van der Werfpark werd in 1886 aangelegd.

Dat betekent dat het park zelf een spoor van de ramp is. Niet omdat hier overal puin ligt. Juist omdat dat niet zo is. De afwezigheid is het monument. Kijk richting de kade. Daar zit een gedenksteen die de plaats van het kruitschip markeert.

En kijk daarna opnieuw naar het park. Een rustige groene plek midden in een dichtbebouwde stad. Die open ruimte is niet toevallig. Ze is de vorm die een ramp... meer dan twee eeuwen later... nog altijd in Leiden achterlaat.`,
    en: `Look around you. Trees. Grass. A bench. People walking through a quiet city park. Now consider something unsettling: part of this peaceful open space exists because an entire piece of the city once disappeared. It is a Monday afternoon in January.

A cargo vessel is lying in the Steenschuur canal. On board is roughly 17,760 kilograms of gunpowder — about 37,000 Dutch pounds in contemporary measurements. The ship is travelling from Haarlem toward Delft. At approximately a quarter past four on 12 January 1807, something happens on board.

We still do not know exactly what. Then the gunpowder explodes. Look at the space around you. There were houses here. Families. Rooms. Possessions. Streets with ordinary Monday-afternoon life inside them. Within seconds, a residential section of central Leiden was devastated.

More than 150 people lost their lives. More than 2,000 people were injured, and approximately 220 houses were destroyed or declared uninhabitable. Windows shattered and roof tiles were torn away even in areas farther from the blast. Then came the rescue.

The searching. The wounded. The homeless. And a city trying to understand what had just happened. That same evening, King Louis Napoleon, ruler of the Kingdom of Holland, visited the disaster site. Contemporary prints recording his presence among the ruins survive in the Rijksmuseum.

But political attention could not rebuild a neighbourhood overnight. For years, the devastated area remained open. Leiden residents called it the Grote Ruïne — the Great Ruin. Parts of the area were eventually rebuilt. On the northern side, new construction later included the physics laboratory that became associated with Leiden University.

But much of the open ground remained. In 1886, the Van der Werfpark was created here. And that creates one of the most unusual historical experiences in Leiden. At many disaster sites, you look for surviving ruins. Here, you look for an absence.

The green space is evidence. Across the water, a memorial stone marks the approximate position of the gunpowder vessel. Stand here and look at the trees again. A park feels like the opposite of catastrophe. Perhaps that is precisely why this location is so powerful.

The explosion lasted seconds. The empty space it created... still shapes the city more than two centuries later.`,
    de: `Schauen Sie sich um. Bäume. Rasen. Bänke. Ein ruhiger Park mitten in einer dicht bebauten Stadt. Und nun stellen Sie sich eine einfache Frage: Warum ist hier überhaupt so viel Platz? Die Antwort führt zu einer der schwersten Katastrophen der Leidener Geschichte.

Es ist ein Montagnachmittag im Januar. Im Steenschuur liegt ein Frachtschiff. An Bord befinden sich ungefähr 17.760 Kilogramm Schießpulver — in damaligen Quellen rund 37.000 Pfund. Das Schiff ist auf dem Weg von Haarlem nach Delft. Am 12. Januar 1807, gegen Viertel nach vier am Nachmittag, geschieht an Bord etwas, dessen genaue Ursache bis heute nicht geklärt ist.

Dann explodiert das Pulver. Sehen Sie sich den Raum um Sie herum an. Hier standen Häuser. Hier lagen Zimmer. Hier lebten Familien. Innerhalb weniger Sekunden wurde ein ganzer Teil der Innenstadt verwüstet. Mehr als 150 Menschen starben. Mehr als 2.000 wurden verletzt. Rund 220 Häuser wurden zerstört oder unbewohnbar. Selbst weiter entfernt zerbarsten Fensterscheiben und wurden Dachziegel von den Häusern gerissen.

Danach begann die Suche. Nach Verletzten. Nach Angehörigen. Nach Unterkünften für Menschen, deren Häuser nicht mehr existierten. Noch am selben Abend besuchte König Louis Bonaparte, Lodewijk Napoleon, die Unglücksstelle. Zeitgenössische Darstellungen dieses Besuchs befinden sich heute im Rijksmuseum.

Doch der zerstörte Stadtteil ließ sich nicht schnell ersetzen. Die offene Fläche blieb jahrelang bestehen. Die Leidener nannten sie die Grote Ruïne, die Große Ruine. Später wurden Teile wieder bebaut. Ein großer Teil der offenen Fläche erhielt jedoch eine andere Funktion.

1886 entstand hier der Van der Werfpark. Damit ist die Grünfläche selbst ein historischer Hinweis. Nicht weil die Zerstörung noch offen sichtbar wäre. Sondern weil hier etwas fehlt. Auf der anderen Seite des Wassers markiert ein Gedenkstein die Stelle, an der das Pulverschiff lag.

Schauen Sie danach wieder auf die Bäume. Die Explosion dauerte nur wenige Augenblicke. Doch die Lücke, die sie in Leiden hinterließ... ist mehr als zweihundert Jahre später noch immer Teil des Stadtplans.`,
  }),
  L010: edition({
    nl: `Kijk eens naar de planten om je heen. Sommige zien er misschien gewoon mooi uit. Maar vier eeuwen geleden kon een plant hier iets heel anders betekenen. Een medicijn. Een wetenschappelijk raadsel. Een kostbaar bezit. Of een organisme dat iemand in Leiden nog nooit eerder had gezien.

De Hortus botanicus werd in 1590 gesticht voor de jonge Universiteit Leiden. Daarmee is dit aantoonbaar de oudste botanische tuin van Nederland. Het oorspronkelijke doel was praktisch: studenten geneeskunde moesten planten leren herkennen die als geneesmiddel werden gebruikt.

Maar drie jaar later arriveerde iemand die de tuin veel groter zou maken dan een verzameling geneeskrachtige kruiden. Carolus Clusius. Hij was al door Europa gereisd, had voor het hof in Wenen gewerkt en correspondeerde met plantenliefhebbers en geleerden in verschillende landen. In 1593 werd hij de eerste prefect van de Leidse Hortus.

Samen met hortulanus Dirck Cluyt legde hij hier in één seizoen een tuin aan met meer dan 700 soorten en 1.585 geregistreerde plantenexemplaren. En tussen die planten stond iets wat tegenwoordig bijna onmogelijk los te denken is van Nederland: de tulp.

Maar vergeet even het cliché van tulpenvelden en toeristenwinkels. De tulp kwam niet uit Nederland. Clusius bracht een grote verzameling bollen mee uit zijn Europese netwerk. Hij was niet de eerste persoon die hier ooit een tulp had, maar volgens de Hortus was hij wel degene die de eerste grote Nederlandse tulpencollecties succesvol kweekte.

De bollen waren kostbaar. Zo kostbaar dat op een prent uit 1610 een hek te zien is rond de tulpenbedden om diefstal tegen te gaan. Loop straks naar de Clusiustuin. Wat je daar ziet is een reconstructie van de vroege tuin, gebaseerd op oude beplantingslijsten en afbeeldingen.

Probeer daar de moderne stad even weg te denken. Geen laboratoria. Geen DNA-analyse. Geen internetdatabase waarin je binnen seconden een plant kunt identificeren. Een onbekende bol arriveert uit een ander deel van de wereld. Je plant hem.

Je wacht. En pas wanneer hij groeit en bloeit, begint het onderzoek. Dat is wat hier eeuwenlang gebeurde. De Hortus is daarom niet alleen een mooie tuin. Het is een plek waar Leiden leerde dat kennis soms begint met iets heel eenvoudigs: goed kijken naar wat groeit.`,
    en: `Look at the plants around you. Today, you may first notice their colour, shape or beauty. Four centuries ago, a plant arriving here could mean something entirely different. A medicine. A scientific mystery. A valuable possession. Or a living organism that almost nobody in Leiden had ever seen before.

The Leiden University botanical garden was founded in 1590, making it the oldest botanical garden in the Netherlands. Its original purpose was closely connected to medicine: students needed to learn how to recognise the plants used in medical practice.

Then, in 1593, a remarkable botanist arrived. Carolus Clusius, also known as Charles de l'Écluse. He had travelled throughout Europe, worked at the imperial court in Vienna and developed an international network through which plants, bulbs, seeds and botanical knowledge moved across borders.

Clusius became the first prefect — effectively the first director — of the Leiden Hortus. Together with the garden's first hortulanus, or head gardener, Dirck Cluyt, he created a collection containing more than 700 species and 1,585 registered plant specimens.

Among them was a flower that visitors now associate almost automatically with the Netherlands. The tulip. But there is an important correction to the familiar national story. Tulips are not Dutch in origin. And Clusius was not the first person ever to bring one into the Netherlands.

What he did do was establish some of the earliest major and successful tulip collections here. His knowledge had developed partly through contacts connected to the Ottoman world, where tulips had already been admired as cultivated flowers for generations.

These bulbs became extremely desirable. A print from 1610 even shows a fence surrounding the precious tulip beds to help protect them from theft. Later in the seventeenth century, tulips developed into luxury objects and eventually became connected with the famous speculative market now remembered as Tulip Mania.

But do not reduce this place to that story. The real importance of the Hortus is broader. Plants from different parts of the world arrived here to be cultivated, observed, classified and studied. Walk toward the reconstructed Clusius Garden.

Its beds are based on historical planting lists and illustrations. Now remove modern science from your imagination. No DNA analysis. No instant photographs. No global plant database. A bulb arrives from another country. You put it into the soil.

You wait. And only when it grows do you begin to understand what you have received. For centuries, that process of curiosity has taken place here. The Hortus is therefore not simply a beautiful garden. It is part of Leiden's history as a city where people learned by observing the living world.`,
    de: `Sehen Sie sich die Pflanzen um Sie herum an. Heute denken wir vielleicht zuerst an ihre Schönheit. Vor vier Jahrhunderten konnte eine unbekannte Pflanze hier etwas völlig anderes bedeuten. Ein Arzneimittel. Ein wissenschaftliches Rätsel.

Ein kostbarer Besitz. Oder ein Lebewesen, das kaum jemand in Leiden jemals zuvor gesehen hatte. Der Botanische Garten der Universität Leiden wurde 1590 gegründet und ist damit der älteste botanische Garten der Niederlande. Ursprünglich sollte er vor allem dem medizinischen Unterricht dienen. Studenten mussten jene Pflanzen erkennen können, die zur Herstellung von Arzneimitteln verwendet wurden.

Drei Jahre später kam ein Mann nach Leiden, der die Entwicklung des Gartens entscheidend beeinflussen sollte. Carolus Clusius, eigentlich Charles de l'Écluse. Er war durch Europa gereist, hatte am kaiserlichen Hof in Wien gearbeitet und verfügte über ein weitreichendes Netzwerk von Gelehrten und Pflanzenliebhabern.

1593 wurde er der erste Präfekt, also Leiter, der Leidener Hortus. Gemeinsam mit dem ersten Hortulanus Dirck Cluyt entstand innerhalb kurzer Zeit eine Sammlung mit mehr als 700 Arten und 1.585 registrierten Pflanzenexemplaren. Darunter befand sich eine Pflanze, die heute weltweit mit den Niederlanden verbunden wird.

Die Tulpe. Doch die bekannte Geschichte muss etwas korrigiert werden. Die Tulpe stammt nicht aus den Niederlanden. Clusius war auch nicht der erste Mensch, der überhaupt Tulpen in das Land brachte.

Er kultivierte jedoch eine der ersten großen niederländischen Sammlungen erfolgreich. Seine Pflanzen und sein Wissen waren Teil eines internationalen Netzwerkes, das bis in die Welt des Osmanischen Reiches reichte, wo Tulpen schon lange als Gartenpflanzen geschätzt wurden.

Die Zwiebeln waren wertvoll. Auf einer Darstellung von 1610 ist sogar ein Zaun um die Tulpenbeete zu erkennen, der die kostbaren Pflanzen vor Diebstahl schützen sollte. Gehen Sie später in den Clusiusgarten. Die heutige Anlage ist eine historische Rekonstruktion auf Grundlage alter Pflanzenlisten und Abbildungen.

Versuchen Sie dort, unsere moderne Wissenschaft für einen Moment zu vergessen. Keine DNA-Analyse. Keine Datenbank. Keine Möglichkeit, innerhalb weniger Sekunden eine unbekannte Art zu bestimmen. Eine Zwiebel erreicht Leiden. Man pflanzt sie.

Man wartet. Und erst wenn sie wächst und blüht, beginnt das eigentliche Studium. Genau diese Art der Neugier prägt diesen Ort seit Jahrhunderten. Der Hortus ist deshalb nicht einfach nur ein schöner Garten. Er gehört zur Geschichte Leidens als Wissenschaftsstadt.`,
  }),
  L011: edition({
    nl: `Kijk om je heen. Misschien denk je: Is dit het? Geen zeventiende-eeuws geboortehuis. Geen slaapkamer van Rembrandt. Geen atelier. Het huis waarin Rembrandt Harmenszoon van Rijn op 15 juli 1606 werd geboren, bestaat niet meer. En juist daarom moet je hier iets doen wat bij geschiedenis vaak noodzakelijk is.

Je moet kijken naar wat verdwenen is. Stel je deze buurt vier eeuwen geleden voor. Vlakbij stond een molen van Rembrandts familie. Zijn vader, Harmen Gerritszoon van Rijn, was molenaar. Het ging om een moutmolen: hier werd mout gemalen voor de bierproductie.

De familienaam “Van Rijn” paste letterlijk bij hun omgeving. Rembrandt groeide niet op als zoon van een hofschilder of aristocraat. Hij was een jongen uit een relatief welgesteld Leids ondernemersgezin. Volgens de Leidse bronnen was hij het negende kind van Harmen en Neeltje van Zuytbrouck.

Vanaf hier liep hij door dezelfde stad waar jij nu doorheen loopt. Naar de Latijnse School. Langs kerken en markten. Later naar het atelier van Jacob van Swanenburg, waar hij tussen ongeveer 1620 en 1623 zijn eerste serieuze schilderopleiding kreeg.

En dan gebeurt iets fascinerends. Wij kennen Rembrandt nu als een naam die boven museumzalen hangt. Een meester. Een icoon. Maar hier was hij nog niemand. Hier moest hij leren kijken. Een gezicht natekenen. Licht begrijpen. Mislukken. Opnieuw beginnen.

Rond zijn achttiende schilderde hij in Leiden vroege werken die nog zoekend zijn. Museum De Lakenhal bezit tegenwoordig zijn Brillenverkoper, onderdeel van de vroegst bekende serie schilderijen van Rembrandt. Het geboortehuis zelf overleefde die roem niet.

In 1906 werd de plek bij Rembrandts driehonderdste geboortedag met een gevelsteen gemarkeerd. Museum De Lakenhal stelt dat het oorspronkelijke zeventiende-eeuwse huis verloren was gegaan, een latere reconstructie in de vroege twintigste eeuw werd gesloopt en uiteindelijk ook de industriële bebouwing hier weer verdween.

Dus nee. Je kunt Rembrandts huis hier niet binnengaan. Maar misschien is dat niet het belangrijkste. Kijk om je heen. De stad is er nog. Dit is de omgeving waarin Rembrandt leerde kijken. En uiteindelijk werd juist dat kijken zijn beroemdste talent.`,
    en: `Look around. You may be wondering: Is this really it? There is no seventeenth-century birthplace to enter. No preserved childhood bedroom. No reconstructed family kitchen. The house in which Rembrandt Harmenszoon van Rijn was born on 15 July 1606 no longer exists.

So this location asks something unusual of you. Instead of looking at a monument, you have to imagine an absence. Four centuries ago, the surroundings were closely connected to Rembrandt's family business. His father, Harmen Gerritszoon van Rijn, was a miller.

The family operated a malt mill, grinding material used in beer production. Rembrandt's parents lived nearby in the Weddesteeg, where Rembrandt was born as their ninth child. He was not born into a royal court. He was not the son of a famous artist.

He grew up in a commercially active Leiden family. And before “Rembrandt” became a name printed on museum walls around the world, he was simply a boy walking these streets. He attended Leiden's Latin School. He briefly enrolled at the university.

And as a teenager he began training with the Leiden painter Jacob van Swanenburg, roughly between 1620 and 1623. Try to forget the masterpieces for a moment. Forget The Night Watch. Forget the self-portraits. Here, Rembrandt still had to learn.

How does light fall across a face? How do you make paint suggest skin? How do you make someone in a picture appear to think, breathe or worry? His early Leiden paintings reveal that process. Around the age of eighteen, he produced works that are much less polished than his later masterpieces but already show an intense interest in light, expression and human character.

Museum De Lakenhal now owns The Spectacles Seller, part of Rembrandt's earliest known group of paintings. The remarkable thing is that the birthplace itself did not survive the fame of the man born there.

A commemorative marker was installed in 1906 for the three-hundredth anniversary of his birth. Museum De Lakenhal explains that the original seventeenth-century house had already disappeared; a later reconstruction was demolished in the early twentieth century as industrial buildings expanded.

Today, almost nothing architectural takes you directly back to 1606. And perhaps that is why the place works. You are forced to imagine Rembrandt before history had decided that he mattered. A child. A student. An apprentice. Someone learning how to look.

And it was that ability to look — more closely than almost anyone around him — that eventually made him famous.`,
    de: `Schauen Sie sich um. Vielleicht fragen Sie sich: Ist das wirklich alles? Kein erhaltenes Geburtshaus. Kein Kinderzimmer Rembrandts. Keine historische Wohnung, die man betreten kann. Das Haus, in dem Rembrandt Harmenszoon van Rijn am 15. Juli 1606 geboren wurde, existiert nicht mehr.

Deshalb funktioniert dieser Ort anders als eine Kirche oder ein Stadttor. Man muss sich vorstellen, was verschwunden ist. Vor vier Jahrhunderten war dieses Viertel eng mit der Arbeit von Rembrandts Familie verbunden. Sein Vater Harmen Gerritszoon van Rijn war Müller. Die Familie betrieb eine Malzmühle, in der Material für die Bierherstellung gemahlen wurde.

In einem Haus in der Weddesteeg lebten Rembrandts Eltern. Rembrandt wurde dort als ihr neuntes Kind geboren. Er war nicht der Sohn eines Hofmalers. Nicht Teil einer aristokratischen Künstlerdynastie. Er wuchs in einer wirtschaftlich recht gut gestellten Leidener Familie auf.

Bevor sein Name weltweit berühmt wurde, war Rembrandt einfach ein Junge, der durch diese Straßen ging. Er besuchte die Lateinschule. Er schrieb sich kurz an der Universität ein. Und etwa zwischen 1620 und 1623 lernte er beim Leidener Maler Jacob van Swanenburg.

Vergessen Sie für einen Moment die berühmten Meisterwerke. Rembrandt musste zunächst lernen. Wie fällt Licht auf ein Gesicht? Wie entsteht Tiefe? Wie kann ein gemalter Mensch traurig, neugierig oder erschrocken wirken? Seine frühen Arbeiten aus Leiden zeigen genau diese Suche.

Um 1624 malte der junge Rembrandt Werke, die technisch noch nicht die Sicherheit seiner späteren Bilder besitzen. Doch Interesse an Licht, Ausdruck und menschlicher Psychologie ist bereits zu erkennen. Museum De Lakenhal besitzt heute den Brillenverkäufer, der zu seinen frühesten bekannten Gemälden gehört.

Das Geburtshaus selbst überlebte den späteren Ruhm nicht. 1906 erinnerte eine Gedenkmarkierung an seinen dreihundertsten Geburtstag. Museum De Lakenhal weist darauf hin, dass das ursprüngliche Haus aus dem 17. Jahrhundert bereits verloren war und eine spätere Rekonstruktion zu Beginn des 20. Jahrhunderts industrieller Erweiterung weichen musste.

Heute muss man sich diesen Ort deshalb vorstellen. Und vielleicht passt das ausgerechnet zu Rembrandt. Denn sein ganzes Leben drehte sich darum, genauer hinzusehen.`,
  }),
  L012: edition({
    nl: `Stel je voor dat je wakker wordt en het eerste waar je aan denkt eten is. Niet wat je gaat eten. Of je gaat eten. De stadspoorten zijn dicht. Buiten liggen duizenden soldaten. Binnen worden de voorraden kleiner. En dit duurt niet één dag.

Niet één week. Maanden. Dit is Leiden in 1574. De stad heeft in 1572 partij gekozen tegen het gezag van koning Filips II. In oktober 1573 sluit het koninklijke leger onder Francisco de Valdés Leiden voor het eerst in. Even verdwijnt het leger.

De Leidenaren krijgen een kans hun voorraden aan te vullen en de Spaanse verdedigingswerken af te breken. Ze doen het onvoldoende. Op 26 mei 1574 zijn de troepen terug. En nu begint het echte drama. Denk de moderne stad weg. Geen supermarkt.

Geen vrachtwagen die morgen eten brengt. De velden buiten de muren zijn onbereikbaar. Voedsel wordt gerantsoeneerd. Arme inwoners worden het eerst hard getroffen. En dan komt ziekte. Historici discussiëren over het exacte dodental. Schattingen lopen sterk uiteen, maar duizenden mensen sterven tijdens het beleg door een combinatie van pest, ziekte, slecht drinkwater en voedselschaarste.

Binnen de stad ontstaat ruzie. Volhouden? Of onderhandelen? Het beroemde verhaal zegt dat burgemeester Pieter van der Werf zijn eigen arm aan de hongerende bevolking aanbood. Dat is een legende. Waarschijnlijk gebeurde het niet zo. De echte geschiedenis heeft dat offer niet nodig om verschrikkelijk genoeg te zijn.

Buiten de stad besluit Willem van Oranje tot een bijna onvoorstelbare strategie: zet het land onder water. Dijken worden doorgestoken. Boerenland, huizen en oogsten worden opgeofferd. Maar het water komt te langzaam. De stad wacht. En wacht.

Tot de wind draait. Het water stijgt. De vloot van admiraal Louis de Boisot kan dichterbij komen. In de nacht van 2 op 3 oktober verlaten de Spaanse troepen uiteindelijk hun laatste belangrijke positie bij de Lammenschans. En dan wordt ontdekt dat ze weg zijn.

Hier komt opnieuw een beroemde legende. In Leiden hoor je dat weesjongen Cornelis Joppenszoon in de verlaten schans een ketel hutspot vond. Museum De Lakenhal vertelt iets anders. De historische overlevering rond de bewaarde ketel noemt Gijsbert Cornelisz. Schaeck als de man die hem meenam.

Cornelis werd pas later de volksheld. En die hutspot? Geen aardappelen. Die waren hier nog niet onderdeel van het dagelijkse eten. Denk eerder aan een stoofpot met wortel, ui, pastinaak en mogelijk vlees. In de ochtend varen de Geuzen de uitgehongerde stad binnen.

Aan boord: haring en wittebrood. Leiden is ontzet. En meer dan 450 jaar later eet deze stad nog steeds hetzelfde verhaal. Hutspot. Haring. Wittebrood. Niet omdat Leiden 1574 vergeten is. Maar omdat Leiden ieder jaar opnieuw weigert het te vergeten.`,
    en: `Imagine waking up and thinking about food before anything else. Not what you are going to eat. Whether you will eat at all. The city gates are closed. Thousands of soldiers are positioned outside. Inside, supplies are disappearing. And this has not lasted for a day.

Or a week. It has lasted for months. This is Leiden in 1574. The city had joined the revolt against the authority of King Philip II in 1572. In late 1573, royal forces commanded by Francisco de Valdés surrounded Leiden. For a short period, the army withdrew.

Leiden had an opportunity to restock and destroy the enemy's abandoned defensive positions. The city failed to prepare adequately. On 26 May 1574, the troops returned. The second siege began. Now remove modern food distribution from your imagination.

No supermarket warehouses. No refrigerated trucks. No emergency deliveries arriving tomorrow. The countryside is beyond the siege lines. Food is rationed. The poor suffer first. Then disease spreads. The precise number of deaths remains debated. Historical estimates vary widely, but thousands of people died during the siege, from plague and other disease interacting with poor water, overcrowding and food shortages.

Inside Leiden, people argued. Should the city continue resisting? Or negotiate? One famous later story says Mayor Pieter van der Werf offered his own body to the starving population rather than surrender. It is powerful. It is also probably legend rather than documented fact.

Outside the city, William of Orange supported a desperate solution. Flood the land. Dikes were deliberately breached. Fields and farmland were sacrificed. Water was supposed to allow a rebel fleet to sail toward Leiden. But at first, the water barely moved.

The population waited. And waited. Then the wind changed. Water pushed across the low landscape. Flat-bottomed vessels commanded by Louis de Boisot moved closer to the city. During the night of 2 to 3 October, the royal troops abandoned the important Lammenschans position.

And Leiden discovered that the siege was ending. This is where another famous story needs correcting. Many Leiden children grow up hearing that an orphan named Cornelis Joppenszoon entered the abandoned Spanish camp and discovered a cooking pot.

Museum De Lakenhal's surviving historic pot preserves a different tradition. Gijsbert Cornelisz. Schaeck was originally credited with entering the abandoned position and carrying the pot away. Cornelis became the popular hero later. And the famous hutspot was not the potato-based dish eaten in the Netherlands today.

Potatoes were not yet part of Dutch everyday cuisine. Think instead of a stew containing ingredients such as carrots, onions and parsnips. Then, on the morning of 3 October, the rebel fleet entered Leiden. They brought food for the exhausted population.

Herring and white bread. More than four and a half centuries later, Leiden still eats those foods every October. That may be the most extraordinary part of the story. The siege ended in 1574. The memory never did.`,
    de: `Stellen Sie sich vor, Sie wachen morgens auf und Ihr erster Gedanke gilt dem Essen. Nicht der Frage, was Sie essen werden. Sondern ob Sie überhaupt etwas essen können. Die Stadttore sind geschlossen. Außerhalb liegen Tausende Soldaten. Innerhalb werden die Vorräte immer kleiner.

Und diese Situation dauert nicht einige Tage. Sondern Monate. Das ist Leiden im Jahr 1574. Die Stadt hatte sich 1572 dem Aufstand gegen die Herrschaft König Philipps II. angeschlossen. Ende 1573 schlossen königliche Truppen unter dem Kommando von Francisco de Valdés Leiden ein.

Für kurze Zeit zogen sie wieder ab. Die Stadt hätte Vorräte anlegen und die verlassenen feindlichen Stellungen zerstören können. Das geschah nur unzureichend. Am 26. Mai 1574 kehrten die Truppen zurück. Die zweite Belagerung begann. Vergessen Sie unsere moderne Lebensmittelversorgung.

Keine Supermärkte. Keine Lastwagen. Keine Lieferketten. Außerhalb der Mauern liegen Felder, die die Einwohner nicht erreichen können. Lebensmittel werden rationiert. Vor allem arme Menschen leiden. Dann breiten sich Krankheiten aus.

Die genaue Zahl der Toten ist bis heute umstritten. Schätzungen reichen weit auseinander, doch Tausende starben während der Belagerung an Pest und anderen Krankheiten, verstärkt durch schlechtes Wasser und Nahrungsmangel. In der Stadt entsteht Streit.

Weiterkämpfen? Oder verhandeln? Eine berühmte Geschichte erzählt, Bürgermeister Pieter van der Werf habe den hungernden Einwohnern seinen eigenen Körper als Nahrung angeboten. Wahrscheinlich handelt es sich um eine spätere Legende. Außerhalb der Stadt unterstützt Wilhelm von Oranien eine extreme Lösung.

Das Land soll geflutet werden. Deiche werden durchstochen. Landwirtschaftliche Flächen gehen verloren. Doch zunächst steigt das Wasser kaum. Leiden wartet. Dann dreht der Wind. Wasser strömt in die Polder. Die flachen Schiffe der Geusen unter Admiral Louis de Boisot können sich der Stadt nähern.

In der Nacht vom 2. auf den 3. Oktober räumen die königlichen Truppen schließlich die wichtige Lammenschans. Am Morgen erkennen die Leidener: Der Feind ist verschwunden. Auch jetzt beginnt eine Legende. Nach der bekannten Erzählung findet der Waisenjunge Cornelis Joppenszoon einen Topf mit Hutspot.

Museum De Lakenhal zeigt jedoch, dass die ältere Überlieferung Gijsbert Cornelisz. Schaeck als den Mann bezeichnet, der den Topf aus der verlassenen Stellung mitnahm. Cornelis wurde erst später zur populären Figur. Und die Mahlzeit enthielt keine Kartoffeln.

Diese gehörten 1574 noch nicht zur alltäglichen niederländischen Küche. Wahrscheinlicher war eine Art Eintopf mit Karotten, Zwiebeln und Pastinaken. Am Morgen des 3. Oktober erreicht schließlich die Geusenflotte die Stadt. An Bord befindet sich Nahrung: Hering und Weißbrot.

Die Belagerung ist beendet. Doch die Erinnerung daran nicht. Bis heute essen die Einwohner Leidens jeden Oktober Hutspot, Hering und Weißbrot. Sie feiern damit kein abstraktes Kapitel aus einem Geschichtsbuch. Sie essen die Erinnerung ihrer Stadt.`,
  }),
  L013: edition({
    nl: `Stap naar binnen en kijk eerst eens hoe klein alles is. Niet naar één bijzonder voorwerp. Naar de kamer zelf. Hier woonde niet een rijke lakenhandelaar die fortuin maakte met Leidse stoffen. Hier woonde iemand die het werk deed. De bewonersgeschiedenis van dit huis aan de Middelstegracht is terug te volgen tot 1560. In dat jaar woonde hier Cornelis Janszoon.

Zijn beroep? Linnenwever. Dat klinkt misschien als één ambacht tussen vele. Maar in Leiden was textiel geen bijzaak. Het was de motor van de stad.

In de zeventiende eeuw groeide Leiden uit tot een enorm Europees textielcentrum. Rond het midden van die eeuw werkte minstens de helft van de bevolking in de textielnijverheid. Tienduizenden mensen sponnen, weefden, verfden, vollen, schoren en keurden stoffen. Veel daarvan gebeurde niet in grote fabrieken.

Het gebeurde thuis. In huizen zoals dit. Kijk daarom naar de ruimte. Stel hier een groot weefgetouw neer. Luister naar het ritme. Klak. Klak. Klak. Uren achter elkaar. Het getouw dat tegenwoordig in het museum staat dateert uit ongeveer 1830 en wordt nog daadwerkelijk gebruikt voor demonstraties. Maar het principe van thuis weven is veel ouder.

En nu komt het contrast. Een paar minuten verderop zie je prachtige grachtenpanden. Het Rapenburg. Bestuurdershuizen. De monumentale Lakenhal. Die gebouwen vertellen over de rijkdom die textiel naar Leiden bracht. Dit huis vertelt wie daarvoor werkte.

Want die rijkdom was zeer ongelijk verdeeld. Drapeniers en handelaren konden veel geld verdienen. Voor grote groepen spinners en wevers betekende de textielindustrie vooral lange werkdagen, stukloon en voortdurende onzekerheid. Historisch onderzoek naar Leiden benadrukt dat een groot deel van de werkende bevolking ondanks de enorme textielproductie arm leefde.

En dit huis bleef verbazingwekkend lang gewoon een woonhuis. Tot 2001 woonden hier nog mensen. Daarna werd het museum. Het gebouw werd niet omgetoverd tot een zaal vol vitrines. Dat is bewust. De belangrijkste museumcollectie is eigenlijk het huis zelf.

Ga daarom niet alleen kijken. Probeer te luisteren. Naar een weefgetouw dat urenlang doorgaat. Naar mensen in een kleine woning. Naar een industrie die Leiden rijk maakte... terwijl veel van de mensen die haar draaiende hielden zelf nauwelijks rijkdom zagen.`,
    en: `Step inside and notice the size of the room. Do not begin with an object. Begin with the space itself. This was not the home of one of the wealthy merchants who made fortunes selling Leiden cloth. This was the kind of house where the work was actually done.

The documented history of the house at Middelstegracht 143 can be traced back to 1560, when a man named Cornelis Janszoon lived here. His profession was simple to describe: he was a linen weaver. But in Leiden, weaving was anything but a minor trade.

Textiles shaped the city. During the seventeenth century Leiden became one of Europe's major textile-producing centres. Around the middle of that century, at least half of the city's population worked in textile production in one form or another. Spinning, weaving, dyeing, finishing and inspecting cloth employed tens of thousands of people.

And much of that production did not happen in factories. It happened inside houses. Houses like this one. Now imagine a loom occupying a large part of the room. Listen to it. Clack. Clack. Clack. Again. And again. For hours.

The historic loom you see here today dates from around 1830 and is still regularly operated by museum volunteers. The machinery is later than Leiden's seventeenth-century textile boom, but it allows you to experience the physical process directly.

Then compare this room with the Leiden you have already seen. Only a short walk away stand elegant canal houses. The Rapenburg. The monumental Lakenhal. Buildings connected with merchants, civic institutions and wealth. This house presents the other side.

Leiden's textile economy created enormous prosperity, but that prosperity was not evenly distributed. Wealthy entrepreneurs and merchants could profit from the cloth trade, while large numbers of workers lived with long hours, piecework and economic insecurity.

There is another surprising detail. This remained a normal home for a very long time. People continued living here until 2001. When it became a museum, its organisers deliberately chose not to fill the rooms with a conventional collection of valuable objects.

The house itself is the main exhibit. That makes this one of the most intimate historical places in Leiden. You are not looking at the textile industry from the perspective of a merchant. You are standing almost at the scale of one working family.

So before you leave, look around once more. Imagine a loom filling the room. The repetitive sound. The thread. The dust. The hours. Then remember the grand buildings elsewhere in the city. They belong to the same story. The wealth and the poverty were not opposites. They were connected.`,
    de: `Treten Sie ein und achten Sie zuerst auf die Größe des Raumes. Nicht auf ein einzelnes Ausstellungsstück. Auf den Raum selbst. Hier wohnte kein reicher Tuchhändler, der mit Leidener Stoffen ein Vermögen verdiente. Hier lebten Menschen, die die Arbeit verrichteten.

Die Bewohnergeschichte des Hauses an der Middelstegracht 143 lässt sich bis 1560 zurückverfolgen. Damals wohnte hier Cornelis Janszoon. Er war Leinenweber. In Leiden war das Textilgewerbe kein kleiner Wirtschaftszweig. Es prägte die gesamte Stadt.

Im 17. Jahrhundert entwickelte sich Leiden zu einem der bedeutenden europäischen Zentren der Textilproduktion. Um die Mitte des Jahrhunderts arbeitete mindestens die Hälfte der Bevölkerung in irgendeiner Form mit Textilien. Menschen spannen.

Webten. Färbten. Walkten. Scherten. Kontrollierten Stoffe. Und ein großer Teil dieser Arbeit fand nicht in großen Fabriken statt. Sondern zu Hause. In Gebäuden wie diesem. Stellen Sie sich ein großes Webgestell in diesem kleinen Raum vor.

Hören Sie den Rhythmus. Klack. Klack. Klack. Stundenlang. Der historische Webstuhl, der heute im Museum steht, stammt ungefähr aus dem Jahr 1830 und wird noch regelmäßig vorgeführt. Er ist jünger als die große Leidener Textilblüte, doch er macht die körperliche Arbeit sichtbar.

Vergleichen Sie diesen Raum nun mit anderen Teilen Leidens. Dem Rapenburg. Den reichen Kaufmannshäusern. Der monumentalen Lakenhal. Diese Gebäude zeigen die Wohlstandsseite der Textilwirtschaft. Dieses Haus zeigt die andere. Denn der wirtschaftliche Erfolg war ungleich verteilt.

Unternehmer und Händler konnten viel verdienen. Für viele Weber, Spinner und andere Arbeiter bedeutete das Textilgewerbe dagegen lange Arbeitstage, geringe Einkommen und wirtschaftliche Unsicherheit. Bemerkenswert ist auch, wie lange dieses Gebäude bewohnt blieb.

Bis 2001 lebten hier Menschen. Danach wurde es Museum. Doch man entschied sich bewusst gegen ein klassisches Museum voller kostbarer Vitrinenobjekte. Das wichtigste historische Objekt ist das Haus selbst. Schauen Sie deshalb noch einmal in den Raum.

Stellen Sie sich den Webstuhl vor. Den Lärm. Die Arbeit. Dann denken Sie an die prachtvollen Häuser wenige Straßen weiter. Beides gehört zur gleichen Geschichte. Der Wohlstand Leidens entstand nicht ohne die Menschen, die in kleinen Häusern wie diesem arbeiteten.`,
  }),
  L014: edition({
    nl: `Kijk naar het Academiegebouw. Achter deze muren stond op de ochtend van 26 november 1940 een collegezaal vol studenten. Ze verwachtten professor Eduard Meijers. Hij kwam niet. Hij mocht niet meer komen. Niet omdat hij slecht lesgaf. Niet omdat hij een misdaad had gepleegd.

Niet omdat hij ongeschikt was. Maar omdat hij Joods was. De Duitse bezetter had Joodse medewerkers van Nederlandse universiteiten uit hun functie laten zetten. Meijers, hoogleraar burgerlijk recht, was een van hen. Ook de Joodse hoogleraar David werd getroffen.

In plaats van Meijers stond die ochtend rechtendecaan Rudolph Cleveringa voor de zaal. Hij wist dat spreken gevaarlijk was. De avond ervoor had hij thuis al een koffer laten klaarmaken voor het geval hij zou worden opgepakt. Cleveringa hield geen lange politieke tirade.

Hij deed iets anders. Hij beschreef zijn collega. Zijn geleerdheid. Zijn betekenis voor studenten. Zijn karakter. En daarmee legde hij de absurditeit bloot. Een man die hier jarenlang als gewaardeerde hoogleraar had gestaan, werd ineens ongeschikt verklaard vanwege zijn afkomst.

De volgende dag werd Cleveringa gearresteerd. Studenten gingen in staking. De bezetter sloot de Leidse universiteit. Het is een indrukwekkend verhaal van moed. Maar stop hier niet. Want als we alleen Cleveringa vertellen, maken we van 1940 een verhaal waarin Leiden vooral dapper was.

Dat is niet de hele geschiedenis. Terwijl in dit gebouw werd geprotesteerd, werd buiten de universiteit de uitsluiting van Joodse Leidenaren stap voor stap verder georganiseerd. Registreren. Ontslaan. Uit onderwijs verwijderen. Rechten afnemen.

Bezittingen roven. Oppakken. Deporteren. Vermoorden. Meer dan 250 Joodse inwoners van Leiden werden tijdens de oorlog weggevoerd en vermoord. Op 17 maart 1943 werd het Joodse Weeshuis aan de Roodenburgerstraat omsingeld. De kinderen en hun begeleiders werden gedeporteerd.

De Leidse politie werkte mee aan de ontruiming. Via Westerbork gingen velen naar Sobibor. De meesten kwamen niet terug. Dat hoort óók bij het verhaal van deze stad. Moed bestond. Verzet bestond. Maar uitsluiting, gehoorzaamheid en samenwerking bestonden ook.

Vandaag liggen verspreid door Leiden Stolpersteine voor voormalige Joodse inwoners. Kleine messing stenen bij de huizen waar zij ooit woonden. Niet alleen professoren. Kinderen. Winkeliers. Studenten. Gezinnen. Mensen met een adres. Een voordeur.

Een dagelijks leven. Dus wanneer je naar dit gebouw kijkt, onthoud Cleveringa. Hij verdient dat. Maar herinner hem niet als bewijs dat alles goed ging. Herinner hem juist omdat zoveel níét goed ging. Omdat één man op een ochtend besloot dat zwijgen geen neutrale keuze meer was.`,
    en: `Look at the Academy Building. Behind these walls, on the morning of 26 November 1940, students filled a lecture hall expecting their professor. His name was Eduard Meijers. He never arrived. He had been forbidden to teach. Not because he was incompetent.

Not because he had broken the law. Not because his scholarship had failed. He had been removed because he was Jewish. Under the German occupation, Jewish employees were being expelled from Dutch public institutions, including universities. Meijers, professor of civil law, was one of those targeted. Jewish professor David was also removed.

Instead of Meijers, the dean of the Law Faculty walked to the lectern. Rudolph Cleveringa. He understood the danger. The previous evening, he had arranged for a suitcase to be prepared at home in case he was arrested. Cleveringa did not deliver a theatrical political speech.

He did something more controlled. He spoke about Meijers. His scholarship. His character. His contribution to the university. By describing the man who had been removed, Cleveringa exposed the nature of the injustice. An academic who had been respected one day had suddenly become unacceptable for one reason: his ancestry.

The students responded. A strike followed. The occupying authorities closed Leiden University. Cleveringa was arrested the next day and imprisoned in Scheveningen until the summer of 1941. It is an extraordinary story of moral courage. But it is not enough.

If we end here, the history of Leiden during the Holocaust becomes a comforting story in which courageous professors stood up against evil. That is only one part. Outside the university, Jewish people in Leiden were progressively isolated from ordinary life.

Registered. Dismissed. Excluded. Deprived of rights. Robbed. Arrested. Deported. Murdered. More than 250 Jewish residents of Leiden were taken away and killed during the Nazi persecution. One event makes those words painfully concrete. On 17 March 1943, the Jewish orphanage on Roodenburgerstraat was surrounded.

The children and their carers were deported. Leiden police participated in the operation. They were transported to Westerbork. Many were sent onward to Sobibor and murdered. Children. Not symbols. Children. That is why Cleveringa's story should never become self-congratulation.

His courage matters precisely because institutional obedience and persecution were happening around him. Today, small brass Stolpersteine, or “stumbling stones”, are being placed throughout Leiden outside the former homes of Jewish residents who were murdered.

Each gives a name back to an address. So remember Cleveringa. But remember why his decision mattered. He spoke at a moment when silence was easy to disguise as normality. And when exclusion was already becoming administration.`,
    de: `Schauen Sie auf das Akademiegebäude. Hinter diesen Mauern warteten am Morgen des 26. November 1940 Studenten auf ihren Professor. Er hieß Eduard Meijers. Er erschien nicht. Er durfte nicht mehr unterrichten. Nicht weil er ein schlechter Professor war.

Nicht weil er ein Gesetz gebrochen hatte. Nicht weil seine wissenschaftliche Arbeit kritisiert worden war. Er wurde entfernt, weil er Jude war. Unter der deutschen Besatzung wurden jüdische Mitarbeiter aus staatlichen Einrichtungen und Universitäten verdrängt. Neben Meijers war auch der jüdische Professor David betroffen.

An Meijers' Stelle trat der Dekan der juristischen Fakultät vor die Studenten. Rudolph Cleveringa. Er wusste, dass sein Protest Folgen haben konnte. Am Vorabend ließ er zu Hause bereits einen Koffer vorbereiten, falls er verhaftet werden sollte.

Cleveringa hielt keine laute politische Kampfrede. Er sprach über Meijers. Über dessen wissenschaftliche Bedeutung. Seinen Charakter. Seine Rolle als Lehrer. Damit machte er das Unrecht sichtbar. Ein anerkannter Professor wurde allein aufgrund seiner Herkunft aus dem akademischen Leben entfernt.

Am folgenden Tag wurde Cleveringa verhaftet. Studenten traten in den Streik. Die Besatzungsbehörden schlossen die Universität Leiden. Das ist eine Geschichte von Mut. Doch sie darf nicht an dieser Stelle enden. Denn sonst entsteht der Eindruck, Leiden sei während der Besatzung vor allem ein Ort des Widerstands gewesen.

Das wäre unvollständig. Außerhalb der Universität wurde die jüdische Bevölkerung Schritt für Schritt aus der Gesellschaft ausgeschlossen. Registriert. Entlassen. Aus Schulen und Berufen gedrängt. Enteignet. Verhaftet. Deportiert. Ermordet.

Mehr als 250 jüdische Leidener Bürger wurden während der nationalsozialistischen Verfolgung verschleppt und ermordet. Besonders erschütternd ist das Jüdische Waisenhaus. Am 17. März 1943 wurde es umstellt. Die Kinder und ihre Betreuungspersonen wurden deportiert.

Auch Leidener Polizisten wirkten an der Aktion mit. Über Westerbork wurden viele von ihnen nach Sobibor deportiert und dort ermordet. Diese Geschichte gehört ebenso zu Leiden wie die Rede Cleveringas. Es gab Mut. Es gab Widerstand. Aber es gab auch Gehorsam, Verwaltung und Mitwirkung.

Heute liegen in vielen Leidener Straßen Stolpersteine vor den früheren Wohnhäusern jüdischer Einwohner. Auf jeder Messingplatte steht ein Name. Ein Geburtsjahr. Ein Schicksal. Erinnern Sie sich deshalb an Cleveringa. Aber nicht, um sich mit der Vergangenheit zu beruhigen.

Sondern weil sein Verhalten zeigt, dass ein Mensch auch dann eine Entscheidung treffen kann, wenn die Institutionen um ihn herum beginnen, Unrecht als Verwaltungsvorgang zu behandeln.`,
  }),
  L015: edition({
    nl: `Kijk omhoog naar de wieken. En bedenk dan iets wat makkelijk te vergeten is: deze molen stond hier niet om mooi te zijn. Hij stond hier om te werken. Graan moest meel worden. Iedere dag. Voor bakkers. Voor huishoudens. Voor een stad die brood nodig had.

Ooit zag de Leidse stadsrand er totaal anders uit. Op de stadswallen stonden maar liefst negentien windmolens. De Valk is de enige die daarvan op haar oorspronkelijke plek is overgebleven. Maar zelfs De Valk die je nu ziet was niet de eerste molen hier.

In 1611 werd op het Valkenburger bolwerk een houten standerdmolen gebouwd. Die maakte in 1667 plaats voor een grotere houten stellingmolen. En in 1743 kwam de huidige stenen molen. Waarom zo hoog? Kijk naar de stad om je heen. Huizen blokkeren wind.

Een molen midden in een groeiende stad moet boven de daken uitkomen. De huidige De Valk is ongeveer 29 meter hoog. De eigenlijke maalvloer begint pas rond veertien meter boven de grond. Daarboven wordt wind kracht. De wieken draaien een as.

Tandwielen brengen de beweging naar beneden. Maalstenen draaien. Graankorrels verdwijnen ertussen. En beneden komt meel. Geen elektriciteitsrekening. Geen motor. Wind. Maar vergeet niet dat hier ook mensen woonden. Op de lagere verdiepingen zaten woningen.

In 1869 kocht molenaar Pieter van Rhijn De Valk. Zijn familie woonde en werkte hier. Na zijn dood zette zijn weduwe Jacobina het bedrijf voort. Later nam zoon Willem de leiding over. De molen was huis én fabriek tegelijk. En hij bleef verrassend lang werken.

Zelfs tijdens de Tweede Wereldoorlog werd hier gemalen. In de Hongerwinter brachten mensen illegaal eigen graan naar De Valk. Ook werd er voor het verzet gemalen en werden er levensmiddelen verborgen. Na de oorlog was de molen zwaar versleten.

Hij werd gerestaureerd. De laatste molenaar, Willem van Rhijn, stierf in 1964. Twee jaar later werd De Valk museum. Loop straks naar boven. De trappen worden steiler. De plafonds lager. Je voelt dat dit gebouw nooit voor toeristen is ontworpen.

En wanneer je op de stelling staat en over Leiden uitkijkt, probeer dan negentien molens langs de wallen voor je te zien. Niet als romantisch Hollands plaatje. Als machines. Een complete industriële skyline... aangedreven door wind.`,
    en: `Look up at the sails. Then remember something that is easy to forget. This windmill was not built to be picturesque. It was built to work. Grain had to become flour. Every day. For bakers. For households. For a city that needed bread. Leiden's skyline once looked very different.

As many as nineteen windmills stood on the city fortifications. De Valk is the only one of those original city-wall mills still standing in its historic position. And even this is not the first mill that stood here. A wooden post mill called De Valck was built on the Valkenburger bastion in 1611.

It was replaced by a larger wooden tower mill in 1667. Then, in 1743, the present stone windmill was constructed. Why is it so tall? Look at the city around it. Buildings block wind. An urban windmill has to rise above roofs if its sails are going to work efficiently.

De Valk reaches about 29 metres. The actual milling machinery begins around fourteen metres above ground level. Above you, wind becomes mechanical power. The sails turn. An axle rotates. Wooden gears transfer that movement. Millstones grind.

Grain enters. Flour comes out. It is beautiful engineering. But this was not only a machine. It was a home. The lower floors contained living spaces for miller families. In 1869, miller Pieter van Rhijn bought De Valk. After his death, his widow Jacobina continued the business. Their son Willem later became the final working miller of the family.

Work and family life existed inside the same tower. And De Valk continued operating far into the twentieth century. During the German occupation, the mill even played a role in food supply. During the Hunger Winter, people brought small quantities of grain here to be milled illegally. Grain was also milled for the resistance and food was concealed in the building.

After the war the mill was in poor condition. It was restored. Willem van Rhijn died in 1964 at the age of 87. On 2 June 1966, De Valk became a municipal museum. When you climb through the building, pay attention to the stairs. They become steeper.

The spaces tighter. This structure was never designed for museum crowds. It was designed around machinery, grain and working people. Then step outside onto the gallery and look across modern Leiden. Now imagine nineteen windmills along the city's walls. Not decorative landmarks. Machines. A skyline powered by wind.`,
    de: `Schauen Sie zu den Flügeln hinauf. Und erinnern Sie sich an etwas, das bei einer niederländischen Windmühle leicht vergessen wird: Diese Mühle wurde nicht gebaut, damit sie schön aussieht. Sie sollte arbeiten. Getreide musste zu Mehl werden.

Für Bäcker. Für Haushalte. Für eine Stadt, die täglich Brot brauchte. Die Silhouette Leidens sah früher völlig anders aus. Auf den Stadtwällen standen einst neunzehn Windmühlen. De Valk ist die einzige dieser ursprünglichen Wallmühlen, die dort erhalten geblieben ist.

Doch selbst die heutige Mühle hatte Vorgänger. 1611 entstand auf dem Valkenburger Bollwerk eine hölzerne Bockwindmühle. 1667 wurde sie durch eine größere hölzerne Mühle ersetzt. 1743 entstand schließlich die heutige steinerne De Valk. Warum ist sie so hoch?

Schauen Sie auf die Häuser. Gebäude nehmen einer Windmühle den Wind. Eine städtische Mühle musste deshalb hoch über die Dächer ragen. De Valk erreicht etwa 29 Meter. Der eigentliche Mühlenbetrieb beginnt erst ungefähr vierzehn Meter über dem Boden.

Dort wird Wind zu Kraft. Die Flügel drehen sich. Eine Welle bewegt Zahnräder. Die Bewegung wird auf Mahlsteine übertragen. Getreide wird zermahlen. Mehl entsteht. Doch De Valk war nicht nur Maschine. Sie war auch Wohnhaus. In den unteren Etagen lebten Müllerfamilien.

1869 kaufte Pieter van Rhijn die Mühle. Nach seinem Tod führte seine Witwe Jacobina den Betrieb weiter. Später übernahm ihr Sohn Willem. Arbeit und Privatleben fanden im selben Gebäude statt. Selbst während des Zweiten Weltkriegs wurde hier gemahlen.

Im Hungerwinter brachten Menschen illegal kleine Mengen eigenen Getreides zur Mühle. Auch für den Widerstand wurde gemahlen und Lebensmittel wurden im Gebäude versteckt. Nach dem Krieg war De Valk stark beschädigt und wurde restauriert.

Der letzte Müller, Willem van Rhijn, starb 1964. Zwei Jahre später wurde die Mühle Museum. Steigen Sie nach oben. Die Treppen werden steil. Die Räume eng. Man merkt sofort: Dieses Gebäude wurde nicht für Touristen entworfen. Oben auf der Galerie sehen Sie über Leiden.

Stellen Sie sich dort nicht nur diese eine Mühle vor. Stellen Sie sich neunzehn vor. Eine industrielle Stadtsilhouette... angetrieben vom Wind.`,
  }),
  L016: edition({
    nl: `Kijk eerst goed naar de molen. En onthoud daarna iets verrassends: bijna niets wat je hier boven de grond ziet stond hier toen Rembrandt door Leiden liep. Deze molen ziet eruit alsof hij rechtstreeks uit de zeventiende eeuw komt. Dat is bewust.

Maar hij werd gebouwd in 1987. Dat maakt hem niet minder interessant. Eigenlijk juist meer. Want de molen staat op een plek waar de geschiedenis letterlijk onder de grond werd teruggevonden. In 1619 liet molenaar Jan Jansz. Put hier, op het bolwerk aan het Galgewater, een houten standerdmolen bouwen. Naar hem draagt de huidige molen nog altijd zijn naam.

Stel je deze plek toen voor. De stad ligt achter je. Voor je ligt water. Wind komt vrij over het landschap. En boven op de stadswal staat een houten machine die graan maalt voor een snelgroeiende stad. De molen van Jan Put bleef niet bestaan.

In 1640 brandde hij af. Hij werd opnieuw opgebouwd. In 1729 verdween de oude standerdmolen en kwam hier een veel grotere stellingmolen, vergelijkbaar met Molen De Valk. Ook die verdween. In 1817 werd hij gesloopt. Daarna was de plek meer dan anderhalve eeuw zonder molen.

Tot archeologen in 1982 fundamenten ontdekten. Opeens zat het bewijs van het oude molenbolwerk weer letterlijk in de aarde. Er ontstond een idee: wat als we hem terugbrengen? Niet door te doen alsof een zeventiende-eeuwse molen wonderbaarlijk bewaard is gebleven.

Maar door hem opnieuw te bouwen naar historisch voorbeeld. Vijf jaar later stond hier de huidige De Put. Een gesloten standerdmolen, gebouwd in 1987, ontworpen als reconstructie van de molen van 1619. En hij is niet alleen decor. De molen is maalvaardig.

Wanneer de omstandigheden goed zijn, draaien de wieken en kan er daadwerkelijk graan worden gemalen. Kijk nu naar de brug naast je. Die draagt de naam Rembrandtbrug. Dat maakt de plek bijna te perfect voor een foto: molen. houten brug. water.

Rembrandts geboorteplaats vlakbij. Maar maak één fout niet. Rembrandt heeft deze huidige molen nooit gezien. En ook de huidige brug is geen bewaard gebleven zeventiende-eeuws object. Wat wél echt is... is de locatie. Het Galgewater. De molengeschiedenis.

Het beroep dat ook Rembrandts vader uitoefende. En het landschap waarin de jonge Rembrandt opgroeide. Soms bestaat geschiedenis dus niet uit één oud gebouw dat alles heeft overleefd. Soms verdwijnt het gebouw... vinden mensen eeuwen later de sporen terug... en besluiten ze het verhaal opnieuw zichtbaar te maken.`,
    en: `Take a close look at the windmill. Then remember something surprising: almost everything you see above ground here is much younger than Rembrandt. The mill looks seventeenth-century. That is intentional. But the structure standing in front of you was actually built in 1987.

That does not make the site less historical. In some ways, it makes the story more interesting. Because the reconstruction stands exactly where a working windmill existed centuries ago. In 1619, a miller named Jan Jansz. Put built a wooden post mill on this bastion beside the Galgewater.

The modern mill still carries his name. Imagine the landscape. Leiden is expanding behind you. Water surrounds the edge of the city. There are fewer buildings to block the wind. On the fortification stands a wooden machine turning grain into flour for a rapidly growing population.

Jan Put's mill did not survive. It burned down in 1640 and was rebuilt. Then, in 1729, the old post mill was replaced by a much larger tower-style mill, comparable in form to Leiden's surviving Molen De Valk. That mill disappeared too. It was demolished in 1817.

For more than a century and a half, the site no longer had a windmill. Then archaeology changed the story. In 1982, remains of the former mill bastion were discovered. The physical footprint of the lost landscape was still there, beneath the city.

A local initiative developed to rebuild the mill. And in 1987, the present De Put was completed as a historically inspired reconstruction of the 1619 post mill. It is not merely decorative. De Put is operational. Volunteers can still use it to grind grain.

So although the timber itself is modern, the function is real. Now look toward the wooden bridge beside the mill. It is called the Rembrandtbrug — the Rembrandt Bridge. Rembrandt's birthplace is only a short distance away, and his father was himself a miller.

That creates an appealing visual connection. But be careful with the story. Rembrandt never saw this particular mill. The present windmill did not exist until 1987. What is authentic is the location, the historical milling tradition and the landscape in which his family lived and worked.

History does not always survive intact. Sometimes the building disappears. Archaeologists rediscover its traces. A city chooses to reconstruct it. And a lost piece of the skyline becomes visible again.`,
    de: `Sehen Sie sich die Mühle genau an. Und merken Sie sich dann etwas Überraschendes: Fast alles, was Sie hier über der Erde sehen, ist viel jünger als Rembrandt. Die Mühle wirkt wie ein Gebäude aus dem 17. Jahrhundert. Das ist Absicht. Doch die heutige De Put wurde erst 1987 errichtet.

Das macht den Ort nicht weniger historisch. Im Gegenteil. Denn die Rekonstruktion steht an einer Stelle, an der bereits vor Jahrhunderten tatsächlich eine Mühle arbeitete. 1619 ließ der Müller Jan Jansz. Put auf diesem Bollwerk am Galgewater eine hölzerne Bockwindmühle errichten.

Nach ihm ist die heutige Mühle benannt. Stellen Sie sich die Umgebung damals vor. Hinter Ihnen wächst Leiden. Vor Ihnen liegt Wasser. Der Wind kann noch relativ frei über die Stadtbefestigung ziehen. Auf dem Wall steht eine hölzerne Maschine und mahlt Getreide für eine schnell wachsende Bevölkerung.

Die Mühle von Jan Put überlebte nicht. 1640 brannte sie ab. Sie wurde wieder aufgebaut. 1729 wich die alte Bockwindmühle einer größeren Galerie- beziehungsweise Stellingmühle, ähnlich der heutigen Molen De Valk. Auch dieses Bauwerk verschwand.

1817 wurde es abgerissen. Danach gab es hier mehr als anderthalb Jahrhunderte lang keine Mühle. Bis Archäologen 1982 Fundamente des früheren Mühlenbollwerks entdeckten. Plötzlich war die verlorene Vergangenheit wieder physisch nachweisbar.

Es entstand die Idee, die Mühle zurückzubringen. 1987 wurde die heutige De Put fertiggestellt — als Rekonstruktion der historischen Bockwindmühle von 1619. Und sie ist nicht nur Kulisse. Die Mühle ist mahlfähig. Bei geeigneten Bedingungen drehen sich die Flügel und es kann tatsächlich Getreide gemahlen werden.

Neben Ihnen liegt die Rembrandtbrug. Rembrandts Geburtsort befindet sich nur wenige Minuten entfernt, und sein Vater war ebenfalls Müller. Das ergibt eine schöne Verbindung. Aber eine wichtige Grenze muss bleiben: Rembrandt hat diese heutige Mühle niemals gesehen.

Authentisch sind nicht die Balken von 1987. Authentisch sind der Ort... die Mühlentradition... das Galgewater... und die Verbindung zu einer Stadt, in der Mühlen zum Alltag gehörten. Geschichte kann manchmal verschwinden. Und Jahrhunderte später bewusst wieder sichtbar gemacht werden.`,
  }),
  L017: edition({
    nl: `Loop eens langzaam onder de poort door. Ga buiten de doorgang staan. Voor jou ligt de binnenstad. Achter je ligt wat vroeger buiten Leiden was. Vier eeuwen geleden was dat verschil enorm. Een stadspoort was niet zomaar een mooie doorgang.

Dit was de grens. Wie naar binnen wilde, moest hierlangs. Goederen kwamen hier binnen. Reizigers. Vreemdelingen. Soldaten. En 's nachts kon de doorgang worden afgesloten. De naam Morspoort komt van De Morsch: het natte, drassige weideland buiten deze kant van Leiden.

Maar kijk goed naar de poort zelf. Rond 1611 stond hier wel een eerdere, houten toegangspoort. De stenen poort die je nu ziet werd pas in 1668–1669 gebouwd, naar ontwerp van stadsarchitect Willem van der Helm. Op de buitenzijde staat zelfs het jaartal 1669.

Van der Helm kreeg een interessante opdracht. Hij moest een moderne stadspoort ontwerpen... maar liet haar ouder lijken. De Morspoort gebruikt namelijk bewust elementen van de Hollandse renaissance: rode baksteen, lichte zandstenen banden, decoratieve vormen.

Dat paste bij oudere gebouwen in deze buurt. Boven de doorgang zie je de achtkantige koepel. Aan weerszijden liggen voormalige wachtlokalen. Want een poort was ook een controlepost. Je kon hier letterlijk bepalen wie de stad binnenkwam.

Later kreeg het gebouw nog een andere functie. De Morspoort werd lange tijd als gevangenis gebruikt. Dat geeft die kleine kamers ineens een andere betekenis. Mensen die ooit door de poort de stad binnenkwamen... konden later achter dezelfde muren worden opgesloten.

Vandaag loop je er zonder toestemming onderdoor. Geen poortwachter. Geen belasting op goederen. Geen stadsmuur die je tegenhoudt. En dat maakt het moeilijk voor te stellen hoeveel gewicht deze doorgang ooit had. Kijk daarom wanneer je naar buiten loopt even terug.

Voor ons is dit een monument. Voor een zeventiende-eeuwse reiziger was dit het moment waarop Leiden begon.`,
    en: `Walk slowly beneath the gate. Stand clear of the passage. In front of you is Leiden's historic centre. Behind you lies the area that once stood outside the city. Four centuries ago, that distinction mattered enormously. A city gate was not decoration.

It was a controlled boundary. Travellers entered here. Goods entered here. Strangers. Soldiers. Carts. At night, access could be closed. The name Morspoort comes from De Morsch, the marshy meadowland that once lay outside this western side of Leiden.

Now look carefully at the architecture. An earlier wooden gate existed here around 1611. But the stone Morspoort you see today is later. It was constructed in 1668–1669 to a design by Leiden's city architect Willem van der Helm. The year 1669 is displayed on the exterior.

Van der Helm made an interesting stylistic choice. Although he was designing a new gate, he used a form of architecture that already looked somewhat old-fashioned. The red brick, pale stone bands and decorative details refer back to the Dutch Renaissance style of the early seventeenth century.

That may have been deliberate, allowing the new gate to fit the older architecture surrounding it. Above you rises an octagonal dome. On either side of the passage were guard rooms. That tells you what this building actually was. A checkpoint.

A place where the city could inspect and control movement. Who are you? What are you carrying? Why are you entering Leiden? Later, the building gained another function. For a long period, the Morspoort was also used as a prison. Think about that transformation.

A building designed to decide who could come into the city became a building that could prevent people from leaving. Today, of course, you simply walk through. No guard asks your name. No gate closes behind you. The old walls that once defined the city have largely vanished.

That makes this surviving gateway especially important. When you walk through it, turn around. For you, it is a historic monument. For someone arriving here in the seventeenth century... this arch was the exact moment at which Leiden began.`,
    de: `Gehen Sie langsam durch die Morspoort. Stellen Sie sich neben den Durchgang. Vor Ihnen liegt die historische Innenstadt. Hinter Ihnen befand sich früher das Gebiet außerhalb der Stadt. Vor vier Jahrhunderten war diese Grenze von großer Bedeutung.

Ein Stadttor war kein dekorativer Eingang. Es war ein kontrollierter Übergang. Menschen kamen hier hinein. Waren. Wagen. Soldaten. Fremde. Nachts konnte die Passage geschlossen werden. Der Name Morspoort geht auf De Morsch zurück, ein sumpfiges Weidegebiet außerhalb des westlichen Leiden.

Nun betrachten Sie das Gebäude selbst. Um 1611 existierte an dieser Stelle bereits ein hölzernes Tor. Die heutige steinerne Morspoort entstand jedoch erst 1668–1669 nach einem Entwurf des Leidener Stadtarchitekten Willem van der Helm. Van der Helm traf eine interessante stilistische Entscheidung.

Das neue Tor wurde in einer Architektur errichtet, die für die späten 1660er Jahre bereits etwas altmodisch wirkte. Roter Backstein. Helle Sandsteinbänder. Formen der holländischen Renaissance. Möglicherweise sollte sich das Tor bewusst an ältere Gebäude der Umgebung anpassen.

Über dem Durchgang erhebt sich eine achteckige Kuppel. Seitlich lagen Wachräume. Denn ein Stadttor war zugleich Kontrollstelle. Wer kommt hinein? Welche Waren werden transportiert? Darf die Person passieren? Später erhielt die Morspoort noch eine andere Aufgabe.

Das Gebäude wurde über längere Zeit als Gefängnis genutzt. Damit änderte sich seine Funktion auf fast ironische Weise. Ursprünglich kontrollierte die Poort, wer hinein durfte. Später hielten dieselben Mauern Menschen davon ab, hinauszugehen.

Heute gehen Sie einfach hindurch. Kein Wächter. Keine geschlossene Stadtmauer. Keine Kontrolle. Wenn Sie die Passage verlassen, drehen Sie sich deshalb noch einmal um. Für uns ist die Morspoort ein Denkmal. Für einen Reisenden des 17. Jahrhunderts war sie die Grenze zwischen draußen... und Leiden.`,
  }),
  L018: edition({
    nl: `Ga voor de Zijlpoort staan en vergelijk hem in gedachten met de Morspoort. Zelfde stad. Bijna dezelfde periode. Zelfde architect. En toch lijkt het een totaal ander gebouw. Dat is geen toeval. Deze poort werd gebouwd in 1667 naar ontwerp van Willem van der Helm.

Kijk eerst naar de vorm. Van voren lijkt alles netjes symmetrisch. Maar van bovenaf is het gebouw eigenlijk scheef. De plattegrond is een parallellogram. Waarom? Omdat de poort tegelijk moest aansluiten op de richting van de stadswal én op de brug.

Die liepen niet netjes haaks op elkaar. Van der Helm loste het probleem niet op door de omgeving recht te dwingen. Hij maakte het gebouw scheef. En hij deed dat extreem zorgvuldig. Zelfs onderdelen van de toren zijn aangepast aan die afwijkende geometrie.

Kijk nu naar het witte natuurstenen gedeelte rond de doorgang. Het beeldhouwwerk werd gemaakt door Rombout Verhulst, een van de belangrijke beeldhouwers van de Nederlandse zeventiende eeuw. Je ziet symbolen van macht, oorlog en stedelijk bestuur.

Een stadspoort moest namelijk twee dingen tegelijk doen. Hij moest je binnenlaten... en indruk op je maken. Aan de buitenkant presenteerde Leiden zich als sterke, georganiseerde stad. Aan de stadskant zat volgens architectuuronderzoek zelfs een dreigend Medusahoofd in de beeldtaal verwerkt: slangen, gevaar, een waarschuwing.

Alsof de stad tegen iedereen die vertrok zei: vergeet niet wat achter je ligt. De poort kreeg later allerlei functies die niets meer met verdediging te maken hadden. Hier vergaderden rederijkers — literaire toneelgezelschappen. Vanaf 1736 zat er enige tijd een armenschool.

Ook werden ruimten gebruikt voor opslag van stedelijke voorraden. Dat is wat er met goede gebouwen gebeurt. De militaire noodzaak verdwijnt. Maar het gebouw krijgt nieuwe levens. Kijk nu door de poort. Waar vroeger de grens van Leiden lag, loopt vandaag gewoon de stad door.

Fietsers. Wandelaars. Boten in de haven. De muur is verdwenen. De poort bleef. En juist daardoor kun je hier nog één handeling uitvoeren die Leidenaren al sinds 1667 kennen: onder de stenen boog doorlopen... van buiten naar binnen.`,
    en: `Stand in front of the Zijlpoort and compare it with the Morspoort. Same city. Almost the same period. Same architect. Yet the buildings look remarkably different. That was intentional. The Zijlpoort was built in 1667 to a design by Leiden city architect Willem van der Helm.

Now look at the building's shape. From the front, it appears orderly and symmetrical. From above, however, it is actually skewed. Its ground plan forms a parallelogram. Why? Because the gateway had to connect two things that were not aligned at right angles: the city wall... and the bridge.

Van der Helm solved the problem by adapting the building itself. The irregular geometry was handled with extraordinary care. Even details of the tower respond to the skewed plan. Now look at the pale stone decoration around the entrance.

The sculpture was produced by Rombout Verhulst, an important seventeenth-century sculptor. The decorative programme contains references to warfare, authority and civic power. That tells you what a city gate had to achieve. It was infrastructure.

But it was also theatre. Every visitor approaching Leiden passed through architecture designed to communicate strength. Research into the gates even identifies a threatening Medusa head on the city side of the Zijlpoort's sculptural programme.

A face associated with snakes and danger. A warning embedded in architecture. Then, as the military importance of the walls declined, the gate acquired entirely new uses. Literary and theatrical societies known as rederijkers met here. From 1736, part of the building served for a time as a school for poor children.

Rooms were also used to store municipal supplies. That is the strange afterlife of defensive architecture. The enemy disappears. The walls lose their purpose. But useful rooms remain. Today the area outside is no longer countryside. There is a harbour.

Homes. Traffic. Boats. The original defensive line is difficult to see. But the gateway survived. So walk beneath it. For a few seconds, you can still perform exactly the same physical action as someone arriving here in 1667: crossing the threshold into Leiden.`,
    de: `Stellen Sie sich vor die Zijlpoort und vergleichen Sie sie mit der Morspoort. Gleiche Stadt. Fast dieselbe Bauzeit. Derselbe Architekt. Und trotzdem wirken beide Tore völlig unterschiedlich. Das war beabsichtigt. Die Zijlpoort wurde 1667 nach Plänen des Leidener Stadtarchitekten Willem van der Helm erbaut.

Betrachten Sie zunächst die Form. Von vorne wirkt das Bauwerk geordnet und symmetrisch. Im Grundriss ist es jedoch tatsächlich schief. Es bildet ein Parallelogramm. Der Grund war praktisch. Das Tor musste gleichzeitig an die Richtung des Stadtwalls und an die Brücke anschließen.

Beide Achsen standen nicht sauber rechtwinklig zueinander. Van der Helm passte deshalb das Gebäude an die schwierige Geometrie an. Sogar Details des Turmes folgen dieser Schrägstellung. Nun sehen Sie auf die helle Natursteindekoration rund um die Durchfahrt.

Die Bildhauerarbeiten stammen von Rombout Verhulst. Zu sehen sind Symbole militärischer Macht und städtischer Autorität. Denn ein Stadttor musste nicht nur funktionieren. Es sollte beeindrucken. Jeder Besucher betrat Leiden durch ein Gebäude, das eine Botschaft vermittelte.

Die Stadt ist stark. Die Stadt ist organisiert. Die Stadt kann sich verteidigen. Architekturhistorische Forschung weist auf der Stadtseite sogar auf ein Medusenhaupt hin — ein bedrohliches Motiv mit Schlangen. Später verlor die Zijlpoort ihre militärische Bedeutung.

Doch die Räume blieben nützlich. Hier trafen sich Rederijkers, literarische und theatralische Gesellschaften. Ab 1736 befand sich zeitweise eine Armenschule im Gebäude. Außerdem wurden städtische Vorräte gelagert. Das ist ein typisches Schicksal historischer Gebäude.

Die ursprüngliche Aufgabe verschwindet. Die Architektur bleibt. Heute liegt vor der Poort keine offene Landschaft mehr. Dort befindet sich Stadt. Hafen. Boote. Verkehr. Die Befestigung ist verschwunden. Doch gehen Sie durch das Tor. Für einen kurzen Moment tun Sie noch immer genau das, was Reisende seit 1667 tun: Sie überschreiten die alte Grenze Leidens.`,
  }),
  L019: edition({
    nl: `Ga een paar stappen achteruit. Kijk omhoog. En probeer niet alleen te zien wat er staat... maar ook wat er niet staat. Want de Hooglandse Kerk is in zekere zin een gebouw dat halverwege een veel groter plan is blijven steken.

De geschiedenis begon bescheiden. Op 20 december 1314 werd opdracht gegeven voor een kapel op het hoger gelegen deel van Leiden dat het Hooge Land werd genoemd. Op 13 september 1315 werd die kapel ingewijd en toegewijd aan Sint Pancratius. De eerste kapel was van hout en werd al snel vervangen door een stenen kerk.

Maar Leiden groeide. De handel groeide. De bevolking groeide. En met de stad groeide ook de ambitie. In 1366 werd de Sint-Pancraskerk een kapittelkerk. In 1377 begon de bouw van een veel grotere gotische kruisbasiliek. De eigen kerkgeschiedenis zegt het opvallend duidelijk: het nieuwe gebouw moest de nabijgelegen Pieterskerk in grandeur overtreffen.

Kijk naar het enorme dwarsschip. De hoge ramen. De verhouding tussen de verschillende delen. Rond 1480 werden de plannen nog groter. Een hoog middenschip, stenen gewelven, luchtbogen en balustrades stonden op het programma. En rond 1525 werd het zelfs denkbaar dat Leiden een bisschopsstad zou worden.

Als dat was gebeurd, had deze kerk zich kunnen ontwikkelen tot kathedraal. Maar het liep anders. De bisschopszetel kwam uiteindelijk niet hier. En in 1535 stopte de grote middeleeuwse bouwcampagne. Het hoge schip kwam niet zoals gepland.

De stenen gewelven niet. De luchtbogen niet. Het grote ideaal bleef onaf. En toen veranderde niet alleen de architectuur. Ook de religieuze wereld waarin dit gebouw was gemaakt begon uit elkaar te vallen. Voor de Reformatie stonden hier volgens de kerkgeschiedenis 24 altaren.

Beelden. Schilderingen. Kapellen. Kaarsen. Misvieringen. Een katholiek interieur dat veel voller en rijker moet hebben aangevoeld dan wat je nu ziet. In augustus 1566 bereikte de Beeldenstorm Leiden. Een menigte drong de kerk binnen en vernielde kunstwerken en archiefstukken.

De toenmalige burgemeester Van Dusseldorp probeerde volgens de overlevering bij de ingang de menigte tegen te houden met een getrokken pistool. Zonder succes. In 1572 ging de kerk definitief over in protestantse handen. Twee jaar later kreeg ze tijdens het beleg nóg een andere functie: graanopslag.

Een gebouw dat eeuwenlang voor liturgie was ingericht... werd ineens onderdeel van de voedselvoorziening van een belegerde stad. En daar zit misschien de kern van deze plek. De Hooglandse Kerk is nooit één ding geweest. Kapel. Kapittelkerk.

Bijna-kathedraal. Protestantse kerk. Opslagplaats in oorlogstijd. Begraafplaats. Concertzaal. Stedelijke ontmoetingsplek. Loop straks naar binnen en ga ongeveer onder de kruising van schip en dwarsschip staan. Draai langzaam rond. Dan zie je niet alleen een gotische kerk.

Je ziet een stad die eeuwenlang plannen maakte... en voortdurend door geschiedenis werd ingehaald.`,
    en: `Take a few steps back. Look up. And try not only to see what is here... but what is missing. The Hooglandse Kerk is extraordinary partly because its medieval builders imagined something much larger than the church that was actually completed.

The story began modestly. Construction of a chapel on Leiden's elevated Hooge Land was commissioned on 20 December 1314, and the chapel was consecrated on 13 September 1315 in honour of Saint Pancras. The first structure was wooden and was soon replaced by a stone church.

Then Leiden expanded. Trade increased. The population grew. And the church's ambitions grew with it. In 1366, Saint Pancras became a collegiate church. Construction of a much larger Gothic cross basilica began in 1377. According to the church's own history, the ambition was to create something grander than the nearby Pieterskerk.

Look at the enormous transept. The tall windows. The strange proportions. Around 1480, the project became even more ambitious. Plans included a high nave, stone vaults, flying buttresses and balustrades. Then, around 1525, Leiden was considered in plans for a new bishopric.

Had that happened, Saint Pancras might have developed into a cathedral. It never did. The episcopal seat went elsewhere. And in 1535, the great medieval construction campaign stopped. The planned high nave was never completed. Neither were the full stone vaulting and flying buttresses.

Then the religious world that had created the church changed dramatically. Before the Reformation, the interior contained no fewer than 24 altars. Think of the difference. Images. Candles. Private devotions. Side altars. Masses. A much denser visual and ritual landscape than today's relatively restrained Protestant interior.

In August 1566, the wave of iconoclasm known in Dutch history as the Beeldenstorm reached Leiden. Crowds entered the church and destroyed religious art and archival material. The church history even records that Leiden's mayor Van Dusseldorp attempted to block the crowd at the entrance with a drawn pistol.

He failed. In 1572, the building passed permanently into Protestant use. Only two years later, during the Siege of Leiden, its function changed again. The enormous church was used to store grain. A sacred building became part of an emergency food system.

That is what makes the Hooglandse Kerk more than a piece of Gothic architecture. It has continuously absorbed the history of the city around it. Chapel. Collegiate church. Almost-cathedral. Protestant church. Wartime storage. Burial place.

Concert venue. Civic space. When you enter, stand near the crossing and slowly turn around. The incomplete proportions become easier to read. You are not simply looking at what medieval Leiden built. You are also looking at what medieval Leiden wanted to build.`,
    de: `Gehen Sie einige Schritte zurück. Schauen Sie nach oben. Und betrachten Sie nicht nur das, was gebaut wurde... sondern auch das, was fehlt. Die Hooglandse Kerk ist gerade deshalb faszinierend, weil ihre mittelalterlichen Bauherren etwas viel Größeres planten als das Gebäude, das heute vor uns steht.

Die Geschichte begann bescheiden. Am 20. Dezember 1314 wurde der Bau einer Kapelle auf dem höher gelegenen Hooge Land beschlossen. Am 13. September 1315 wurde sie dem heiligen Pankratius geweiht. Zunächst war es eine Holzkirche, die bald durch einen Steinbau ersetzt wurde.

Dann wuchs Leiden. Der Handel nahm zu. Die Bevölkerung stieg. Und mit der Stadt wuchsen die kirchlichen Ambitionen. 1366 wurde Sint Pancras zur Kollegiatkirche. 1377 begann der Bau einer wesentlich größeren gotischen Kreuzbasilika. Nach der eigenen Kirchengeschichte sollte das neue Gotteshaus sogar die nahe Pieterskerk übertreffen.

Sehen Sie das gewaltige Querschiff. Die hohen Fenster. Die ungewöhnlichen Proportionen. Um 1480 wurden die Pläne erneut vergrößert: hohes Mittelschiff, Steingewölbe, Strebebögen, Balustraden. Um 1525 wurde Leiden sogar als möglicher Bischofssitz diskutiert.

Die Kirche hätte sich damit zur Kathedrale entwickeln können. Doch dazu kam es nicht. 1535 endete die große mittelalterliche Baukampagne. Das hohe Langhaus blieb unvollendet. Ebenso die geplanten Gewölbe und Strebebögen. Danach veränderte sich die religiöse Welt.

Vor der Reformation gab es hier 24 Altäre. Bilder. Kerzen. Messen. Seitenkapellen. Ein katholischer Innenraum, der wesentlich dichter und farbiger gewesen sein muss als die heutige protestantische Gestaltung. Im August 1566 erreichte der Bildersturm Leiden.

Menschen drangen in die Kirche ein und zerstörten Kunstwerke und Archivmaterial. Die Kirchengeschichte berichtet sogar, Bürgermeister Van Dusseldorp habe versucht, die Menge am Portal mit gezogener Pistole aufzuhalten. Vergeblich. 1572 ging die Kirche endgültig in protestantische Nutzung über.

Und bereits zwei Jahre später, während der Belagerung Leidens, wurde das gewaltige Gebäude als Getreidelager verwendet. Eine Kirche wurde Teil der Versorgung einer hungernden Stadt. Gehen Sie hinein. Stellen Sie sich unter die Vierung. Drehen Sie sich langsam um.

Dann wird sichtbar, was diese Kirche wirklich erzählt: nicht nur, was Leiden gebaut hat... sondern auch, was Leiden einmal bauen wollte.`,
  }),
  L020: edition({
    nl: `Ga naar binnen. En kijk eerst niet naar details. Kijk naar de vorm van de ruimte. Alles voelt hier anders dan in de Hooglandse Kerk. Dat is niet toevallig. De Hooglandse Kerk werd gebouwd als katholieke middeleeuwse kerk en werd later protestants.

De Marekerk werd juist ontworpen in een tijd waarin Leiden al protestants was. Dus konden de bouwers een andere vraag stellen: Als we niet meer gebonden zijn aan een middeleeuwse katholieke plattegrond... hoe moet een protestantse kerk er dan uitzien?

In 1639 leverde stadsarchitect Arent van 's-Gravesande het ontwerp. Zijn leermeester, de beroemde Jacob van Campen, veranderde volgens de Marekerkgemeente nog enkele onderdelen. In 1649 was de kerk voltooid. Kijk naar de plattegrond. Geen lang schip dat je naar een hoogaltaar trekt.

De Marekerk is een achtzijdige centraalbouw. Dat past bij de gereformeerde eredienst. Na de Reformatie kwam de nadruk veel sterker te liggen op de verkondiging: de preek. De Bijbel. Het gesproken Woord. Dus moest de gemeente de predikant goed kunnen horen en zien.

De ruimte werd rondom dat centrum georganiseerd. Geschiedenis van Zuid-Holland Architectuur volgt hier theologie. Kijk naar de preekstoel. Die dateert uit 1649 en was gebaseerd op de preekstoel van de Nieuwe Kerk in Haarlem. In een middeleeuwse katholieke kerk zou het hoogaltaar het liturgische visuele centrum zijn.

Hier krijgt de kansel die nadruk. Dan kijk omhoog. De koepel geeft het gebouw van buiten zijn herkenbare vorm, maar binnen helpt hij vooral om de ruimte als één geheel te ervaren. En toch is niet alles hier speciaal voor deze kerk gemaakt.

Het orgel vertelt een onverwacht verhaal. Een belangrijk deel van het instrument werd rond 1560 door Peter de Swart gemaakt als koororgel voor de Pieterskerk. In 1733 verhuisde het naar de Marekerk. In 1735 vergrootte Rudolph Garrels het instrument.

Dus zelfs een kerk die bewust voor protestantse eredienst werd ontworpen... bevat materiaal uit een oudere kerk. En de grote ingang? Ook die kwam later. Het monumentale portaal werd in 1659 ontworpen door Jacob van Campen. Loop straks naar buiten en kijk opnieuw naar de koepel.

Dan vergelijk je hem met de Hooglandse Kerk. Gotiek versus classicisme. Langgerekte middeleeuwse traditie versus centrale protestantse ruimte. Maar eigenlijk gaat het niet om stijlnamen. Het gaat om een veel simpelere vraag: Waar moet iedereen naar kijken... en wat moet iedereen kunnen horen?`,
    en: `Step inside. Before looking at individual details, look at the shape of the room. It feels fundamentally different from the Hooglandse Kerk. That is not accidental. The Hooglandse Kerk was built for medieval Catholic worship and later became Protestant.

The Marekerk was designed when Leiden was already Protestant. Its architects could therefore ask a different question: If we are no longer adapting a medieval Catholic church, what should a Protestant church actually look like? In 1639, Leiden's city architect Arent van 's-Gravesande produced the first design.

According to the Marekerk itself, his teacher Jacob van Campen made several changes. The church was completed in 1649. Look at the plan. There is no long medieval nave directing your eyes toward a distant high altar. The Marekerk is an octagonal centralised church.

That form is closely connected with Reformed worship. After the Reformation, preaching and scripture occupied a much more central position. The congregation needed to hear the minister. Ideally, they should also be able to see him. The entire space was therefore organised around the spoken Word. Geschiedenis van Zuid-Holland Architecture follows theology.

Now look at the pulpit. It dates from 1649 and was based on the pulpit of Haarlem's Nieuwe Kerk. In a medieval Catholic church, the altar would have dominated the liturgical focus. Here, the pulpit is central. Then look upward. The dome gives the Marekerk its famous silhouette, but internally it also reinforces the idea of one unified central space.

Not everything here was created specifically for this church, however. The organ has a much older history. Its historic upper section was originally made by Peter de Swart around 1560 as a choir organ for Leiden's Pieterskerk. It was moved to the Marekerk in 1733 and enlarged by Rudolph Garrels in 1735.

Even a purpose-built Protestant church therefore contains material inherited from an older religious building. The monumental entrance was added later too. The great portal was designed by Jacob van Campen in 1659. When you leave, compare this church with the Hooglandse Kerk.

Gothic versus Classical. Medieval longitudinal space versus Protestant central planning. But the key difference is simpler than those architectural labels. Ask: What should everyone be able to hear... and where should everyone's attention be directed?`,
    de: `Gehen Sie hinein. Und betrachten Sie zuerst nicht die Einzelheiten. Betrachten Sie die Form des Raumes. Alles wirkt anders als in der Hooglandse Kerk. Das ist Absicht. Die Hooglandse Kerk wurde als mittelalterliche katholische Kirche gebaut und später protestantisch genutzt.

Die Marekerk entstand zu einer Zeit, als Leiden bereits protestantisch war. Damit konnte man eine neue Frage stellen: Wie sieht eine protestantische Kirche aus, wenn man nicht mehr an eine mittelalterliche katholische Grundform gebunden ist?

1639 legte der Leidener Stadtarchitekt Arent van 's-Gravesande seinen Entwurf vor. Nach Angaben der Marekerk veränderte sein Lehrer Jacob van Campen einige Teile des Plans. 1649 war der Bau abgeschlossen. Sehen Sie die Grundform. Kein langes Mittelschiff führt den Blick zu einem entfernten Hochaltar.

Die Marekerk ist eine achtseitige Zentralbaukirche. Diese Form passt zur reformierten Gottesdiensttradition. Nach der Reformation gewann die Predigt stark an Bedeutung. Die Gemeinde sollte den Prediger hören. Und möglichst sehen. Der Raum organisiert sich deshalb rund um das gesprochene Wort. Geschiedenis van Zuid-Holland Architektur folgt hier der Theologie.

Die Kanzel stammt aus 1649 und orientiert sich an der Kanzel der Nieuwe Kerk in Haarlem. In einer mittelalterlichen katholischen Kirche wäre der Hochaltar das liturgische Zentrum. Hier übernimmt die Kanzel diese visuelle Bedeutung. Schauen Sie nun nach oben.

Die Kuppel prägt von außen die Stadtsilhouette. Im Inneren verstärkt sie den Eindruck eines zusammenhängenden Zentralraums. Doch nicht alles wurde ursprünglich für diese Kirche geschaffen. Teile der Orgel wurden um 1560 von Peter de Swart für die Pieterskerk gebaut.

1733 kam das Instrument in die Marekerk. 1735 wurde es durch Rudolph Garrels erweitert. Auch der monumentale Eingang entstand später. Das Portal wurde 1659 von Jacob van Campen entworfen. Wenn Sie wieder hinausgehen, vergleichen Sie die Kirche mit der Hooglandse Kerk.

Dort: mittelalterliche katholische Architektur, später protestantisch genutzt. Hier: ein protestantischer Gottesdienstraum, von Anfang an entsprechend geplant.`,
  }),
  L021: edition({
    nl: `Kijk naar de gevel. Vier klassieke zuilen. Een driehoekig fronton. Een kerk die bijna iets van een Griekse of Romeinse tempel heeft. En juist daarom moet je één fout niet maken: dit is geen neogotische kerk. De Hartebrugkerk is neoclassicistisch.

En dat uiterlijk vertelt precies iets over de tijd waarin ze werd gebouwd. Na de Reformatie verdwenen katholieken niet uit Leiden. Maar de grote middeleeuwse kerken kwamen in protestantse handen. Katholieke gemeenschappen bleven bestaan, vaak in veel minder zichtbare gebedsruimten.

Hun geloof was aanwezig... maar niet langer dominant zichtbaar in het openbare stadsbeeld. Aan het einde van de achttiende eeuw veranderde hun juridische positie. Visit Leiden beschrijft de Hartebrugkerk als de eerste grote katholieke kerk in Leiden die na de herwonnen openbare geloofsvrijheid weer zichtbaar aan de openbare weg kon worden gebouwd.

Daarom is deze gevel eigenlijk een boodschap. Wij zijn er nog. En we mogen weer gezien worden. De Leidse architect Theo Molkenboer ontwierp de kerk in 1835–1836. Het Rijksmonumentenregister noemt het gebouw classicistisch. De officiële naam is: Onze Lieve Vrouw Onbevlekt Ontvangen.

Maar Leidenaren kennen haar vooral als Hartebrugkerk. En vaak als: Coeliekerk. Kijk omhoog naar de Latijnse tekst: Hic Domus Dei est et Porta Coeli. Dit is het huis van God en de poort naar de hemel. Het laatste woord, Coeli, leverde de bijnaam op.

De kerk wordt ook een Waterstaatskerk genoemd. Dat woord klinkt alsof het een bouwstijl is. Maar dat is te simpel. Het verwijst vooral naar de negentiende-eeuwse manier waarop kerkbouw onder overheidstoezicht en met betrokkenheid van ingenieurs van de Waterstaat tot stand kwam.

De stijl van deze kerk zelf is neoclassicistisch. Ook het gebouw veranderde later. Het koor dat je nu ziet dateert uit 1896–1897. Het monumentale orgel werd in 1877 gebouwd door Maarschalkerweerd. Dus zelfs deze negentiende-eeuwse kerk is geen bevroren bouwmoment.

Ze groeide. Vergelijk haar nu met de twee vorige locaties. Hooglandse Kerk: katholiek gebouwd... protestants geworden. Marekerk: speciaal voor protestanten ontworpen. Hartebrugkerk: katholieken die na eeuwen opnieuw een grote, zichtbare kerk aan een hoofdstraat bouwen.

Drie gebouwen. Maar eigenlijk één verhaal: wie mocht zijn geloof zichtbaar maken in Leiden?`,
    en: `Look at the façade. Four Classical columns. A triangular pediment. The building almost resembles an ancient temple. And that immediately gives us an important correction. The Hartebrugkerk is not Gothic Revival. Its architecture is Neoclassical.

That style belongs to the historical moment in which the church was built. Catholics did not disappear from Leiden after the Reformation. But the city's major medieval churches passed into Protestant hands. Catholic communities continued worshipping, often in much less visible religious spaces.

Their faith survived. Their monumental presence in public space did not. By the end of the eighteenth century, the legal position of Catholics had changed. Visit Leiden describes the Hartebrugkerk as Leiden's first major Catholic church openly built along a public street after Catholics regained the ability to practise their faith visibly.

That makes the façade a public statement: We are visible again. Leiden architect Theo Molkenboer designed the church in 1835–1836. The Dutch monument register describes it as Classical. Its official dedication is to Our Lady of the Immaculate Conception.

Most people in Leiden simply call it the Hartebrugkerk. Another local nickname is: Coeliekerk. Look at the Latin inscription: Hic Domus Dei est et Porta Coeli. “This is the house of God and the gate of heaven.” The final word — Coeli — produced the nickname.

You may also hear the church described as a Waterstaatskerk. That term can be misleading if treated as an architectural style. It refers primarily to the nineteenth-century system in which church construction took place with state involvement and supervision connected with government engineers.

The architectural style of this particular building is Neoclassical. The church continued to change after 1836. The choir dates from 1896–1897. The major organ was built by Maarschalkerweerd in 1877. So even this nineteenth-century monument is the result of several phases.

Now compare the three churches. Hooglandse Kerk: built Catholic, later Protestant. Marekerk: designed specifically for Protestant worship. Hartebrugkerk: Catholic architecture becoming monumental and publicly visible again. Three buildings. One long story about religion and visibility in Leiden.`,
    de: `Betrachten Sie die Fassade. Vier klassische Säulen. Ein dreieckiger Giebel. Das Gebäude erinnert fast an einen antiken Tempel. Und damit wird sofort eine wichtige Korrektur deutlich: Die Hartebrugkerk ist nicht neugotisch. Sie ist neoklassizistisch.

Dieser Stil gehört genau in die Zeit, in der die Kirche entstand. Nach der Reformation verschwanden die Katholiken nicht aus Leiden. Aber die großen mittelalterlichen Kirchen kamen in protestantische Nutzung. Katholische Gemeinden bestanden weiter, häufig in wesentlich weniger sichtbaren Gottesdiensträumen.

Der Glaube blieb. Die monumentale öffentliche Präsenz verschwand. Am Ende des 18. Jahrhunderts änderte sich die rechtliche Situation. Visit Leiden bezeichnet die Hartebrugkerk als erste große katholische Kirche der Stadt, die nach der rechtlichen Wiederzulassung öffentlicher katholischer Religionsausübung sichtbar an einer öffentlichen Straße gebaut wurde.

Die Fassade ist deshalb selbst eine Botschaft: Wir sind wieder sichtbar. Der Leidener Architekt Theo Molkenboer entwarf die Kirche 1835–1836. Das Denkmalregister beschreibt das Bauwerk als klassizistisch. Der offizielle Name lautet: Onze Lieve Vrouw Onbevlekt Ontvangen — Unsere Liebe Frau von der Unbefleckten Empfängnis.

In Leiden heißt sie meist Hartebrugkerk. Oder: Coeliekerk. Sehen Sie auf die lateinische Inschrift: Hic Domus Dei est et Porta Coeli. „Dies ist das Haus Gottes und das Tor zum Himmel.“ Das letzte Wort Coeli gab der Kirche ihren lokalen Beinamen.

Die Kirche wird außerdem als Waterstaatskerk bezeichnet. Der Begriff darf nicht einfach als Baustil verstanden werden. Er verweist vor allem auf das System staatlich begleiteter Kirchenbauten im 19. Jahrhundert. Der Baustil dieses konkreten Gebäudes ist neoklassizistisch.

Die Kirche wurde später erweitert. Der Chor stammt aus 1896–1897. Die Orgel wurde 1877 von Maarschalkerweerd gebaut. Vergleichen Sie nun die drei Kirchen: Hooglandse Kerk: katholisch gebaut, später protestantisch. Marekerk: von Anfang an protestantisch geplant. Hartebrugkerk: Katholiken kehren sichtbar in den öffentlichen Stadtraum zurück.`,
  }),
  L022: edition({
    nl: `Kijk naar de gevel aan de Breestraat. Alles aan deze kant zegt: zestiende eeuw. Zandsteen. Trapgevels. Een enorme bordestrap. Een stadhuis dat eruitziet alsof het hier al vier eeuwen vrijwel onveranderd staat. Maar loop straks om het gebouw heen... en dan verandert het verhaal volledig.

Want het Leidse Stadhuis heeft eigenlijk twee leeftijden.

De gevel aan de Breestraat ontstond in hoofdzaak in 1595–1597 en wordt toegeschreven aan de beroemde bouwmeester Lieven de Key. Leiden had het beleg van 1574 overleefd en groeide daarna sterk. Het stadsbestuur gaf zijn oude middeleeuwse stadhuis een nieuwe renaissancegevel die die hernieuwde stedelijke trots zichtbaar moest maken. Delen van de gevel verwijzen bovendien naar het Beleg en Ontzet van Leiden.

Maar wat je achter die gevel ziet... is voor een groot deel helemaal niet zestiende-eeuws. Op de vroege ochtend van 12 februari 1929 brak brand uit in het Stadhuis. Het was uitzonderlijk koud. Het vuur verwoestte vrijwel het complete oude complex.

Van het historische gebouw kon vooral de beroemde gevel aan de Breestraat worden gered en later worden hersteld. Denk daar even over na. Eeuwen stadsbestuur. Kamers waar besluiten waren genomen. Archieven. Interieurs. De fysieke omgeving waarin generaties Leidenaren waren bestuurd... in één ochtend grotendeels verdwenen.

En daarna stond Leiden voor een keuze. Moeten we doen alsof de brand nooit is gebeurd? Alles exact reconstrueren? Of accepteren we dat het Stadhuis een nieuw hoofdstuk krijgt? De stad koos uiteindelijk voor dat laatste. In 1934 kreeg architect Cornelis Jonke Blaauw opdracht een nieuw stadhuis te ontwerpen achter de gerestaureerde renaissancegevel.

Het nieuwe complex kreeg een traditionalistische architectuur. In 1940 kon een deel in gebruik worden genomen. De raadzaal volgde in 1945 en de Burgerzaal in 1948. Dat betekent dat wanneer je van de Breestraat naar het Stadhuisplein loopt, je letterlijk tussen twee perioden beweegt.

Aan de ene kant: Leiden rond 1600. Een stad die na oorlog en beleg opnieuw zelfvertrouwen toont. Aan de andere kant: Leiden in de twintigste eeuw. Een stad die na een ramp opnieuw moet bepalen hoe haar bestuurlijke hart eruit moet zien.

En er zit nog een derde verhaal in deze plek. Lang vóór Leiden een officieel stadsmuseum had, werden hier al belangrijke historische objecten bewaard. In 1566, toen de Beeldenstorm dreigde, liet het stadsbestuur onder meer Het Laatste Oordeel van Lucas van Leyden uit veiligheidsoverwegingen naar het Stadhuis brengen.

Na Leidens Ontzet werden hier ook objecten rond 1574 bewaard en getoond. Daaruit groeide uiteindelijk de stedelijke collectie die later naar Museum De Lakenhal zou verhuizen. Dus kijk nog één keer naar de gevel. Dit gebouw gaat niet alleen over bestuur.

Het gaat over hoe een stad zichzelf presenteert... hoe een stad na een ramp verder bouwt... en hoe een stad uiteindelijk besluit dat haar eigen verleden het bewaren waard is.`,
    en: `Look at the façade facing Breestraat. Everything on this side suggests: the sixteenth century. Stone ornament. Renaissance gables. A monumental staircase. It looks as though the same city hall has stood here almost unchanged for more than four hundred years.

But walk around the building... and the story changes. Leiden's City Hall effectively has two architectural lives.

The historic façade was created mainly in 1595–1597 and is associated with the celebrated architect Lieven de Key. Leiden had survived the siege of 1574 and entered a new period of prosperity. The medieval town hall was given a monumental Renaissance front that expressed the city's renewed confidence. Parts of the façade also commemorate the Siege and Relief of Leiden.

Behind that façade, however, much of the building is considerably younger. In the early morning of 12 February 1929, a devastating fire broke out. The weather was bitterly cold. The old municipal complex was almost entirely destroyed. The Renaissance façade facing Breestraat was the major historic section that could be restored.

Imagine what disappeared. Rooms where generations of civic decisions had been made. Historic interiors. Records. The physical setting of Leiden's government. Suddenly the city faced a difficult question: Should the lost building simply be recreated?

Or should the disaster become part of the building's history? Leiden ultimately chose a new design behind the restored historic front. In 1934, architect Cornelis Jonke Blaauw received the commission. He designed a large new municipal complex in a Traditionalist architectural language.

Part of it entered use in 1940. The council chamber followed in 1945 and the Burgerzaal in 1948. So when you walk from Breestraat around to Stadhuisplein, you are physically moving between two periods. One side represents Leiden around 1600: a city rebuilding its confidence after war and siege.

The other represents twentieth-century Leiden: a city rebuilding its political centre after fire. There is another important layer. Long before Leiden had a formal city museum, important objects from the city's past were preserved inside the Town Hall.

In 1566, as iconoclasm threatened church art, the city government moved several important altarpieces here for protection, including Lucas van Leyden's Last Judgment. After the Relief of 1574, objects associated with the siege were also preserved and shown here.

That civic collection eventually became one of the foundations of Museum De Lakenhal. So the City Hall is more than an administrative building. It is a place where Leiden repeatedly decided how it wanted to present itself... how it would rebuild after catastrophe... and what parts of its past deserved to survive.`,
    de: `Betrachten Sie die Fassade an der Breestraat. Alles an dieser Seite wirkt: spätes 16. Jahrhundert. Sandstein. Renaissanceformen. Eine monumentale Freitreppe. Man könnte glauben, seit mehr als vierhundert Jahren stehe hier nahezu dasselbe Rathaus.

Doch gehen Sie später um das Gebäude herum. Dann ändert sich die Geschichte. Das Leidener Rathaus besitzt eigentlich zwei architektonische Leben.

Die historische Fassade entstand hauptsächlich 1595–1597 und wird dem berühmten Baumeister Lieven de Key zugeschrieben. Leiden hatte die Belagerung von 1574 überstanden und erlebte anschließend eine neue Wachstumsphase. Das ältere mittelalterliche Rathaus erhielt eine repräsentative Renaissancefassade, die den neuen Wohlstand und das städtische Selbstbewusstsein zeigen sollte. Teile der Fassade erinnern zugleich an Belagerung und Entsatz von Leiden.

Doch hinter dieser Fassade ist ein großer Teil des Rathauses viel jünger. Am frühen Morgen des 12. Februar 1929 brach ein verheerendes Feuer aus. Es herrschte extreme Kälte. Fast der gesamte historische Rathauskomplex wurde zerstört. Vor allem die Renaissancefassade an der Breestraat konnte später wiederhergestellt werden.

Damit stand die Stadt vor einer schwierigen Entscheidung. Sollte man so tun, als hätte der Brand nie stattgefunden? Sollte man das alte Gebäude exakt rekonstruieren? Oder sollte ein neues Rathaus entstehen? Leiden entschied sich schließlich für eine neue Lösung hinter der restaurierten historischen Fassade.

1934 erhielt der Architekt Cornelis Jonke Blaauw den Auftrag. Er entwarf ein neues Rathaus in traditionalistischer Formensprache. 1940 konnte ein Teil genutzt werden. Der Ratssaal folgte 1945. Der Bürgersaal 1948. Wenn Sie also von der Breestraat zum Stadhuisplein gehen, bewegen Sie sich buchstäblich zwischen zwei Jahrhunderten.

Auf der einen Seite: Leiden um 1600. Eine Stadt, die nach Krieg und Belagerung neues Selbstbewusstsein zeigt. Auf der anderen: Leiden im 20. Jahrhundert. Eine Stadt, die nach einer Katastrophe ihr politisches Zentrum neu erfinden muss. Und es gibt noch eine weitere Ebene.

Lange bevor Leiden ein offizielles Stadtmuseum besaß, wurden im Rathaus bereits historische Kunstwerke und Erinnerungsstücke gesammelt. 1566, als der Bildersturm drohte, ließ die Stadtregierung unter anderem Lucas van Leydens Jüngstes Gericht hier in Sicherheit bringen.

Nach dem Entsatz von 1574 wurden außerdem Erinnerungsstücke an Belagerung und Befreiung bewahrt. Aus diesen Sammlungen entwickelte sich später ein Teil des heutigen Museum De Lakenhal. Das Rathaus erzählt deshalb nicht nur von Verwaltung.

Es erzählt davon, wie eine Stadt sich selbst darstellt... wie sie nach Katastrophen weiterbaut... und wie sie beginnt, ihre eigene Vergangenheit zu bewahren.`,
  }),
  L023: edition({
    nl: `Kijk eerst naar het water. Niet naar de gevel. Het water. Want als je wilt begrijpen waarom De Waag precies hier staat, moet je Leiden even zien als een stad zonder vrachtwagens... zonder distributiecentra... zonder digitale weegschalen.

Goederen kwamen over water. En vlak bij deze plek komen de Mare, Oude Rijn en Nieuwe Rijn samen. Al in de vijftiende eeuw stond hier daarom een houten waag. Aan de kade stonden kranen waarmee lading uit schepen kon worden gehesen. Stel je de omgeving voor.

Schuiten. Vaten. Manden. Touwen. Arbeiders. Handelaren die wachten. Goederen die uit een boot worden getild. En dan één heel belangrijke vraag: hoe zwaar is het? Dat lijkt simpel. Maar betrouwbare gewichten zijn de basis van handel. Als iedere handelaar zijn eigen maat gebruikt... of zelf bepaalt hoeveel zijn vracht zogenaamd weegt... dan kan een markt nauwelijks eerlijk functioneren.

Leiden bezat daarom het waagrecht. Bepaalde goederen moesten officieel worden gewogen en gemeten. De stad kon zo handel controleren én belasting heffen. De Waag was dus geen decoratief marktgebouw. Het was een soort economische controlepost.

In 1657 werd de oudere middeleeuwse waag vervangen door het gebouw dat je nu ziet. Het ontwerp kwam van Pieter Post, een belangrijke architect van het Hollands Classicisme. Het Rijksmonumentenregister noemt bij het ontwerp van het complex ook Willem van der Helm.

Kijk boven de ingang. Daar zie je een reliëf van Rombout Verhulst. En wat beeldt hij af? Het waagbedrijf zelf. Het gebouw vertelt dus letterlijk op zijn gevel wat er binnen gebeurde. De goederen gingen naar binnen. Ze werden gewogen. Gecontroleerd.

Geregistreerd. En pas daarna kon de handel verder. Het complex omvatte ook de Boterhal. En nog verrassender: op de tweede verdieping bevond zich oorspronkelijk de vergaderkamer van het Leidse Chirurgijnsgilde. Dat zegt veel over een vroegmoderne stad.

Handel. Beroepsorganisaties. Regels. Belasting. Kwaliteitscontrole. Alles was met elkaar verweven. Vandaag is de functie totaal anders. Sinds 2015 wordt het gebouw gebruikt als café en restaurant. Maar wanneer je binnen zit... kijk dan eens omhoog.

Denk de tafels weg. Denk de bar weg. En stel je voor dat hier niet wordt gevraagd: “Wilt u nog iets drinken?” maar: “Wat heeft u bij u... en hoeveel weegt het?”`,
    en: `Begin by looking at the water. Not the façade. The water. Because to understand why the Waag stands here, you have to imagine Leiden without trucks, distribution centres or electronic scales. Goods moved by boat. Close to this point, the Mare, Oude Rijn and Nieuwe Rijn waterways meet.

A wooden weigh house already stood here in the fifteenth century, with cranes beside the water to unload merchandise from vessels. Imagine the activity. Boats arriving. Barrels. Baskets. Ropes. Labourers. Merchants waiting. Cargo being lifted from the water.

And then one crucial question: How much does it weigh? Reliable measurement is one of the foundations of trade. If every merchant uses a different standard... or simply claims whatever weight is most profitable... a market cannot operate fairly.

Leiden therefore possessed official weighing rights. Certain merchandise had to be formally weighed and measured. That allowed the city to regulate commerce and collect taxation. So the Waag was not merely a picturesque market hall. It was economic infrastructure.

A checkpoint for trade. In 1657, the older medieval building was replaced by the monumental structure in front of you. Its design is associated principally with Pieter Post, an important architect of Dutch Classicism. The national monument register also names Leiden city architect Willem van der Helm in connection with the design.

Now look above the entrance. The sculptural relief was created by Rombout Verhulst. And what does it show? The weighing business itself. The façade effectively advertises the building's function. Goods entered. They were weighed. Recorded.

Controlled. Then commerce continued. The complex also incorporated the Butter Hall. Even more surprisingly, the second floor originally contained a meeting room for Leiden's surgeons' guild. That reveals something about the early-modern city.

Trade. Professional organisations. Regulation. Taxation. Quality standards. They were all physically embedded in urban institutions. Today the function is entirely different. Since 2015, the building has been used as a café and restaurant.

So when you sit inside, look around. Remove the tables in your imagination. Remove the bar. And replace the modern question... “What would you like to order?” with the question this building once existed to answer: What have you brought into Leiden... and how much does it weigh?`,
    de: `Schauen Sie zunächst auf das Wasser. Nicht auf die Fassade. Auf das Wasser. Denn um zu verstehen, warum die Waag genau hier steht, müssen Sie sich Leiden ohne Lastwagen, Logistikzentren und digitale Waagen vorstellen. Waren kamen mit Schiffen.

In unmittelbarer Nähe treffen Mare, Oude Rijn und Nieuwe Rijn zusammen. Bereits im 15. Jahrhundert stand hier eine hölzerne Waage. Am Wasser befanden sich Kräne, mit denen Waren aus den Schiffen gehoben wurden. Stellen Sie sich die Geräusche vor.

Boote. Seile. Fässer. Körbe. Arbeiter. Händler. Und dann eine entscheidende Frage: Wie schwer ist die Ware? Verlässliche Maße und Gewichte sind eine Grundvoraussetzung für Handel. Wenn jeder Händler seine eigenen Maßstäbe benutzt... kann ein Markt kaum fair funktionieren.

Leiden besaß deshalb ein offizielles Waagrecht. Bestimmte Waren mussten amtlich gewogen und gemessen werden. So konnte die Stadt den Handel kontrollieren und Abgaben erheben. Die Waag war deshalb keine romantische Markthalle. Sie war wirtschaftliche Infrastruktur.

1657 wurde das ältere mittelalterliche Gebäude durch die heutige Waag ersetzt. Der Entwurf wird vor allem dem Architekten Pieter Post zugeschrieben. Das Denkmalregister nennt außerdem Willem van der Helm im Zusammenhang mit dem Bau. Sehen Sie über den Eingang.

Das Relief stammt von Rombout Verhulst. Es zeigt den Waagebetrieb selbst. Die Fassade erklärt also bereits die ursprüngliche Funktion. Waren kamen hinein. Sie wurden gewogen. Kontrolliert. Registriert. Danach ging der Handel weiter. Zum Komplex gehörte außerdem die Butterhalle.

Im zweiten Obergeschoss befand sich ursprünglich sogar der Versammlungsraum der Leidener Chirurgengilde. Das Gebäude war damit Teil eines dichten städtischen Systems: Handel. Steuern. Berufsorganisationen. Qualitätskontrolle. Heute ist die Funktion völlig anders.

Seit 2015 wird die Waag als Café und Restaurant genutzt. Wenn Sie dort sitzen, stellen Sie sich für einen Moment die Tische weg. Früher fragte hier niemand: „Möchten Sie noch etwas trinken?“ Die entscheidende Frage lautete: „Was bringen Sie in die Stadt... und wie viel wiegt es?“`,
  }),
  L024: edition({
    nl: `Kijk naar deze gevel. En vergeet voor een moment dat hier een museum zit. Stel je voor dat je hier in de zeventiende eeuw aankomt met een stuk wollen stof. Niet zomaar stof. Leids laken. Een zwaar wollen product waarmee Leiden internationaal geld verdiende.

Maar je kon niet zomaar zeggen: “Dit is uitstekend Leids laken.” De stad wilde bewijs. Op 8 mei 1639 besloot het stadsbestuur daarom een speciale keurhal te bouwen. Architect Arent van 's-Gravesande kreeg opdracht een classicistisch stadspaleis te ontwerpen dat de kwaliteit en reputatie van het Leidse product zelf moest uitstralen.

De nieuwe Laecken-Halle werd op 8 augustus 1641 officieel geopend. Het museum gebruikt voor het monument ook het bouwjaar 1640. Binnen werd de stof gecontroleerd. Keurmeesters onderzochten of het laken aan de eisen voldeed. Goedgekeurde stof kreeg een officieel lakenloodje.

Pas daarna mocht de kwaliteit van Leiden letterlijk met het product mee de wereld in reizen. Dat systeem was noodzakelijk. Rond 1640 telde Leiden ongeveer zestigduizend inwoners. Volgens Museum De Lakenhal werkte minstens de helft daarvan in de textiel.

Denk aan het Leids Wevershuis. Daar zag je de kleine schaal. Een woonhuis. Een weefgetouw. De arbeider. Hier zie je de andere kant. Bestuur. Kwaliteitscontrole. Export. Reputatie. De pracht van deze gevel bestond dankzij een economie waarin duizenden mensen op veel minder monumentale plekken werkten.

Maar industrie blijft nooit hetzelfde. In 1820 verloor de Laecken-Halle haar oorspronkelijke functie. Daarna werd het gebouw onder meer gebruikt als Halle van Manufacturen... en zelfs als ziekenhuis voor cholerapatiënten. Toen begon weer een ander hoofdstuk.

Leiden verzamelde al eeuwen objecten uit zijn eigen geschiedenis. Veel daarvan lagen eerst in het Stadhuis. In 1868 besloot de gemeenteraad dat een deel van de oude Lakenhal een museum moest worden. Op 3 oktober 1872 ging de bovenverdieping één dag open.

Meer dan vierduizend mensen kwamen kijken. En op 1 mei 1874 opende het complete museum voor publiek. Dat betekent dat dit gebouw een wonderlijke verandering doormaakte. Eerst controleerde Leiden hier de kwaliteit van zijn producten. Daarna begon Leiden hier de waarde van zijn verleden te bewaren.

Loop straks naar binnen. Daar kun je het verhaal van 1574 tegenkomen. Lucas van Leyden. Jan Steen. Theo van Doesburg. En De Brillenverkoper van Rembrandt, rond 1624 geschilderd en beschouwd als zijn vroegst bekende werk. Dat maakt Museum De Lakenhal niet simpelweg een kunstmuseum.

Het is het geheugen van de stad... in een gebouw dat zelf ooit één van de motoren van die stad was.`,
    en: `Look at the façade. For a moment, forget that this is a museum. Imagine arriving here in the seventeenth century carrying a piece of woollen fabric. Not just any fabric. Leiden cloth. A heavy woollen product that helped generate enormous wealth for the city.

But a merchant could not simply claim: “This is excellent Leiden cloth.” The city wanted proof. On 8 May 1639, Leiden's government decided to build a dedicated inspection hall. Architect Arent van 's-Gravesande was commissioned to create a Classical civic palace whose architecture would reflect the quality and international reputation of Leiden's textiles.

The Laecken-Halle officially opened on 8 August 1641, although the museum commonly dates the building itself to 1640. Inside, woollen cloth was inspected. Specialist officials checked its quality. Approved fabric received an official lead seal, the lakenloodje.

Only then could Leiden's reputation travel with the product. That system mattered enormously. Around 1640, Leiden had roughly sixty thousand inhabitants. Museum De Lakenhal states that at least half of them worked in the textile economy.

Think of the Weavers’ House. There you saw labour on a small domestic scale. A house. A loom. A worker. Here you see the other side. Government. Quality control. Export. Commercial reputation. The grandeur of this façade depended on an economy in which thousands of people worked in much less glamorous surroundings.

But industries change. In 1820, the Laecken-Halle lost its original role as a cloth-inspection hall. It later served as a commercial institution for manufactured textiles... and even as a hospital for cholera patients. Then another transformation began.

Leiden had preserved objects from its own past for centuries, many of them originally kept in the Town Hall. In 1868, the city council decided that part of the former Cloth Hall should become a museum. On 3 October 1872, the upper floor opened for a single day.

More than four thousand people visited. On 1 May 1874, the entire museum officially opened to the public. The building had therefore undergone a remarkable transformation. First, Leiden inspected the quality of its products here. Then it began preserving the value of its past here.

Inside today you can encounter the history of the Relief of Leiden. Lucas van Leyden. Jan Steen. Theo van Doesburg. And Rembrandt's Spectacles Seller, painted around 1624 and regarded as his earliest known work. Museum De Lakenhal is therefore more than an art museum.

It is Leiden's civic memory... inside a building that once helped drive the city's economy.`,
    de: `Betrachten Sie die Fassade. Und vergessen Sie für einen Moment, dass sich hier heute ein Museum befindet. Stellen Sie sich vor, Sie kommen im 17. Jahrhundert mit einem Stück Wollstoff hierher. Nicht irgendein Stoff. Leidener Tuch. Ein schwerer Wollstoff, mit dem Leiden international viel Geld verdiente.

Doch ein Händler konnte nicht einfach behaupten: „Das ist erstklassiges Leidener Tuch.“ Die Stadt wollte Kontrolle. Am 8. Mai 1639 beschloss die Stadtregierung deshalb den Bau einer eigenen Prüfhalle. Der Architekt Arent van 's-Gravesande erhielt den Auftrag, einen klassizistischen Stadtpalast zu entwerfen, dessen Architektur die Qualität und internationale Reputation der Leidener Textilien widerspiegeln sollte.

Am 8. August 1641 wurde die Laecken-Halle offiziell eröffnet; das Museum selbst verwendet für das Gebäude häufig das Baujahr 1640. Im Inneren wurden die Stoffe kontrolliert. Fachleute prüften ihre Qualität. Bestand ein Stoff die Prüfung, erhielt er ein offizielles Bleisiegel, das sogenannte lakenloodje.

Dieses System war wirtschaftlich entscheidend. Um 1640 lebten ungefähr sechzigtausend Menschen in Leiden. Nach Angaben des Museums arbeitete mindestens die Hälfte in der Textilwirtschaft. Denken Sie an das Wevershuis. Dort: kleines Wohnhaus.

Webstuhl. Arbeiter. Hier: Verwaltung. Qualitätskontrolle. Export. Internationale Reputation. Die Pracht dieses Gebäudes gehörte zu derselben Wirtschaft, in der Tausende Menschen unter wesentlich bescheideneren Bedingungen arbeiteten. 1820 verlor die Laecken-Halle ihre ursprüngliche Funktion.

Später diente sie unter anderem als Halle van Manufacturen... und sogar als Krankenhaus für Cholerapatienten. Dann begann die Museumsgeschichte. Leiden bewahrte schon lange historische Gegenstände im Rathaus. 1868 beschloss der Gemeinderat, einen Teil der ehemaligen Lakenhal als Museum zu nutzen.

Am 3. Oktober 1872 wurde das Obergeschoss für einen Tag geöffnet. Mehr als viertausend Besucher kamen. Am 1. Mai 1874 öffnete das gesamte Museum offiziell für die Öffentlichkeit. Das Gebäude wechselte damit seine Aufgabe auf bemerkenswerte Weise.

Zuerst kontrollierte Leiden hier die Qualität seiner Produkte. Später begann die Stadt hier den Wert ihrer Geschichte zu bewahren. Heute finden Sie im Museum Geschichten über den Entsatz von Leiden. Lucas van Leyden. Jan Steen. Theo van Doesburg.

Und Rembrandts Brillenverkäufer von etwa 1624, das als sein frühestes bekanntes Werk gilt. Die Lakenhal ist deshalb nicht einfach ein Kunstmuseum. Sie ist das Gedächtnis der Stadt... in einem Gebäude, das selbst einst ein Motor ihrer Wirtschaft war.`,
  }),
  L025: edition({
    nl: `Loop de centrale hal binnen. En stop even. Want midden in Leiden staat hier een gebouw dat duizenden kilometers verderop werd gebouwd... meer dan tweeduizend jaar geleden. De Tempel van Taffeh. Geen replica. Geen moderne reconstructie.

Een echte tempel uit Nubië, opgebouwd uit 657 blokken zandsteen. Hij dateert uit de Romeinse tijd, ongeveer 25 voor Christus tot 25 na Christus, toen Egypte onderdeel was van het Romeinse Rijk. Mogelijk was de tempel gewijd aan de godin Isis.

Maar dit museum begint niet bij Egypte. Het begint bij Leiden. In 1744 kreeg de Leidse universiteit ongeveer 150 Griekse en Romeinse beelden uit de nalatenschap van verzamelaar Gerard van Papenbroek. Die verzameling groeide uit tot iets veel groters.

Op 13 juni 1818 werd de 25-jarige Caspar Reuvens benoemd tot hoogleraar archeologie én directeur van het Archaeologisch Cabinet der Hoogeschool. Die datum geldt als de stichting van het Rijksmuseum van Oudheden. Universiteit Leiden noemt Reuvens bovendien de eerste hoogleraar archeologie ter wereld.

Dat is belangrijk. Want archeologie begon langzaam iets anders te worden dan: “kijk eens wat een mooi oud voorwerp.” De vraag werd steeds meer: Waar is het gevonden? In welke bodemlaag? Wat lag ernaast? Wat vertelt de context? Het verleden werd niet alleen verzameld.

Het werd onderzocht. Het museum verhuisde verschillende keren voordat de collectie uiteindelijk hier aan het Rapenburg terechtkwam. De eerste presentatie opende in 1821 aan de Houtstraat. In 1838 volgde een verhuizing naar de Breestraat. Rond 1920 was de collectie overgebracht naar het huidige complex aan Rapenburg 28.

En dan keren we terug naar die tempel. In de jaren zestig dreigden grote delen van Nubië onder water te verdwijnen door de aanleg van de Aswandam. UNESCO organiseerde een enorme internationale reddingsoperatie. Nederland hielp mee. Egypte schonk daarop de Tempel van Taffeh aan Nederland.

In 1969 stonden transportkisten met de uit elkaar gehaalde tempel al op de binnenplaats van het museum. Voor het monument werd die binnenplaats uiteindelijk overdekt. Eind 1979 was de huidige centrale hal gereed en kon de tempel hier monumentaal worden opgesteld.

Maar zelfs vóór hij Leiden bereikte, had de tempel al meerdere levens gehad. Egyptische religie. Romeinse machtswereld. In 710 werd hij als christelijke kerk gebruikt. Vanaf de middeleeuwen gebruikten mensen hem ook als woon- en verblijfsruimte voor mens en dier.

Loop eromheen. Kijk naar de stenen. Je kijkt niet naar één bevroren moment uit “het oude Egypte”. Je kijkt naar een gebouw dat door religies, rijken, bewoners, archeologen, politici en musea steeds opnieuw betekenis kreeg. En misschien is dat wel de kern van dit museum.

Het gaat niet alleen over oude beschavingen. Het gaat ook over de vraag: hoe komt het verleden eigenlijk bij ons terecht?`,
    en: `Enter the central hall. Then stop. Because standing inside a museum in the Dutch city of Leiden is an entire building created thousands of kilometres away... more than two thousand years ago. The Temple of Taffeh. Not a replica. A genuine temple from Nubia, reconstructed from 657 sandstone blocks.

It dates roughly from 25 BC to AD 25, when Egypt formed part of the Roman Empire. It may originally have been dedicated to the goddess Isis. But the story of this museum does not begin in Egypt. It begins in Leiden. In 1744, Leiden University inherited around 150 Greek and Roman sculptures from the collection of Gerard van Papenbroek.

That became one of the foundations of a much larger collection. On 13 June 1818, the twenty-five-year-old Caspar Reuvens was appointed professor of archaeology and director of Leiden University's archaeological cabinet. That date is regarded as the foundation of the Rijksmuseum van Oudheden.

Leiden University describes Reuvens as the world's first professor of archaeology. That appointment marks an important change. Ancient objects were no longer valuable only because they were beautiful or rare. Researchers increasingly asked: Where was this found?

What surrounded it? What layer of soil did it come from? What can its context tell us? Archaeology was becoming a scientific discipline. The museum moved several times. Its first public display opened on Houtstraat in 1821. The collection moved to Breestraat in 1838.

By around 1920, the antiquities had been transferred to the present complex at Rapenburg 28. Then came the Temple of Taffeh. During the 1960s, construction of the Aswan High Dam threatened archaeological sites across Nubia. UNESCO coordinated an international campaign to document and rescue monuments.

The Netherlands participated. Egypt subsequently gave the temple to the Netherlands. By 1969, transport crates containing the dismantled monument had arrived at the museum. The former courtyard was eventually roofed over to house it. By the end of 1979, the new central hall was complete.

Yet the temple had already lived several lives. It belonged to a world of Egyptian religion under Roman rule. In AD 710, it became a Christian church. Centuries later, people and livestock used the former sacred building as shelter. Walk around it.

Look at the individual blocks. This is not one frozen moment called “Ancient Egypt”. It is a building that survived changing religions, empires, communities, archaeology, international politics and finally museum display. That is why the museum's deeper story is not simply about antiquity.

It is also about a much more complicated question: How does the past end up in front of us?`,
    de: `Betreten Sie die zentrale Halle. Und bleiben Sie kurz stehen. Denn mitten in Leiden befindet sich ein vollständiges Bauwerk, das Tausende Kilometer entfernt entstand... vor mehr als zweitausend Jahren. Der Tempel von Taffeh. Keine Kopie.

Ein echter Tempel aus Nubien, zusammengesetzt aus 657 Sandsteinblöcken. Er entstand ungefähr zwischen 25 v. Chr. und 25 n. Chr., als Ägypten Teil des Römischen Reiches war. Möglicherweise war er der Göttin Isis geweiht. Doch die Geschichte dieses Museums beginnt nicht in Ägypten.

Sie beginnt in Leiden. 1744 erhielt die Universität etwa 150 griechische und römische Skulpturen aus dem Nachlass Gerard van Papenbroeks. Diese Sammlung wurde zu einem Ausgangspunkt für ein nationales archäologisches Museum. Am 13. Juni 1818 wurde der erst 25-jährige Caspar Reuvens zum Professor für Archäologie und zugleich zum Leiter des Archaeologisch Cabinet der Universität ernannt.

Dieses Datum gilt als Gründungstag des Rijksmuseum van Oudheden. Die Universität Leiden bezeichnet Reuvens als den ersten Archäologieprofessor der Welt. Damit veränderte sich auch der Blick auf alte Gegenstände. Nicht nur: Ist es schön?

Ist es selten? Sondern: Wo wurde es gefunden? In welcher Erdschicht? Welche anderen Gegenstände lagen daneben? Was verrät uns der Fundzusammenhang? Archäologie entwickelte sich zur Wissenschaft. Das Museum wechselte mehrmals den Standort.

1821 öffnete eine erste Ausstellung an der Houtstraat. 1838 zog die Sammlung an die Breestraat. Um 1920 war sie schließlich im heutigen Komplex am Rapenburg untergebracht. Und dann kam der Tempel. In den 1960er Jahren bedrohte der Bau des Assuan-Hochdamms zahlreiche Kulturstätten in Nubien.

UNESCO koordinierte eine internationale Rettungsaktion. Die Niederlande beteiligten sich daran. Ägypten schenkte den Tempel anschließend den Niederlanden. 1969 befanden sich die zerlegten Steine bereits in Transportkisten auf dem Museumshof.

Für den Wiederaufbau wurde der Hof überdacht. Ende 1979 war die heutige Tempelhalle fertig. Doch der Tempel hatte schon vorher viele Funktionen. Heiligtum. 710 christliche Kirche. Später Unterkunft für Menschen und Tiere. Gehen Sie um das Gebäude herum.

Betrachten Sie die Steine. Sie sehen nicht einfach „das alte Ägypten“. Sie sehen ein Gebäude, dessen Bedeutung sich immer wieder verändert hat. Und damit stellt das Museum eine größere Frage: Wie gelangt Vergangenheit überhaupt in ein Museum?`,
  }),
  L026: edition({
    nl: `Kijk naar het gebouw. En probeer voor even alle museumvitrines weg te denken. Want lang voordat hier microscopen, klokken en medische instrumenten werden tentoongesteld... lagen hier zieke mensen in bed. De geschiedenis begint in 1414. Toen werd op deze plek het Sint Caeciliaklooster gesticht.

Augustinessen verzorgden er zieken en ouderen als onderdeel van religieuze liefdadigheid. Na de Reformatie veranderde de zorg. De katholieke kloosterbezittingen kwamen in handen van het stadsbestuur. Leiden groeide snel. In 1596 besloot de stad daarom in het voormalige klooster een extra gasthuis te vestigen.

Rond 1600 was het in gebruik. Boven waren twee grote ziekenzalen, elk met ongeveer twintig bedden. Beneden waren kleine cellen voor psychiatrische patiënten. Ook ouderen verbleven op het terrein. En dan gebeurt hier in 1636 iets dat voor de geschiedenis van de geneeskunde belangrijk wordt.

De Universiteit Leiden huurt bedden in het gasthuis voor medisch onderwijs. Studenten leren niet alleen uit boeken. Ze kijken naar echte patiënten. Ze luisteren naar klachten. Onderzoeken symptomen. En proberen ziekte te herkennen. In de achttiende eeuw maakt één professor dat onderwijs beroemd: Herman Boerhaave.

Arts. Botanicus. Scheikundige. Hoogleraar. Volgens het museum kwam hij ongeveer twee keer per week met studenten naar dit gasthuis om aan het ziekbed les te geven. Studenten kwamen uit allerlei delen van Europa naar Leiden. Maar er zit ook een ongemakkelijke kant aan dit verhaal.

Het Caeciliagasthuis was een ziekenhuis voor arme Leidenaren. Sommige patiënten werden tegelijk onderdeel van het universitaire onderwijs. Dus voor de ene persoon was deze ruimte: onderwijs. Voor een ander: ziekte. Dat verschil moet je niet wegpoetsen.

Het moderne museum kwam pas veel later. Rijksmuseum Boerhaave werd in 1928 opgericht als het Nederlandsch Historisch Natuurwetenschappelijk Museum. Pas in 1991 verhuisde het naar deze historische plek. Binnen vind je nu ongeveer 126.000 objecten, boeken, prenten en afbeeldingen.

Microscopen van Antoni van Leeuwenhoek. De eerste slingerklok van Christiaan Huygens. Het oudste heliocentrische planetarium ter wereld volgens het museum. Het eerste nierdialyse-apparaat van Willem Kolff. Einsteins vulpen. En zelfs recente objecten uit quantumtechnologie en de COVID-19-pandemie.

Maar kijk niet alleen naar de uitvindingen. Kijk naar het proces. Wetenschap is: kijken. meten. twijfelen. testen. fouten maken. opnieuw proberen. En soms ontdekken dat iets wat iedereen zeker dacht te weten... helemaal niet waar was.`,
    en: `Look at the building. Now remove the museum displays from your imagination. Long before microscopes, clocks and scientific instruments were exhibited here... sick people lay in beds inside these walls. The story begins in 1414, when the Saint Caecilia Convent was established here.

Augustinian sisters cared for sick and elderly people as part of religious charity. After the Reformation, the organisation of care changed. Former Catholic property passed into civic hands. Leiden's population grew rapidly. In 1596, the city decided to establish an additional hospital in the former convent.

By around 1600, it was in use. Upstairs were two large hospital wards, each containing around twenty beds. Below were small cells for psychiatric patients. Elderly people were housed here as well. Then something important happened in 1636.

Leiden University's medical faculty began using beds in the hospital for practical medical teaching. Students did not learn only from books. They encountered actual patients. Symptoms. Pain. Fever. Bodies that did not behave the way medical theory sometimes predicted.

In the eighteenth century, Herman Boerhaave made this style of bedside teaching internationally famous. He was a physician, botanist, chemist and professor. According to the museum, he visited the Caecilia Hospital approximately twice a week with his students.

Students travelled to Leiden from across Europe. But the history also has an uncomfortable dimension. This was primarily a hospital for poor people. Some patients simultaneously became teaching material for the university. For one person, the room represented education.

For another, it represented illness. That difference matters. The museum itself came much later. It was founded in 1928 as the Netherlands Historical Museum of Natural Sciences. Only in 1991 did it move into the former Caecilia Hospital.

Today the collection includes around 126,000 objects, books, prints and images. Antoni van Leeuwenhoek's microscopes. Christiaan Huygens's first pendulum clock. What the museum identifies as the world's oldest heliocentric planetarium. Willem Kolff's first dialysis machine.

Einstein's fountain pen. And objects from contemporary fields such as quantum technology and modern medicine. But the real story is not simply a parade of inventions. Science is a method. Observe. Measure. Question. Test. Fail. Correct.

And sometimes discover that what an earlier generation considered certain... was wrong.`,
    de: `Betrachten Sie das Gebäude. Und stellen Sie sich die Museumsvitrinen für einen Moment weg. Lange bevor hier Mikroskope, Uhren und medizinische Instrumente ausgestellt wurden... lagen hier kranke Menschen in Betten. Die Geschichte beginnt 1414.

Damals wurde das Sint-Caeciliaklooster gegründet. Augustinerinnen versorgten Kranke und ältere Menschen als Teil ihrer religiösen Fürsorge. Nach der Reformation änderte sich die Organisation der sozialen Versorgung. Die früheren katholischen Besitzungen kamen unter städtische Kontrolle.

Leiden wuchs. 1596 beschloss die Stadt deshalb, im ehemaligen Kloster ein zusätzliches Krankenhaus einzurichten. Um 1600 wurde es genutzt. Im oberen Geschoss befanden sich zwei große Krankensäle mit jeweils ungefähr zwanzig Betten. Unten lagen kleine Zellen für psychiatrische Patienten.

Auch ältere Menschen lebten auf dem Gelände. Dann geschah 1636 etwas für die Medizingeschichte Wichtiges. Die Universität Leiden begann Krankenhausbetten für praktischen Unterricht zu nutzen. Studenten lernten nicht nur aus Büchern. Sie untersuchten reale Patienten.

Im 18. Jahrhundert machte Herman Boerhaave diese Form des Unterrichts international berühmt. Er war Arzt, Botaniker, Chemiker und Professor. Nach Angaben des Museums kam er ungefähr zweimal pro Woche mit Studenten ins Caeciliagasthuis, um direkt am Krankenbett zu unterrichten.

Studenten aus vielen Teilen Europas kamen nach Leiden. Doch das hat auch eine schwierige Seite. Das Caeciliagasthuis war vor allem ein Krankenhaus für arme Menschen. Einige Patienten wurden gleichzeitig Teil des medizinischen Unterrichts.

Für den Studenten war das Wissen. Für den Patienten war es Krankheit. Beide Perspektiven gehören zur Geschichte. Das heutige Museum wurde viel später gegründet: 1928, zunächst als Nederlandsch Historisch Natuurwetenschappelijk Museum. 1991 zog es an diesen historischen Ort.

Heute umfasst die Sammlung ungefähr 126.000 Objekte, Bücher, Grafiken und Bilder. Mikroskope von Antoni van Leeuwenhoek. Christiaan Huygens' erste Pendeluhr. Willem Kolffs frühe Dialysemaschine. Einsteins Füllfederhalter. Und moderne Objekte aus Medizin und Quantentechnologie.

Die eigentliche Geschichte lautet deshalb nicht: „Hier stehen viele Erfindungen.“ Sondern: So lernten Menschen, systematisch zu zweifeln, zu messen und ihre eigenen Antworten immer wieder zu überprüfen.`,
  }),
  L027: edition({
    nl: `Kijk naar het museum. En onthoud één ding voordat je naar binnen gaat: een museum over culturen uit de hele wereld vertelt nooit alleen iets over de mensen van wie de voorwerpen afkomstig zijn. Het vertelt óók iets over degene die besloot ze te verzamelen.

Het huidige Wereldmuseum Leiden begon in 1837. Toen werd het opgericht als het 's Rijks Japansch Museum Von Siebold. De oorspronkelijke collectie bestond uit voorwerpen die arts Philipp Franz von Siebold verzamelde tijdens zijn verblijf in Japan tussen 1823 en 1830.

Zijn verzameling was eerst te zien aan Rapenburg 19. Dat gebouw is nu Japanmuseum SieboldHuis. Maar het museum bleef niet Japans. Koning Willem I stimuleerde nationale kunst- en wetenschapsverzamelingen. Geleerden verzamelden voorwerpen in onder andere China, Indonesië en Japan.

In 1864 werd de instelling omgedoopt tot het 's Rijks Ethnographisch Museum. En daar wordt het verhaal ingewikkelder. Want Nederland was in de negentiende eeuw niet zomaar een land waar nieuwsgierige wetenschappers toevallig veel reisden.

Het was een koloniale macht. Objecten kwamen op allerlei manieren in musea terecht: aankoop. schenking. handel. wetenschappelijk onderzoek. christelijke missie. toerisme. maar ook oorlog en gedwongen bezitsverlies. Het Wereldmuseum erkent tegenwoordig zelf expliciet dat een deel van de gezamenlijke collectie in de koloniale periode is geroofd.

Niet ieder object. Niet iedere collectie. Maar wel een deel. Daarom doet het museum actief herkomstonderzoek en kan dat onderzoek onderdeel worden van processen rond teruggave. Dat verandert de manier waarop je naar een object kijkt. De oude museumvraag was vaak: “Wat is dit?”

De moderne vraag moet ook zijn: Wie maakte dit? Wie gebruikte het? Wie verzamelde het? Onder welke omstandigheden vertrok het? En wie mag vandaag bepalen wat ermee gebeurt? De collectie groeide zo snel dat het museum steeds ruimte tekortkwam.

In de jaren dertig kreeg het uiteindelijk het voormalige Academisch Ziekenhuis bij de Steenstraat. Door de economische crisis duurde het tot 1937 voordat het gebouw hier voor publiek openging. Ook oorlog kwam letterlijk tot aan het museum.

Belangrijke objecten waren al in veiligheid gebracht. Op 11 december 1944 werd het terrein gebombardeerd. Een bom trof het gebouw en veroorzaakte grote glasschade. Generaties Leidenaren kenden deze plek daarna vooral als: Museum Volkenkunde.

Sinds 4 oktober 2023 heet de instelling: Wereldmuseum Leiden. Die verandering is meer dan een nieuw logo. Het museum zegt zelf kritischer naar zijn koloniale geschiedenis te willen kijken. Loop daarom straks naar één object dat je opvalt.

En stel niet alleen de vraag: “Wat zie ik?” Vraag ook: “Hoe kwam dit in Leiden?” Dat kan het hele museum veranderen.`,
    en: `Look at the museum. Before you enter, remember one principle: a museum about cultures from around the world never tells us only about the people who created the objects. It also tells us about the people and institutions who decided to collect them.

Wereldmuseum Leiden began in 1837 as the National Japanese Museum Von Siebold. Its founding collection consisted largely of objects gathered by physician Philipp Franz von Siebold, who worked in Japan between 1823 and 1830. His collection was first displayed at Rapenburg 19.

That house is now the SieboldHuis museum. The museum soon expanded beyond Japan. King William I supported national scientific and cultural collections. Scholars were commissioned to collect material in places including China, Indonesia and Japan.

In 1864, the institution became the National Ethnographic Museum. But this history requires context. The Netherlands was not simply a country of curious nineteenth-century travellers. It was also a colonial power. Objects entered museum collections through many routes: purchase, gifts, trade, scientific research, Christian mission, tourism, but also warfare and involuntary loss of ownership.

Wereldmuseum now explicitly acknowledges that part of its wider collection was looted during the colonial period. That does not mean every object was stolen. It means provenance must be investigated object by object. The museum conducts provenance research, and that research can support restitution processes.

That changes the questions a visitor should ask. The traditional museum question was: “What is this?” But we should also ask: Who made it? Who used it? Who collected it? Under what circumstances did it leave? Who has authority over its future?

The collections expanded so dramatically that space became a constant problem. During the 1930s, the museum was allocated the former Academic Hospital near Steenstraat. Economic conditions delayed the move, but the museum finally opened here in 1937.

War also reached this site directly. Important objects had already been moved to safer storage. On 11 December 1944, bombs struck the museum grounds. One hit the building and caused extensive glass damage. For generations, Leiden residents knew the institution primarily as Museum Volkenkunde.

Since 4 October 2023, it has operated under the name Wereldmuseum Leiden. The change reflects more than branding. The organisation explicitly connects its current approach with multiple perspectives, global connections and critical examination of its colonial past.

So choose one object when you enter. Look carefully. Then ask not only: “What am I seeing?” Ask: “How did this object arrive in Leiden?” That question can transform the entire museum.`,
    de: `Betrachten Sie das Museum. Bevor Sie hineingehen, merken Sie sich einen Gedanken: Ein Museum über Kulturen aus aller Welt erzählt niemals nur von den Menschen, die seine Objekte hergestellt haben. Es erzählt auch von denjenigen, die beschlossen, diese Gegenstände zu sammeln.

Das heutige Wereldmuseum Leiden wurde 1837 als 's Rijks Japansch Museum Von Siebold gegründet. Die ursprüngliche Sammlung bestand vor allem aus Gegenständen, die der Arzt Philipp Franz von Siebold zwischen 1823 und 1830 in Japan gesammelt hatte.

Zunächst war die Sammlung am Rapenburg 19 zu sehen. Dieses Haus ist heute das SieboldHuis. Das Museum wuchs jedoch schnell über Japan hinaus. König Willem I. förderte nationale wissenschaftliche und kulturelle Sammlungen. Gelehrte sammelten unter anderem in China, Indonesien und Japan.

1864 erhielt die Einrichtung den Namen 's Rijks Ethnographisch Museum. Doch hier braucht die Geschichte Kontext. Die Niederlande waren im 19. Jahrhundert nicht nur ein Land neugieriger Reisender. Sie waren auch eine Kolonialmacht. Objekte gelangten auf unterschiedlichen Wegen in Museen: durch Kauf, Schenkung, Handel, wissenschaftliche Forschung, christliche Mission, Tourismus... aber auch durch Krieg oder unfreiwilligen Besitzverlust.

Das Wereldmuseum erklärt heute ausdrücklich, dass ein Teil der gemeinsamen Sammlung während der Kolonialzeit geraubt wurde. Das gilt nicht automatisch für jedes Objekt. Deshalb betreibt das Museum Herkunftsforschung und arbeitet an Rückgabeprozessen mit, wenn die Forschung dafür Anlass gibt.

Dadurch verändert sich die Frage an ein Objekt. Nicht nur: „Was ist das?“ Sondern auch: Wer hat es hergestellt? Wer benutzte es? Wer sammelte es? Unter welchen Umständen verließ es seinen Herkunftsort? Wer darf heute über seine Zukunft entscheiden?

Die Sammlung wurde immer größer. In den 1930er Jahren erhielt das Museum das ehemalige Akademische Krankenhaus an der Steenstraat. Wegen der Wirtschaftskrise konnte es dort erst 1937 für das Publikum öffnen. Auch der Krieg erreichte diesen Ort.

Wichtige Objekte waren ausgelagert worden. Am 11. Dezember 1944 trafen Bomben das Museumsgelände. Ein Treffer beschädigte das Gebäude schwer und zerstörte viel Glas. Viele Leidener kannten das Museum später als Museum Volkenkunde. Seit 4. Oktober 2023 heißt es Wereldmuseum Leiden.

Wählen Sie bei Ihrem Besuch ein Objekt aus. Und fragen Sie nicht nur: „Was sehe ich?“ Sondern: „Wie kam dieses Objekt nach Leiden?“`,
  }),
  L028: edition({
    nl: `Kijk naar dit grachtenhuis. Op het eerste gezicht lijkt het een typisch stukje Leiden: baksteen, hoge ramen, een statige gevel aan het Rapenburg. Maar achter deze Nederlandse gevel ligt een verhaal dat duizenden kilometers verderop begon... in Japan.

En dat verhaal draait om één man die tegelijkertijd arts, verzamelaar, wetenschapper, botanicus en tussenpersoon tussen twee werelden was: Philipp Franz von Siebold.

In 1823 werd Siebold als arts in Nederlandse dienst naar Deshima gestuurd, het kunstmatige eiland bij Nagasaki waar Nederlanders onder strenge voorwaarden handel mochten drijven met Japan. Japan beperkte in die periode het buitenlandse contact sterk; Europeanen konden zich niet vrij door het land bewegen. Siebold kreeg als arts echter meer bewegingsruimte dan de meeste andere Europeanen.

Hij onderzocht patiënten. Hij sprak met Japanse artsen en geleerden. Hij bestudeerde planten en dieren. En hij verzamelde. Heel veel. Prenten. Keramiek. Lakwerk. Kleding. Munten. Kaarten. Geprepareerde dieren. Planten. Fossielen. Dagelijkse gebruiksvoorwerpen.

Wat nu over verschillende Leidse musea en instellingen verspreid ligt, begon voor een belangrijk deel tijdens zijn verblijf in Japan tussen 1823 en 1829. Maar het verhaal is niet alleen een eenvoudig succesverhaal over culturele uitwisseling.

Siebold werkte in een wereld met strenge politieke grenzen. En juist kaarten brachten hem in grote problemen. Tijdens een reis naar Edo — het huidige Tokio — kreeg hij kaarten van Japan in handen. Het bezit en vooral de uitvoer daarvan was streng verboden.

Toen Japanse autoriteiten de kaarten ontdekten, werd Siebold verdacht van spionage en hoogverraad. Na huisarrest en onderzoek werd hij in 1829 uit Japan verbannen. Hij moest vertrekken. Maar zijn Japanse partner Kusumoto Taki, ook Sonogi genoemd, bleef achter.

Net als hun jonge dochter Kusumoto Ine. Ine zou later zelf beroemd worden als pionier in de westerse geneeskunde in Japan en wordt door het SieboldHuis beschreven als de eerste vrouwelijke arts in Japan binnen die traditie. Dat persoonlijke verhaal is belangrijk.

Want het voorkomt dat Siebold alleen een stoere Europese ontdekkingsreiziger wordt. Zijn vertrek had menselijke gevolgen. Een familie werd uit elkaar gehaald. Brieven moesten continenten over. En kennisuitwisseling vond plaats binnen ongelijke politieke en sociale verhoudingen.

Na zijn vertrek vestigde Siebold zich uiteindelijk in Leiden. Vanaf 1831 stelde hij delen van zijn Japanse verzameling open voor bezoekers. Hij gebruikte het pand aan Rapenburg 19 om zijn collectie te presenteren, al woonde hij niet voortdurend in dit huis.

Kijk daarom nog eens naar de gevel. Dit was niet simpelweg het huis van een verzamelaar. Dit was één van de plekken waar Europese bezoekers in de negentiende eeuw een beeld van Japan begonnen te vormen. Maar dat beeld werd gefilterd. Door wat Siebold kon zien.

Door wat hij kon verzamelen. Door wat Japanse informanten hem vertelden. Door wat Europese wetenschappers belangrijk vonden. En door machtsverhoudingen die wij vandaag opnieuw moeten onderzoeken. Het huidige Japanmuseum SieboldHuis opende hier in 2005.

De vaste collectie brengt objecten terug naar de plek waar Siebold ooit zelf Japanse voorwerpen tentoonstelde. De objecten komen tegenwoordig uit de collecties van Naturalis, Wereldmuseum Leiden en Universiteit Leiden. De sporen van die verzameling zijn over de hele stad verspreid.

Wereldmuseum. Naturalis. De Universiteit Leiden. De Hortus. Ze zijn allemaal verbonden met één enorme verzameldrift. Loop straks door de kamers. Kijk niet alleen naar het mooiste object. Vraag jezelf bij één voorwerp af: wie maakte dit?

wie gaf het aan Siebold? waarom nam hij juist dit mee? En: welk beeld van Japan ontstond hierdoor in Europa? Want verzamelen is nooit alleen meenemen. Verzamelen bepaalt ook... wat later wordt herinnerd.`,
    en: `Look at this canal house. From the street, it appears unmistakably Dutch: brick, tall windows, a stately façade on Leiden's Rapenburg. Yet much of the story inside began thousands of kilometres away... in Japan. At its centre is Philipp Franz von Siebold: physician, naturalist, collector, botanist, and one of the most important nineteenth-century intermediaries between Japan and the Netherlands.

In 1823, Siebold arrived in Japan as a physician in Dutch service. He was stationed at Deshima, the artificial island in Nagasaki used by Dutch traders under Japan's tightly controlled system of foreign contact. Most Europeans had extremely limited freedom of movement.

Siebold's role as a doctor, however, gave him unusual opportunities to meet Japanese physicians, scholars and patients beyond the trading post. He examined patients. Exchanged medical knowledge. Studied plants and animals. And collected an extraordinary range of material.

Prints. Ceramics. Lacquerware. Clothing. Coins. Maps. Plants. Animals. Fossils. Everyday objects. Much of the historic Siebold material now dispersed across Leiden was collected in Japan between 1823 and 1829. But this is not simply a cheerful story of international exchange.

Japan tightly controlled geographic and military information. During a journey to Edo — present-day Tokyo — Siebold obtained detailed maps of Japan. Possession and export of such maps were prohibited. When Japanese authorities discovered them, Siebold was accused of espionage and high treason.

After investigation and house arrest, he was expelled from Japan in 1829. His departure also had a personal cost. His Japanese partner, Kusumoto Taki, remained in Nagasaki. So did their daughter Kusumoto Ine. Ine later became a pioneering practitioner of Western medicine and is described by the museum as Japan's first female physician in that medical tradition.

That family story matters. It prevents Siebold from becoming merely a European explorer collecting knowledge in an unfamiliar country. Knowledge exchange had personal consequences. Political restrictions separated a family. Letters had to cross vast distances.

And the relationships involved were shaped by the social inequalities of their time. After leaving Japan, Siebold eventually settled in Leiden. From 1831, parts of his Japanese collection were opened to the public. Rapenburg 19 became one of the places where he displayed Japanese objects to European visitors.

That makes this house historically significant. Nineteenth-century Europeans did not encounter “Japan itself” here. They encountered a Japan mediated through Siebold's selection. Through Japanese collaborators. Through scientific categories.

Through objects that had been chosen, transported and interpreted. The modern Japan Museum SieboldHuis opened here in 2005. Today, the permanent displays bring Siebold objects back into the same building where his collection was once shown.

The objects are drawn from Naturalis, Wereldmuseum Leiden and Leiden University collections. So when you explore the rooms, do not simply ask: “What is the most beautiful object?” Choose one object and ask: Who made it? How did Siebold acquire it?

Why did he decide to preserve it? What did European visitors learn from it? And what did they not learn? Because collecting does more than preserve the past. It also shapes the version of the past that survives.`,
    de: `Betrachten Sie dieses Grachtenhaus. Von außen wirkt es typisch niederländisch: Backstein, hohe Fenster, eine repräsentative Fassade am Rapenburg. Doch die Geschichte im Inneren begann Tausende Kilometer entfernt... in Japan. Im Mittelpunkt steht Philipp Franz von Siebold: Arzt, Naturforscher, Botaniker, Sammler und Vermittler zwischen Japan und Europa.

1823 kam Siebold als Arzt in niederländischen Diensten nach Japan. Er wurde auf Deshima bei Nagasaki stationiert, jener künstlichen Insel, über die der niederländische Handel unter strengen japanischen Regeln abgewickelt wurde. Die Bewegungsfreiheit europäischer Händler war stark eingeschränkt.

Als Arzt erhielt Siebold jedoch vergleichsweise viele Möglichkeiten, japanische Ärzte, Gelehrte und Patienten kennenzulernen. Er behandelte Patienten. Tauschte medizinisches Wissen aus. Untersuchte Pflanzen und Tiere. Und sammelte enorme Mengen an Gegenständen.

Holzschnitte. Keramik. Lackarbeiten. Kleidung. Münzen. Karten. Pflanzen. Tiere. Fossilien. Alltagsgegenstände. Ein großer Teil der historischen Siebold-Sammlung entstand zwischen 1823 und 1829. Doch diese Geschichte war keineswegs konfliktfrei.

Japan kontrollierte geographische Informationen streng. Während einer Reise nach Edo, dem heutigen Tokio, gelangte Siebold in den Besitz japanischer Landkarten. Ihr Besitz beziehungsweise ihre Ausfuhr war verboten. Als die Behörden die Karten entdeckten, wurde Siebold der Spionage und des Hochverrats verdächtigt.

Nach Hausarrest und Untersuchungen wurde er 1829 aus Japan ausgewiesen. Seine japanische Partnerin Kusumoto Taki blieb zurück. Ebenso ihre gemeinsame Tochter Kusumoto Ine. Ine wurde später zu einer Pionierin westlicher Medizin in Japan und wird vom Museum als erste japanische Ärztin dieser medizinischen Tradition beschrieben.

Damit wird aus einer Geschichte wissenschaftlichen Erfolgs auch eine Familiengeschichte. Politische Grenzen trennten Menschen. Briefe mussten über große Entfernungen reisen. Wissensaustausch fand innerhalb sozialer Ungleichheiten statt.

Nach seiner Rückkehr nach Europa ließ Siebold sich in Leiden nieder. Ab 1831 machte er Teile seiner Japan-Sammlung öffentlich zugänglich. Das Haus Rapenburg 19 nutzte er zur Präsentation seiner Sammlung, auch wenn er dort nicht ständig wohnte.

Das heutige Japanmuseum SieboldHuis wurde 2005 eröffnet. Hier werden historische Objekte aus den Sammlungen von Naturalis, Wereldmuseum Leiden und der Universität Leiden wieder an einem Ort zusammengeführt, an dem Siebold selbst bereits japanische Objekte präsentierte.

Wählen Sie im Museum einen Gegenstand aus. Und fragen Sie nicht nur: „Was ist das?“ Fragen Sie: Wer stellte es her? Wie kam Siebold daran? Warum hielt er es für wichtig? Welches Bild von Japan entstand dadurch in Europa? Denn eine Sammlung bewahrt nicht einfach Vergangenheit. Sie entscheidet mit... welche Vergangenheit sichtbar bleibt.`,
  }),
  L029: edition({
    nl: `Ga voor Trix staan. Niet te dichtbij. Loop eerst een paar meter achteruit. Kijk naar de schedel. De ribben. De enorme achterpoten. En besef vervolgens: dit zijn niet zomaar botten die iemand honderd jaar geleden in een kast heeft gelegd.

Een team van Naturalis groef dit skelet pas in 2013 op... in Montana, Verenigde Staten. De opgraving duurde van 30 augustus tot 8 september. En wat uit de grond kwam was uitzonderlijk. Ongeveer 80 procent van het oorspronkelijke botvolume van een Tyrannosaurus rex was bewaard gebleven.

Het skelet behoort daarmee volgens Naturalis tot de internationale top van T. rex-vondsten. Naturalis noemt haar: Trix. Ze was ongeveer twaalf meter lang. Haar schedel alleen al meet anderhalve meter. Ze was naar schatting minstens dertig jaar oud toen ze stierf — uitzonderlijk oud voor een T. rex.

Naturalis identificeert het dier als een vrouwtje. En haar botten zijn geen decoratie. Ze zijn data. Onderzoekers kunnen letsel zien. Slijtage. Breuken. Genezing. De manier waarop spieren aan botten vastzaten. De vorm van tanden. Zo kan een dier dat ongeveer 66 tot 67 miljoen jaar geleden leefde alsnog informatie geven over zijn leven.

Maar Naturalis begon natuurlijk niet met Trix. Het instituut is veel ouder. In 1820 richtte koning Willem I het Rijksmuseum van Natuurlijke Historie op. De eerste directeur was Coenraad Jacob Temminck. Daarmee begon de institutionele lijn die uiteindelijk Naturalis werd.

Wat ooit uit natuurhistorische verzamelingen bestond, groeide in ruim tweehonderd jaar uit tot één van de grootste natuurhistorische collecties ter wereld. Naturalis spreekt tegenwoordig over meer dan 45 miljoen objecten: planten, dieren, fossielen, gesteenten en andere natuurhistorische specimens.

Maar het merkwaardige is: bijna alles daarvan zie je nooit in de museumzaal. De meeste objecten liggen in depots. Waarom bewaren wetenschappers miljoenen vliegen... schelpen... gedroogde planten... botjes... of potten met dieren op alcohol?

Omdat een verzameling een soort tijdmachine is. Een vogel die in 1870 werd verzameld bevat informatie over de natuur van 1870. Een plant uit Indonesië kan later opnieuw worden onderzocht met DNA-technieken die de verzamelaar zelf nooit heeft gekend.

Een insect kan aantonen dat een soort ooit ergens voorkwam waar hij nu verdwenen is. De collectie verandert dus niet... maar de vragen die wetenschappers eraan stellen wel. En dat is waarom Naturalis meer is dan een dinosaurusmuseum. Het is tegelijk: museum, onderzoeksinstituut, collectiedepot en databank voor biodiversiteit.

Sinds de opening van het vernieuwde gebouw in 2019 zijn museum, onderzoek en collectiebeheer veel sterker onder één dak samengebracht. Het gebouw is ontworpen door Neutelings Riedijk Architecten. Kijk daarom na Trix ook eens naar het gebouw zelf.

Achter muren waar bezoekers nooit komen... staan miljoenen specimens. Trix is de beroemdste. Maar wetenschappelijk gezien kan een minuscuul vliegje in een la... op een dag net zo belangrijk blijken.`,
    en: `Stand in front of Trix. Then move back a few metres. Look at the skull. The ribs. The massive hind legs. Now remember: this is not a fossil discovered by a nineteenth-century explorer and forgotten in a cabinet. A Naturalis team excavated this skeleton only in 2013... in Montana, United States.

The excavation ran from 30 August to 8 September. What emerged was exceptional. Approximately 80 percent of the original bone volume is represented, placing the fossil among the world's most complete Tyrannosaurus rex skeletons. Naturalis calls her: Trix.

She was around twelve metres long. Her skull measures roughly one and a half metres. Researchers estimate she was at least thirty years old when she died — remarkably old for a T. rex. Naturalis identifies the animal as female. But these bones are not museum decoration.

They are scientific data. Researchers can study injuries. Healing. Wear. Muscle attachments. Teeth. The skeleton preserves evidence from an animal that lived around 66–67 million years ago. Naturalis itself is much older than Trix. In 1820, King William I founded the National Museum of Natural History.

Its first director was Coenraad Jacob Temminck. That institution forms the historical foundation of modern Naturalis. Over more than two centuries, the collection expanded dramatically. Naturalis now reports a collection of more than 45 million natural-history objects.

Plants. Animals. Fossils. Rocks. Insects. Specimens in alcohol. Objects collected centuries apart and across the world. Only a tiny fraction can ever be displayed. Most are stored behind the scenes. Why preserve millions of apparently ordinary specimens?

Because a scientific collection is a form of time machine. A bird collected in 1870 contains evidence of the natural world of 1870. A dried plant collected before DNA analysis existed can now be studied with molecular techniques its original collector could never have imagined.

An insect specimen may prove that a species once lived somewhere from which it has since disappeared. The object remains the same. The scientific questions change. That is why Naturalis is more than a dinosaur museum. It is simultaneously: a museum, a research institute, a national collection and a biodiversity data centre.

Since the opening of the renewed building in 2019, these activities have been brought together under one roof. The building was designed by Neutelings Riedijk Architects. So after you have seen Trix, look at the building itself. Somewhere behind those public galleries are millions of specimens most visitors will never see.

Trix is the celebrity. But one day... a tiny fly stored in a drawer may answer a scientific question nobody has thought to ask yet.`,
    de: `Stellen Sie sich vor Trix. Gehen Sie anschließend einige Meter zurück. Betrachten Sie den Schädel. Die Rippen. Die mächtigen Hinterbeine. Und bedenken Sie: Dieses Skelett wurde nicht vor zweihundert Jahren entdeckt. Ein Team von Naturalis grub es erst 2013 in Montana in den Vereinigten Staaten aus.

Die Ausgrabung dauerte vom 30. August bis 8. September. Der Fund war außergewöhnlich. Etwa 80 Prozent des ursprünglichen Knochenvolumens sind erhalten. Damit gehört Trix laut Naturalis international zu den vollständigsten bekannten Tyrannosaurus-rex-Skeletten.

Naturalis nennt das Tier: Trix. Etwa zwölf Meter lang. Ein Schädel von rund eineinhalb Metern. Mindestens dreißig Jahre alt, als sie starb. Für einen T. rex war das ein bemerkenswert hohes Alter. Naturalis interpretiert Trix als weibliches Tier.

Doch diese Knochen sind kein dekoratives Museumsskelett. Sie sind wissenschaftliche Daten. Verletzungen. Heilungsspuren. Abnutzung. Zähne. Muskelansätze. Ein Körper, der noch nach ungefähr 66 bis 67 Millionen Jahren Informationen liefert.

Naturalis selbst ist wesentlich älter als Trix. 1820 gründete König Willem I. das Rijksmuseum van Natuurlijke Historie. Erster Direktor wurde Coenraad Jacob Temminck. Aus diesen historischen Naturkundesammlungen entwickelte sich das heutige Naturalis.

Die Sammlung umfasst inzwischen mehr als 45 Millionen Objekte aus der Natur. Pflanzen. Tiere. Fossilien. Gesteine. Insekten. Nur ein winziger Teil davon wird ausgestellt. Der Rest dient vor allem Forschung. Warum bewahrt man Millionen scheinbar gewöhnlicher Exemplare auf?

Weil wissenschaftliche Sammlungen Zeit speichern. Ein Vogel aus dem Jahr 1870 dokumentiert die Natur von 1870. Eine getrocknete Pflanze kann heute mit DNA-Methoden untersucht werden, die ihr Sammler niemals kannte. Ein Insekt kann beweisen, dass eine Art früher in einem Gebiet vorkam, aus dem sie heute verschwunden ist.

Das Objekt bleibt gleich. Die wissenschaftlichen Fragen ändern sich. Seit 2019 sind Museum, Sammlung und Forschung im erneuerten Gebäudekomplex besonders eng miteinander verbunden. Entworfen wurde das Gebäude von Neutelings Riedijk Architecten.

Trix ist der Star. Doch wissenschaftlich kann eines Tages auch ein winziges Insekt in einer Schublade... eine völlig neue Geschichte erzählen.`,
  }),
  L030: edition({
    nl: `Kijk eerst naar de Pieterskerk. En dan naar het veel kleinere huis ernaast. Dat verschil in schaal is eigenlijk perfect. Want het grote verhaal van de Pilgrims kennen veel mensen al: Engeland. Religieuze vervolging. Leiden. De Mayflower.

Amerika. Plymouth. Een verhaal dat later bijna mythische proporties kreeg. Maar in dit museum gaat het juist om iets veel kleiners. Hoe leefden deze mensen eigenlijk van dag tot dag? De Engelse separatisten kwamen in 1609 naar Leiden. Ze zouden hier bijna twaalf jaar wonen.

Niet als toeristen. Niet als tijdelijke bezoekers. Ze moesten werken. Huur betalen. Kinderen opvoeden. Trouwen. Ziek worden. Buren krijgen. De stad leren kennen. Veel Pilgrims woonden in de omgeving van de Pieterskerk. Ze werkten volgens de huidige museuminformatie onder andere als: wevers, drukkers, tabaksverkopers en hoedenmakers.

Hun predikant John Robinson woonde en predikte vlak bij deze kerk en werd na zijn dood in 1625 bij de Pieterskerk begraven. Daarom is deze nieuwe locatie eigenlijk bijzonder logisch. Het museum zat vroeger elders. In 1997 opende de Amerikaanse historicus Jeremy Bangs het Leiden American Pilgrim Museum aan de Beschuitsteeg.

Dat oorspronkelijke museum zat in een uitzonderlijk oud Leids woonhuis van rond 1370. Bangs had jarenlang archiefonderzoek gedaan naar de Pilgrims. Zijn idee was niet om nog een groot monumentaal museum te bouwen. Hij wilde bezoekers dicht bij voorwerpen brengen die iets vertellen over de wereld waarin de Pilgrims werkelijk leefden.

Kaarten. Prenten. Boeken. Meubels. Gebruiksvoorwerpen. Geen Hollywood-versie van de Mayflower... maar een tafel. Een stoel. Een kaart. Een boek. Voorwerpen die de zeventiende eeuw bijna op menselijke schaal terugbrengen. Na 27 jaar moest het oude museum sluiten.

Sinds 2025 zit de collectie hier, in de voormalige kosterswoning van de Pieterskerk. Want je staat nu letterlijk bij de kerk die een centrale plek had in het Leidse hoofdstuk van hun geschiedenis. Een deel van de Pilgrims vertrok in 1620 uit Leiden.

Ze stapten niet hier rechtstreeks op de Mayflower. Vanuit Leiden reisden ze naar Delfshaven. Daar gingen ze aan boord van de Speedwell. Na problemen met dat schip kwam een deel van de groep uiteindelijk in Engeland terecht op de Mayflower, die vanuit Plymouth de Atlantische Oceaan overstak.

Dat detail is belangrijk. De echte geschiedenis is ingewikkelder dan de beroemde samenvatting. En precies daarom is dit museum waardevol. Het maakt de Pilgrims weer mensen. Geen standbeelden. Geen nationale symbolen. Mensen die een kamer moesten verwarmen.

Werk zochten. Kinderen hadden. Van geloof verschilden. Besloten te vertrekken. En niet allemaal dezelfde keuzes maakten. Ga straks naar binnen. Kies één oud voorwerp. En vraag jezelf niet af: “Is dit beroemd?” Vraag: “Wat vertelt dit over een gewone dag in Leiden rond 1615?”

Want soms vertelt een kleine kamer... meer over geschiedenis dan een groot monument.`,
    en: `First look at the Pieterskerk. Then look at the much smaller building beside it. That difference in scale is appropriate. The Pilgrims' story later became enormous. England. Religious persecution. Leiden. The Mayflower. Plymouth Colony.

American national memory. But this museum asks a much smaller and more human question: What did these people actually do every day? The English Separatists arrived in Leiden in 1609 and lived here for almost twelve years. They were not tourists.

They needed jobs. Homes. Food. Neighbours. Schools for their children. They married, worked and became part of an urban community. Many lived in the neighbourhood of the Pieterskerk. Current museum information describes Pilgrims working as weavers, printers, tobacco sellers and hat makers.

Their minister John Robinson was closely associated with this neighbourhood and was buried near the Pieterskerk after his death in 1625. That makes the museum's new location particularly appropriate. The institution itself was founded much later.

In 1997, American historian Jeremy Bangs opened the Leiden American Pilgrim Museum at Beschuitsteeg. The original museum occupied part of a remarkable medieval house dating from around 1370. Bangs had spent years researching archival evidence about the Pilgrims in Leiden.

His museum became known for its intimate scale. Historic maps. Prints. Books. Furniture. Domestic objects. The point was not to recreate a cinematic Mayflower adventure. It was to make the material world of seventeenth-century life tangible.

After 27 years, that original location closed in December 2024. The museum reopened in October 2025 in the former sexton's house beside the Pieterskerk. The move makes the museum even more closely connected to the geography of the Pilgrim story.

In 1620, part of the Leiden congregation decided to leave. But they did not simply board the Mayflower in Leiden. They travelled to Delfshaven and departed aboard the Speedwell. After problems with that vessel, the Atlantic crossing was eventually made from England aboard the Mayflower.

That detail matters because famous history often becomes compressed. Reality is usually more complicated. And this museum is strongest when it resists compression. The Pilgrims were not yet American symbols while living here. They were immigrants in a Dutch city.

Workers. Parents. Neighbours. Believers. People making uncertain decisions about their future. Inside, choose one ordinary object. Do not ask: “Is this famous?” Ask: “What can this tell me about an ordinary day in Leiden around 1615?” Sometimes a small room can make the past feel much closer than a monumental building ever could.`,
    de: `Schauen Sie zunächst auf die Pieterskerk. Und dann auf das wesentlich kleinere Gebäude daneben. Dieser Größenunterschied passt erstaunlich gut. Die Geschichte der Pilgrims wurde später sehr groß. England. Religiöse Verfolgung. Leiden. Mayflower.

Plymouth. Amerikanische Erinnerungskultur. Das Museum stellt jedoch eine viel kleinere Frage: Wie sah der Alltag dieser Menschen eigentlich aus? Die englischen Separatisten kamen 1609 nach Leiden. Fast zwölf Jahre lebten sie hier. Nicht als Touristen.

Sie mussten arbeiten. Miete bezahlen. Kinder versorgen. Nachbarn haben. Teil einer niederländischen Stadt werden. Viele Pilgrims lebten in der Umgebung der Pieterskerk. Die heutige Museumserklärung nennt unter anderem Weber, Drucker, Tabakhändler und Hutmacher.

Ihr Prediger John Robinson war eng mit diesem Viertel verbunden und wurde nach seinem Tod 1625 bei der Pieterskerk bestattet. Das Museum selbst entstand erst viel später. 1997 gründete der amerikanische Historiker Jeremy Bangs das Leiden American Pilgrim Museum.

Es befand sich zunächst in einem mittelalterlichen Haus an der Beschuitsteeg, das ungefähr um 1370 gebaut worden war. Bangs hatte jahrelang die Leidener Archive untersucht. Sein Museum war bewusst klein. Historische Karten. Stiche. Bücher.

Möbel. Alltagsobjekte. Keine dramatische Filmversion der Mayflower. Sondern die materielle Welt gewöhnlicher Menschen des 17. Jahrhunderts. Ende 2024 musste das Museum den alten Standort verlassen. Im Oktober 2025 eröffnete es neu in der ehemaligen Küsterwohnung direkt neben der Pieterskerk.

Damit befindet sich das Museum heute sogar näher am Kern der historischen Pilgrim-Geographie. 1620 verließ ein Teil der Gemeinde Leiden. Doch die berühmte Mayflower lag nicht hier. Die Gruppe reiste zunächst nach Delfshaven und fuhr mit der Speedwell ab.

Erst nach Problemen mit diesem Schiff kam es schließlich zur Atlantiküberfahrt auf der Mayflower von England aus. Solche Details sind wichtig. Berühmte Geschichten werden gern vereinfacht. Das Museum macht sie wieder menschlich. Wählen Sie einen unscheinbaren Gegenstand aus.

Fragen Sie nicht: „Ist er berühmt?“ Fragen Sie: „Was erzählt er über einen gewöhnlichen Tag in Leiden um 1615?“`,
  }),
  L031: edition({
    nl: `Kijk naar dit huis. Niet naar Amsterdam. Niet naar De Nachtwacht. Niet naar de beroemde, rijke Rembrandt van later. Hier gaat het om een jongen uit Leiden die nog moest leren hoe verf zich gedraagt. Hoe je een hand tekent. Hoe je een lichaam laat bewegen.

Hoe je met licht een verhaal spannender maakt. Rembrandt was nog geen meester toen hij hier kwam. Hij was leerling. Aan het begin van de jaren 1620 ging hij in de leer bij de Leidse schilder Jacob Isaacsz. van Swanenburg. Museum De Lakenhal dateert die opleiding ongeveer tussen 1620 en 1623; het Rijksmuseum gebruikt doorgaans 1621–1623. Rond 1622 huurde Van Swanenburg het huis aan Langebrug 89 en had hier zijn atelier en lesruimte.

Dat is belangrijk. Want kunstenaars werden niet alleen kunstenaar door inspiratie. Schilderen was een vak. Je moest leren hoe je pigmenten voorbereidt. Hoe je verf opbouwt. Hoe perspectief werkt. Hoe je figuren ordent. Hoe je een Bijbels of historisch verhaal zo schildert dat de kijker begrijpt wat er gebeurt.

Van Swanenburg had bovendien zelf jaren in Italië gewerkt. Rembrandt kreeg dus les van iemand die een veel bredere Europese beeldcultuur kende dan alleen Leiden. Maar wees voorzichtig met het romantische beeld. We weten niet dat Rembrandt hier iedere dag precies op dezelfde vloer stond die je nu ziet.

Een historisch huis verandert. Muren worden aangepast. Interieurs vernieuwd. De huidige locatie is authentiek als historische plek van Van Swanenburgs atelier en Rembrandts leertijd, maar geen bevroren kamer uit 1622. En Rembrandts opleiding stopte hier ook niet.

Na Van Swanenburg ging hij korte tijd naar Amsterdam om te leren bij Pieter Lastman, een schilder die beroemd was om grote historische en Bijbelse scènes. Rond 1624 keerde Rembrandt terug naar Leiden. Daar begon hij zelf te werken, in dezelfde jonge kunstenaarswereld als Jan Lievens.

Dan gaat het ineens snel. Rond 1624 schildert hij werken zoals De Brillenverkoper, dat je in Museum De Lakenhal kunt tegenkomen en dat daar als zijn vroegst bekende schilderij wordt gepresenteerd. Een paar jaar later krijgt hij zelf leerlingen.

In 1628 wordt Gerard Dou zijn leerling. De leerling begint meester te worden. De Young Rembrandt Studio gebruikt deze plek tegenwoordig om dat beginstadium zichtbaar te maken. Geen zaal vol originele Rembrandts. Maar een korte audiovisuele ervaring over zijn Leidse jaren, zijn leermeesters en de mensen die zijn ontwikkeling bepaalden. De huidige presentatie duurt ongeveer zeven minuten.

Kijk daarom nog één keer naar dit huis. De interessante vraag is niet: “Schilderde Rembrandt hier al meesterwerken?” Waarschijnlijk niet. De interessante vraag is: “Welke fouten moest hij hier eerst leren maken?” Want iedere beroemde kunstenaar heeft een periode gehad waarin niemand nog wist... hoe beroemd hij zou worden.`,
    en: `Look at this house. Forget Amsterdam for a moment. Forget The Night Watch. Forget the internationally famous Rembrandt. The person who came here was not yet a master. He was a student. A teenager or very young man who still had to learn how paint behaved.

How a human figure could be constructed. How perspective worked. How light could turn a painted scene into drama. In the early 1620s, Rembrandt trained with the Leiden painter Jacob Isaacsz. van Swanenburg. Museum De Lakenhal places the apprenticeship around 1620–1623, while the Rijksmuseum generally gives 1621–1623. Around 1622, Van Swanenburg rented this house at Langebrug 89 and used it as his studio and teaching space.

Painting was not simply a matter of inspiration. It was a profession. An apprentice had to understand materials. Pigments. Drawing. Composition. Perspective. The construction of bodies. The visual language needed to make a biblical or historical scene understandable.

Van Swanenburg had spent many years working in Italy before returning to Leiden, so Rembrandt's first professional teacher brought with him experience of a much broader European artistic world. But avoid turning the room into mythology.

This is an authentic historical location associated with Van Swanenburg's studio and Rembrandt's apprenticeship. That does not mean every wall, floorboard or piece of furniture is frozen exactly as Rembrandt experienced it. Historic buildings change.

The value lies in the place. Rembrandt's education also continued elsewhere. After Van Swanenburg, he spent a shorter period in Amsterdam with Pieter Lastman, a highly regarded painter of dramatic history scenes. By around 1624, Rembrandt was back in Leiden, developing his own career in the same extraordinary artistic environment as the young Jan Lievens.

His progress was rapid. Works from around 1624 include The Spectacles Seller, now in Museum De Lakenhal and presented there as his earliest known painting. Only a few years later, Rembrandt had pupils of his own. In 1628, Gerard Dou became his student.

The learner was becoming the teacher. Today's Young Rembrandt Studio does not pretend to be a gallery filled with original Rembrandt paintings. Instead, it uses a short audiovisual projection to introduce his Leiden years, his teachers and the people around him.

The current experience lasts about seven minutes. So look at the house once more. The most interesting question is not: “Did Rembrandt create masterpieces here?” The better question is: “What did he still have to learn?” Every celebrated artist once stood at the beginning... before anyone knew what would come next.`,
    de: `Betrachten Sie dieses Haus. Vergessen Sie für einen Moment Amsterdam. Vergessen Sie die Nachtwache. Vergessen Sie den weltberühmten Rembrandt. Der junge Mann, der hier Unterricht erhielt, war noch kein Meister. Er war Schüler. Er musste lernen, wie Farbe funktioniert.

Wie man eine Hand zeichnet. Wie ein Körper glaubwürdig wirkt. Wie Perspektive entsteht. Wie Licht eine Geschichte dramatischer machen kann.

Zu Beginn der 1620er Jahre ging Rembrandt beim Leidener Maler Jacob Isaacsz. van Swanenburg in die Lehre. Museum De Lakenhal datiert diese Ausbildung ungefähr auf 1620–1623, das Rijksmuseum meist auf 1621–1623. Um 1622 mietete Van Swanenburg das Haus Langebrug 89 und richtete hier Atelier und Unterrichtsraum ein.

Malen war nicht einfach Inspiration. Es war ein Handwerk. Ein Schüler musste Materialien kennenlernen. Pigmente. Zeichnung. Komposition. Perspektive. Körperdarstellung. Und die Fähigkeit, eine religiöse oder historische Geschichte in Bildern verständlich zu machen.

Van Swanenburg hatte selbst viele Jahre in Italien gearbeitet. Rembrandts erster Lehrer brachte deshalb Erfahrungen aus einer wesentlich größeren europäischen Kunstwelt nach Leiden. Aber die Geschichte darf nicht romantisiert werden. Dieser Ort ist historisch mit Van Swanenburgs Atelier und Rembrandts Ausbildung verbunden.

Das bedeutet nicht, dass jeder Boden, jede Wand und jedes Möbelstück seit 1622 unverändert geblieben ist. Historische Häuser verändern sich. Authentisch ist vor allem der Ort. Nach seiner Ausbildung bei Van Swanenburg lernte Rembrandt außerdem kurz bei Pieter Lastman in Amsterdam.

Lastman war für große, dramatische Historienbilder bekannt. Um 1624 kehrte Rembrandt nach Leiden zurück und begann seine eigene Laufbahn — in derselben ungewöhnlich kreativen Stadt wie der junge Jan Lievens. Die Entwicklung ging schnell.

Um 1624 entstand unter anderem der Brillenverkäufer, der heute im Museum De Lakenhal als Rembrandts frühestes bekanntes Gemälde präsentiert wird. Nur wenige Jahre später hatte Rembrandt bereits eigene Schüler. 1628 wurde Gerard Dou sein Schüler.

Aus dem Lernenden wurde selbst ein Lehrer. Die heutige Young Rembrandt Studio zeigt keine große Sammlung originaler Gemälde. Stattdessen erzählt eine kurze audiovisuelle Präsentation von seinen Leidener Jahren, seinen Lehrmeistern und seinem frühen Umfeld.

Die aktuelle Projektion dauert ungefähr sieben Minuten. Schauen Sie deshalb noch einmal auf das Haus. Die wichtigste Frage lautet nicht: „Welches Meisterwerk entstand hier?“ Sondern: „Was musste Rembrandt hier erst lernen, bevor er Rembrandt wurde?“`,
  }),
  L032: edition({
    nl: `Kijk naar de koepels. Ze lijken bijna gemaakt voor één romantisch beeld: een astronoom... midden in de nacht... één oog tegen een telescoop... en boven hem een perfecte sterrenhemel. Maar de echte geschiedenis van de Leidse Sterrewacht is interessanter.

Want dit gebouw is niet uit 1633. De instelling is uit 1633. Het monument waar je nu naar kijkt kwam pas ruim twee eeuwen later. In 1633 richtte de Universiteit Leiden haar eerste observatorium in op het dak van het Academiegebouw aan het Rapenburg.

Daar werd onder andere een astronomisch quadrant van de geleerde Willebrord Snellius geplaatst. Door dat vroege begin geldt Leiden als het oudste nog bestaande universitaire observatorium ter wereld. Maar na twee eeuwen voldeed die oude sterrenwacht nauwelijks meer.

Toen kwam Frederik Kaiser. In 1837 werd hij directeur. Hij wilde van Leiden geen universiteit maken die af en toe naar de sterren keek. Hij wilde een modern onderzoeksinstituut dat zich kon meten met de beste sterrenwachten van Europa. Kaiser keek daarvoor naar een beroemd voorbeeld: de keizerlijke sterrenwacht van Pulkovo, bij Sint-Petersburg.

De Nederlandse architect Henri Camp vertaalde Kaisers plannen uiteindelijk naar een nieuw observatorium. De bouw begon in 1858. In 1860 was het hoofdgebouw gereed. In 1861, nadat belangrijke instrumenten waren geplaatst, werd de sterrenwacht officieel in gebruik genomen.

Let dus goed op de architectuur. Een centraal gebouw. Twee vleugels. Koepels bovenop. En heel belangrijk: de telescoopopstellingen moesten niet simpelweg mooi zijn. Ze moesten stabiel zijn. Een astronomische meting kan waardeloos worden wanneer een instrument trilt omdat iemand over de vloer loopt.

Wetenschappelijke architectuur moet daarom soms gehoorzamen aan meetkunde en techniek in plaats van alleen aan uiterlijk. Kaiser zag sterrenkunde als precisiewerk. Sterren observeren betekende: posities meten. Tijd bepalen. Banen berekenen.

Instrumenten controleren. En steeds opnieuw dezelfde hemel meten. De Oude Sterrewacht werd later uitgebreid. In 1878 kwam er bijvoorbeeld een heliometertoren naar ontwerp van Pierre Cuypers. In 1922 kwamen extra koepels op het hoofdgebouw.

Maar wetenschap verandert. Leiden groeide. Stadslicht nam toe. Nieuwe technieken vroegen andere gebouwen. In 1974 verhuisden de Leidse sterrenkundigen naar moderne huisvesting buiten dit observatorium. Daarmee werd de “nieuwe” sterrenwacht ineens... de Oude Sterrewacht.

Toch is sterrenkunde hier niet verdwenen. De telescopen worden onderhouden. Studenten en vrijwilligers gebruiken de locatie voor onderwijs en publieksactiviteiten. De benedenruimten maken tegenwoordig deel uit van de samenwerking tussen Hortus en Sterrewacht Leiden.

Hier kun je de tentoonstelling Planten & Planeten bezoeken. Kijk nog één keer naar de koepels. Het interessante aan deze plek is niet alleen dat mensen hier naar sterren keken. Het is dat generaties wetenschappers steeds preciezere manieren bedachten... om iets onvoorstelbaar ver weg... toch meetbaar te maken.`,
    en: `Look at the domes. They seem designed for the romantic image of astronomy: a scientist alone at night... one eye pressed against a telescope... the stars overhead. But Leiden's astronomical history is more complicated. This building does not date from 1633.

The observatory institution does. In 1633, Leiden University established an astronomical observation platform on the roof of its Academy Building on Rapenburg. Among the instruments placed there was a quadrant associated with the scientist Willebrord Snellius.

That early foundation is why Leiden describes its observatory as the oldest still-existing university observatory in the world. Two centuries later, however, the old facilities were badly outdated. Then came Frederik Kaiser. He became director in 1837 and wanted Leiden astronomy to compete internationally.

He did not want a university that occasionally observed the sky. He wanted a modern research observatory. Kaiser studied major European observatories and was particularly inspired by the imperial observatory at Pulkovo, near Saint Petersburg.

Architect Henri Camp translated Kaiser's ideas into a new Leiden building. Construction began in 1858. The main structure was complete in 1860. After important instruments were installed, the observatory entered official use in 1861. Look at the architecture.

A central block. Two wings. Observation domes. But astronomical architecture is not simply about visual grandeur. Precision instruments require stability. If a telescope moves because someone walks across the wrong floor, a measurement can be compromised.

Scientific buildings are shaped by what scientists need to measure. For Kaiser, astronomy meant precision. Positions. Time. Orbits. Repeated observation. Instrument calibration. The building expanded as research changed. In 1878, a heliometer tower designed by Pierre Cuypers was added.

Additional smaller domes followed in 1922. Eventually the city itself became part of the problem. Leiden expanded. Artificial light increased. Modern astronomy required new techniques and facilities. In 1974, the professional astronomy institute moved to modern buildings elsewhere in Leiden.

The once-new observatory became the Old Observatory. But astronomy did not disappear. Historic telescopes are maintained. Students and volunteers support public programmes. The lower visitor spaces are now connected with the Hortus botanicus and Leiden Observatory.

Visitors can see the multi-year exhibition Plants & Planets here. So look up at the domes again. The important story is not simply that people once looked at stars here. It is that generations of scientists developed increasingly precise ways... to turn unimaginably distant light... into measurable knowledge.`,
    de: `Betrachten Sie die Kuppeln. Sie passen perfekt zu einem romantischen Bild: ein Astronom allein in der Nacht, ein Auge am Teleskop, über ihm der Sternenhimmel. Doch die Geschichte ist komplizierter. Dieses Gebäude stammt nicht aus dem Jahr 1633.

Die Institution schon. 1633 richtete die Universität Leiden auf dem Dach des Akademiegebäudes am Rapenburg eine astronomische Beobachtungsstation ein. Dort befand sich unter anderem ein Quadrant, der mit dem Gelehrten Willebrord Snellius verbunden war.

Wegen dieser frühen Gründung bezeichnet Leiden seine Sterrewacht als ältestes noch bestehendes Universitätsobservatorium der Welt. Zwei Jahrhunderte später waren diese Einrichtungen jedoch veraltet. Dann kam Frederik Kaiser. 1837 wurde er Direktor.

Er wollte Leiden zu einem modernen astronomischen Forschungszentrum machen. Als Vorbild studierte Kaiser bedeutende europäische Observatorien. Besonders wichtig war die kaiserliche Sternwarte von Pulkowo bei Sankt Petersburg. Der Architekt Henri Camp entwickelte auf Grundlage von Kaisers Vorstellungen den neuen Leidener Bau.

1858 begann die Bauarbeit. 1860 war das Hauptgebäude fertig. Nach dem Einbau wichtiger Instrumente wurde die Sterrewacht 1861 offiziell in Betrieb genommen. Betrachten Sie die Architektur. Mittelbau. Zwei Flügel. Beobachtungskuppeln. Doch eine Sternwarte muss nicht nur schön sein.

Sie muss Messungen ermöglichen. Ein präzises Teleskop darf nicht vibrieren, nur weil jemand durch das Gebäude läuft. Architektur wird hier Teil des wissenschaftlichen Instruments. Kaiser verstand Astronomie als Präzisionswissenschaft. Positionen.

Zeit. Bahnen. Wiederholte Beobachtungen. Die Anlage wurde später erweitert. 1878 kam ein Heliometerturm nach Entwurf von Pierre Cuypers hinzu. 1922 folgten weitere Kuppeln. Doch Leiden wuchs. Künstliches Licht nahm zu. Neue Forschungsmethoden verlangten neue Infrastruktur.

1974 zog das professionelle astronomische Institut in modernere Gebäude um. Aus der einst neuen Sterrewacht wurde die Oude Sterrewacht. Astronomie gibt es hier trotzdem weiterhin. Historische Teleskope werden gepflegt. Studenten und Freiwillige organisieren Publikumsprogramme.

In den unteren Räumen befindet sich unter anderem die Ausstellung Planten & Planeten. Sehen Sie noch einmal nach oben. Die entscheidende Geschichte dieses Ortes lautet: Menschen machten Licht aus unvorstellbarer Entfernung... messbar.`,
  }),
  L033: edition({
    nl: `Kijk omhoog naar de ramen. En stel je iets voor wat tegenwoordig volkomen normaal klinkt: een man verzamelt duizenden boeken... sterft... en bepaalt vervolgens dat zijn bibliotheek niet uit elkaar mag vallen. Niet geveild. Niet verdeeld onder erfgenamen.

Niet verspreid over Europa. De boeken moeten bij elkaar blijven... voor studie. Dat was de wens van Johannes Thysius. Hij was nog maar begin dertig toen hij in 1653 stierf. In zijn testament schreef hij dat zijn bibliotheek moest worden gebruikt voor wat hij noemde: “publijcque dienst der studie.” Met andere woorden: zijn boeken moesten geleerden blijven dienen.

En Thysius liet niet alleen boeken na. Hij liet geld na om er een speciaal gebouw voor te maken. Dat is wat je hier ziet. De Leidse stadsarchitect Arent van 's-Gravesande maakte het ontwerp. De bibliotheek werd in 1655 gebouwd; na Van 's-Gravesandes vertrek uit Leiden werd het werk verder voltooid onder zijn opvolger Willem van der Helm.

Loop in gedachten naar binnen. Op de begane grond bevond zich ruimte voor de beheerder. Daarboven lag het belangrijkste vertrek: de bibliotheekzaal. Langs de muren kasten vol boeken. Een grote leestafel. Een balustrade die bezoekers op afstand hield van de boeken.

Want “publiek toegankelijk” betekende in de zeventiende eeuw iets anders dan vandaag. Dit was geen moderne stadsbibliotheek waar iedereen zomaar een roman uit de kast trok. Het ging vooral om toegang voor geleerden en studenten. Thysius verzamelde breed.

Theologie. Recht. Geschiedenis. Taal. Wetenschap. Kaarten. Pamfletten. De huidige collectie omvat ruim 2.500 boeken en duizenden pamfletten. En misschien is het meest bijzondere niet één boek. Het is het geheel. Gebouw. Kasten. Tafel. Collectie.

Ze zijn hier eeuwenlang bij elkaar gebleven. Hendrick de Keyser noemt dit de enige zeventiende-eeuwse bibliotheek in Nederland uit deze periode die nog in haar oorspronkelijke behuizing bestaat. Kijk ook boven op het gebouw. De globes verwijzen naar kennis van de wereld en de hemel.

Binnen staat bovendien een zeldzame boekenmolen. Een draaiende constructie waarmee een geleerde meerdere zware boeken tegelijkertijd open kon houden en ertussen kon wisselen. Open Monumentendag Leiden noemt het één van slechts veertien overgebleven exemplaren ter wereld.

Dat klinkt bijna modern. Alsof iemand in 1655 meerdere browser-tabbladen tegelijk wilde openen. Maar dan met folianten van kilo's zwaar. De Bibliotheca Thysiana is vandaag niet zomaar vrij binnen te lopen. De collectie wordt nog steeds gebruikt voor onderzoek en kan via de Universitaire Bibliotheken Leiden worden geraadpleegd.

Publieksbezoek gebeurt vooral tijdens incidentele rondleidingen en monumentendagen. Dus zelfs wanneer de deur dicht is... is dit een sterke stop. Want het gebouw zelf stelt een vraag die nog altijd actueel is: Wat gebeurt er met kennis wanneer één mens sterft?

Thysius' antwoord was radicaal eenvoudig. Zorg dat de boeken blijven. Zorg dat mensen ze kunnen bestuderen. En bouw er een huis voor... dat langer meegaat dan jijzelf.`,
    en: `Look up at the windows. Now imagine an idea that sounds ordinary today but was remarkable in the seventeenth century. A young man accumulates thousands of books. Then he dies... and insists that the collection must not be broken apart. Not auctioned.

Not divided among heirs. Not scattered across Europe. The books should remain together... for study. That was the wish of Johannes Thysius. He died in 1653, only in his early thirties. In his will, he instructed that his books should be used for what he called: “publijcque dienst der studie” — public service to scholarship.

And he did more than leave books. He provided money for a purpose-built library. That is the building in front of you. Leiden city architect Arent van 's-Gravesande produced the design. The library was built in 1655, with completion continuing under his successor Willem van der Helm after Van 's-Gravesande left Leiden.

Imagine entering. The ground floor contained accommodation connected with the library's management. Above it was the principal reading room. Bookcases along the walls. A large central reading table. Railings separating visitors from the shelves.

Because “public” did not mean what it means in a modern public library. Visitors could not simply browse casually and carry away a novel. The intended users were primarily scholars and students. Thysius collected widely. Law. Theology. History.

Languages. Science. Maps. Pamphlets. The surviving collection contains more than 2,500 books and thousands of pamphlets. But the most extraordinary feature may not be any single title. It is the survival of the whole. Building. Shelves.

Reading table. Books. Hendrick de Keyser describes it as the only Dutch seventeenth-century library from this period whose collection remains in its original purpose-built home. Inside is another remarkable object: a rotating book wheel.

It allowed a scholar to keep several heavy books open and move from one to another without carrying them repeatedly. Leiden's Open Monument Day organisation identifies it as one of only fourteen surviving examples worldwide. It is almost a seventeenth-century version of keeping multiple tabs open.

Except every tab is a huge printed volume. The Bibliotheca Thysiana is not normally an open walk-in attraction. The collection remains available for research through Leiden University Libraries, while public access is usually limited to occasional tours and special heritage events.

So even if the door is closed, the building remains worth stopping for. It asks a question still familiar today: What happens to knowledge when its collector dies? Thysius's answer was clear. Keep the books together. Let scholarship use them. And build them a home designed to outlive the person who collected them.`,
    de: `Schauen Sie zu den Fenstern. Und stellen Sie sich eine Idee vor, die heute selbstverständlich klingt: Ein junger Mann sammelt Tausende Bücher. Dann stirbt er... und bestimmt, dass seine Bibliothek nicht auseinandergerissen werden darf. Nicht versteigert.

Nicht unter Erben verteilt. Nicht über Europa verstreut. Die Bücher sollen zusammenbleiben... für das Studium. Das war der Wunsch von Johannes Thysius. Er starb 1653, erst Anfang dreißig. In seinem Testament bestimmte er, seine Bibliothek solle dem dienen, was er als: „publijcque dienst der studie“ bezeichnete — dem öffentlichen Nutzen des Studiums.

Thysius hinterließ nicht nur Bücher. Er stellte auch Geld für ein eigens gebautes Bibliotheksgebäude bereit. Genau dieses Gebäude sehen Sie heute. Der Leidener Stadtarchitekt Arent van 's-Gravesande entwarf die Bibliothek. 1655 wurde sie gebaut; nach Van 's-Gravesandes Weggang führte sein Nachfolger Willem van der Helm das Projekt weiter.

Stellen Sie sich den Innenraum vor. Unten Räume für Verwaltung und Betreuung. Oben die große Bibliothek. Bücherregale an den Wänden. Ein zentraler Lesetisch. Eine Balustrade, die Besucher von den Regalen fernhielt. Denn „öffentlich“ bedeutete im 17. Jahrhundert nicht dasselbe wie heute.

Es war keine moderne Stadtbibliothek, in der jeder selbst Bücher aus dem Regal nehmen konnte. Gedacht war die Bibliothek vor allem für Gelehrte und Studenten. Thysius sammelte breit. Recht. Theologie. Geschichte. Sprachen. Wissenschaft.

Karten. Pamphlete. Heute umfasst die Sammlung mehr als 2.500 Bücher und Tausende Druckschriften. Das eigentlich Außergewöhnliche ist jedoch das Ensemble. Gebäude. Regale. Lesetisch. Bücher. Alles blieb über Jahrhunderte zusammen. Hendrick de Keyser bezeichnet die Bibliothek als einziges Beispiel dieser Periode in den Niederlanden, bei dem die historische Sammlung noch in ihrer ursprünglichen Bibliotheksbehausung erhalten ist.

Im Inneren befindet sich außerdem eine seltene Büchermühle. Mit ihr konnten mehrere schwere Bücher gleichzeitig geöffnet und nacheinander benutzt werden. Open Monumentendag Leiden bezeichnet sie als eines von nur vierzehn erhaltenen Exemplaren weltweit.

Fast wie mehrere Browser-Tabs im Jahr 1655. Nur dass jeder Tab mehrere Kilogramm wiegt. Heute kann man die Bibliothek nicht einfach jederzeit betreten. Die Sammlung dient weiterhin Forschung und Studium über die Universitätsbibliothek Leiden.

Für Besucher gibt es vor allem gelegentliche Führungen und besondere Öffnungstage. Doch auch bei geschlossener Tür stellt dieses Haus eine starke Frage: Was geschieht mit Wissen, wenn sein Besitzer stirbt? Thysius' Antwort: Die Bücher sollen bleiben. Und weiter benutzt werden.`,
  }),
  L034: edition({
    nl: `Kijk naar het water. En probeer de bloemen, bankjes en wandelpaden even weg te denken. Want deze groene rand om Leiden begon niet als park. Ze begon als verdediging. De singels volgen de historische vestingstructuur rondom de binnenstad. In 1681 waren de zeventiende-eeuwse bolwerken en verdedigingswerken van deze grote stadsuitleg voltooid. Waar je nu wandelt, lagen wallen, bastions, poorten en militair terrein.

Eeuwen later verloren die verdedigingswerken hun militaire functie. Delen werden afgegraven. Andere stukken veranderden in parken, wegen, begraafplaatsen of industrieterrein. Het resultaat was vreemd: Leiden had overal langs zijn singels prachtige groene plekken... maar ze vormden geen geheel.

Hekken. Ontbrekende paden. Drukke wegen. Water zonder oversteek. Een park hier. Een park daar. En daartussen onderbrekingen. Toen kwam een idee dat aanvankelijk bijna te simpel klonk: wat als je al die losse stukken met elkaar verbindt?

Leidenaar Jeroen Maters wordt door de Rijksdienst voor het Cultureel Erfgoed de geestelijk vader van het Singelpark genoemd. Hij liet zich onder meer inspireren door de High Line in New York. Het plan groeide vanuit een burgerinitiatief: inwoners wilden van de volledige singelrand één doorgaande groene ruimte maken. In 2012 werd de Stichting Vrienden van het Singelpark opgericht.

En juist dat is bijzonder. Dit park werd niet uitsluitend vanaf een tekentafel van het stadhuis bedacht. Vrijwilligers, buurtbewoners, ontwerpers, organisaties en gemeente werkten samen. Het ontwerp van de nieuwe samenhang werd na een prijsvraag verder uitgewerkt door LOLA Landscape Architects en Studio Karst.

De uitdaging zat niet alleen in bomen planten. De moeilijkste opdracht was: verbinden. Daarom kwamen er nieuwe bruggen. Parkdelen die vroeger eindigden bij water konden doorlopen. Op 9 september 2020 werd het Singelpark officieel geopend; met de nieuwe bruggen ontstond voor wandelaars een doorgaand rondje van ruim zes kilometer rond de binnenstad.

Maar kijk goed. Het Singelpark is geen traditioneel park met één poort, één grasveld en één ontwerper. Het is eerder een groene ketting. Het Plantsoen. De Hortus. De Oude Sterrewacht. Molen De Valk. Zijlpoort. Oude bolwerken. Nieuwe parken.

Industrieel erfgoed. Allemaal verschillende plekken... verbonden door hetzelfde idee. Begin daarom nergens. Of beter gezegd: begin waar je nu bent. Want een rond park heeft geen echte ingang. Loop maar door. Uiteindelijk kom je vanzelf weer terug... maar onderweg zie je bijna vier eeuwen Leiden aan je voorbijtrekken.`,
    en: `Look at the water. Now mentally remove the flowers, benches and walking paths. Because Leiden's green ring did not begin as a park. It began as defence. The canals and green spaces follow the historic fortifications surrounding the old city. By 1681, Leiden's seventeenth-century ramparts and defensive works had been completed. Where people now walk, the landscape once contained military walls, bastions, gates and defensive ground.

As warfare changed, those fortifications lost their purpose. Some sections were demolished. Others became parks, roads, cemeteries or industrial land. The result was fragmented. Leiden possessed many attractive green spaces along the city moat... but they did not form one continuous park.

Fences blocked routes. Paths suddenly ended. Roads intervened. Water lacked pedestrian crossings. Then came a remarkably simple question: What if all these separate spaces could be connected?

The Dutch Cultural Heritage Agency describes Leiden resident Jeroen Maters as the intellectual father of the Singelpark concept. Among his inspirations was New York's High Line. The plan developed as a citizens' initiative, and in 2012 the Friends of the Singelpark Foundation was established.

That origin matters. This was not simply a municipal landscaping programme imposed from above. Residents, volunteers, designers, cultural institutions and the city government became partners. Following a design competition, LOLA Landscape Architects and Studio Karst developed the visual and landscape framework with the Friends and the municipality.

The most difficult task was not planting trees. It was creating connections. New bridges became crucial. Sections that previously ended at the canal could finally become part of one walking route. On 9 September 2020, the Singelpark was officially opened. The new bridges made it possible to walk a continuous route of more than six kilometres around Leiden's historic centre.

But do not imagine one conventional park. There is no single monumental gate. No single lawn. No single historical period. Instead, think of the Singelpark as a green chain. The nineteenth-century Plantsoen. The Hortus botanicus. The Old Observatory.

Windmills. Historic gateways. Former industrial land. Modern landscape architecture. Each section has its own identity. The route connects them. So there is no need to ask where the Singelpark begins. A circular park does not really have a beginning.

Start wherever you happen to be. Keep walking. Eventually you will return... having passed through several centuries of Leiden in a single loop.`,
    de: `Schauen Sie auf das Wasser. Und denken Sie sich für einen Moment Blumen, Bänke und Spazierwege weg. Denn dieser grüne Ring begann nicht als Park. Er begann als Verteidigungsanlage. Die Singel folgen der historischen Befestigung rund um die Leidener Innenstadt. 1681 waren die großen Festungs- und Wallanlagen dieser Stadterweiterung vollendet. Dort, wo heute Menschen spazieren, lagen Wälle, Bastionen, Tore und militärische Flächen.

Später verloren die Befestigungen ihre militärische Bedeutung. Teile wurden abgetragen. Andere wurden zu Parks, Straßen, Friedhöfen oder Industrieflächen. Dadurch entstand ein merkwürdiges Stadtbild. Rund um Leiden gab es viele grüne Orte... aber keinen zusammenhängenden Park.

Zäune. Unterbrochene Wege. Straßen. Kanäle ohne Fußgängerbrücken. Dann entstand eine einfache Idee: Was wäre, wenn man alle diese Orte miteinander verbindet? Die niederländische Denkmalbehörde bezeichnet den Leidener Jeroen Maters als geistigen Vater des Singelparks. Inspiration kam unter anderem von der High Line in New York. Aus der Bürgerinitiative entstand 2012 die Stiftung Vrienden van het Singelpark.

Das ist entscheidend. Der Park entstand nicht ausschließlich in einem Rathausbüro. Einwohner. Freiwillige. Designer. Kulturelle Einrichtungen. Gemeinde. Sie arbeiteten gemeinsam. Nach einem Wettbewerb entwickelten LOLA Landscape Architects und Studio Karst das gestalterische Konzept weiter.

Die größte Aufgabe lautete nicht: mehr Bäume. Sondern: verbinden. Neue Brücken schlossen Lücken. Am 9. September 2020 wurde der Singelpark offiziell eröffnet. Dadurch entstand eine durchgehende Spazierroute von mehr als sechs Kilometern um die historische Innenstadt.

Doch der Singelpark ist kein klassischer Park. Er besitzt nicht einen Eingang und eine einzige Gestaltung. Er ist eine Kette verschiedener Orte. Plantsoen. Hortus. Oude Sterrewacht. Windmühlen. Stadttore. Alte Industrieflächen. Neue Landschaftsarchitektur.

Fragen Sie deshalb nicht: „Wo beginnt der Park?“ Beginnen Sie einfach hier. Bei einem Kreis ist jeder Punkt... ein Anfang.`,
  }),
  L035: edition({
    nl: `Loop niet te snel. Volg het slingerende pad. Omhoog. Omlaag. Langs bomen. Langs water. En merk iets op: bijna niets hier loopt kaarsrecht. Dat is precies de bedoeling. Het Plantsoen werd aangelegd op grond waar vroeger de verdedigingswallen van Leiden lagen.

Tussen 1830 en 1834 werden de oude vestingwerken langs de Zoeterwoudsesingel grotendeels afgegraven. Wat eeuwenlang militair terrein was geweest, kreeg ineens een totaal andere vraag: wat doen we met deze lege ruimte? Het antwoord werd: maak er een park van.

Niet voor soldaten. Voor inwoners. Het Plantsoen werd tussen 1835 en 1842 aangelegd en geldt als het oudste openbare stadspark van de Leidse binnenstad. Aanvankelijk werd de beroemde landschapsarchitect Jan David Zocher jr. om een plan gevraagd.

Zocher was een meester in de Engelse landschapsstijl: slingerpaden, afwisselende hoogte, verrassende zichtlijnen, een landschap dat natuurlijk lijkt... maar ondertussen zorgvuldig is ontworpen. Zijn voorstel bleek voor Leiden echter te duur.

Uiteindelijk werd een goedkoper plan van stadsarchitect Salomon van der Paauw uitgevoerd. Kijk nu opnieuw naar de heuvels. Een deel van die hoogteverschillen herinnert nog aan het landschap van de voormalige vestingwerken. Dat maakt dit park bijna een overgangsfossiel.

Van oorlog naar ontspanning. Van wal naar wandelpad. Van militaire controle naar openbaar groen. En “openbaar” was belangrijk. In de negentiende eeuw groeiden steden. Straten werden drukker. Industrie bracht vervuiling. Een stadspark bood lucht, wandelen en ontmoeting.

Niet alleen rijke buitenplaatsen buiten de stad... maar groen binnen de stedelijke wereld. Het Plantsoen bleef daarna veranderen. Sinds 1867 staat er een volière. In 1871 werd een zwanenvijver aangelegd. Die horen bij de negentiende-eeuwse parkcultuur waarin dieren, water en sierbeplanting onderdeel werden van de wandelervaring.

Ook de omgeving veranderde. Aan het einde van de negentiende eeuw werd de vierde Binnenvestgracht gedempt. Langs het park verschenen statige herenhuizen. Een groen gebied dat eerst aan de rand van de stad lag... werd steeds sterker onderdeel van een woonomgeving.

Vandaag is het Plantsoen opgenomen in het veel grotere Singelpark. Maar let op: het is niet door de makers van het moderne Singelpark ontworpen. Het is bijna twee eeuwen ouder. Het moderne parkproject heeft dit historische park niet vervangen.

Het heeft het verbonden. Ga daarom even zitten. Kijk naar het water. En probeer de wandelaars om je heen te vervangen door de muur die hier vóór 1830 lag. Hetzelfde terrein. Een totaal andere stad.`,
    en: `Do not walk too quickly. Follow the curved path. Up. Down. Between trees. Along the water. Notice something: almost nothing here is perfectly straight. That is intentional. The Plantsoen occupies land that once formed part of Leiden's defensive ramparts.

Between 1830 and 1834, obsolete fortifications along the Zoeterwoudsesingel were largely demolished. Land designed for military defence suddenly faced an entirely different question: What should a modern city do with this empty space? Leiden's answer was to create a public park.

Construction took place between 1835 and 1842, making the Plantsoen the oldest public city park in Leiden's historic centre. The first design was commissioned from the celebrated landscape architect Jan David Zocher Jr. Zocher specialised in the English landscape style: curving paths, changes in elevation, carefully staged views and landscapes designed to appear almost natural.

But his proposal proved too expensive. Leiden ultimately adopted a more affordable design by city architect Salomon van der Paauw. Look again at the changes in level. They make the park feel picturesque. But they also connect it with the former fortified landscape.

The Plantsoen is therefore a physical transition between two versions of the city. Military Leiden. And civic, recreational Leiden. During the nineteenth century, public green space became increasingly important in European cities. Urban populations expanded.

Industry created pollution. Streets became denser. Parks offered walking, air, leisure and social contact. The Plantsoen was not a private country estate outside town. It was public green space within the city. The park continued evolving.

An aviary was built in 1867. A swan pond followed in 1871. These additions belonged to a nineteenth-century culture of urban recreation in which ornamental water, animals, plants and promenading all formed part of the experience. The surrounding city changed too.

By the end of the century, nearby canals were filled and substantial town houses appeared overlooking the park. A green edge of Leiden gradually became part of an urban residential district. Today, the Plantsoen forms part of the much larger Singelpark.

But do not confuse their dates. The modern Singelpark did not create this landscape. It connected an existing nineteenth-century park to a new twenty-first-century green ring. Sit down for a moment. Look at the water. Then imagine a defensive wall in place of the walkers and trees. Same ground. Completely different city.`,
    de: `Gehen Sie langsam. Folgen Sie den geschwungenen Wegen. Hinauf. Hinunter. Zwischen Bäumen. Am Wasser entlang. Und achten Sie darauf: Fast nichts verläuft hier vollkommen gerade. Das ist Absicht. Das Plantsoen liegt auf Gelände, auf dem früher Teile der Leidener Stadtbefestigung standen.

Zwischen 1830 und 1834 wurden die inzwischen überflüssigen Wälle an der Zoeterwoudsesingel weitgehend abgetragen. Plötzlich entstand freie Fläche. Und damit eine neue Frage: Was macht eine moderne Stadt mit einem ehemaligen militärischen Gelände?

Leiden entschied sich für einen öffentlichen Park. Zwischen 1835 und 1842 entstand das Plantsoen, heute der älteste öffentliche Stadtpark innerhalb der historischen Innenstadt. Zunächst plante der berühmte Landschaftsarchitekt Jan David Zocher jr. eine Anlage im englischen Landschaftsstil.

Geschwungene Wege. Hügel. Überraschende Blickachsen. Eine Landschaft, die natürlich wirken sollte, obwohl sie genau geplant war. Doch Zochers Konzept war zu teuer. Deshalb entschied sich die Stadt letztlich für einen günstigeren Plan des Stadtarchitekten Salomon van der Paauw.

Betrachten Sie die Höhenunterschiede noch einmal. Sie erinnern nicht nur an romantische Landschaftsgestaltung. Sie verweisen auch auf die frühere Befestigungslandschaft. Das Plantsoen ist deshalb fast ein sichtbarer Übergang: vom Wall zum Spazierweg.

Von Verteidigung zu Erholung. Später kamen weitere Elemente hinzu. 1867 entstand eine Voliere. 1871 wurde ein Schwanenteich angelegt. Auch die Umgebung wandelte sich. Ende des 19. Jahrhunderts entstanden entlang des Parks repräsentative Wohnhäuser.

Heute gehört das Plantsoen zum Singelpark. Aber es ist fast zwei Jahrhunderte älter als dieses moderne Projekt. Das Singelpark hat das Plantsoen nicht geschaffen. Es hat es verbunden. Setzen Sie sich für einen Moment. Sehen Sie auf das Wasser. Und stellen Sie sich statt der Spaziergänger... Soldaten und einen Stadtwall vor.`,
  }),
  L036: edition({
    nl: `Stop even. Kijk naar het gras. De wallen. De wachttorens. En besef vervolgens iets vreemds: het belangrijkste dat je hier komt bekijken... kun je niet zien. Het echte Romeinse fort ligt namelijk nog onder je voeten.

Onder een beschermende laag aarde liggen de resten van castellum Matilo, een militair steunpunt aan de noordgrens van het Romeinse Rijk. De archeologische resten zijn sinds 1976 beschermd als rijksmonument en worden bewust grotendeels in de bodem bewaard.

Dat is geen gemiste kans. Het is juist een keuze. Wanneer archeologen alles nu opgraven, vernietigen ze onvermijdelijk ook een deel van de context. Toekomstige onderzoekers hebben misschien technieken die wij nog niet kennen. Dus soms is de beste manier om archeologie te beschermen... niet graven.

Maar hoe laat je bezoekers dan begrijpen wat hier lag? Daarom bestaat dit park. De moderne wallen volgen de echte contouren van het Romeinse fort. De wachttorens staan als abstracte verwijzingen op de oorspronkelijke structuur. Puinlijnen in het gras geven gebouwen aan.

De weg door het park volgt de Romeinse fortindeling. Het is geen exacte replica. Het is een landschappelijke visualisatie van wat onder de grond ligt. En Matilo lag hier niet toevallig. De plek bevond zich bij de Rijn — de Romeinse grens — én bij het Kanaal van Corbulo, een kunstmatige vaarverbinding richting het Maasgebied.

Over het precieze eerste bouwmoment bestaat discussie. Een landelijke Romeinenbron plaatst een vroege aanleg mogelijk rond 47 na Christus, tegelijk met het kanaal. De eigen geschiedenispresentatie van Park Matilo plaatst het eerste castellum na de Bataafse Opstand, rond 69 of 70.

Dat verschil moeten we niet wegpoetsen. Archeologie werkt soms met waarschijnlijkheden. Wat wel vaststaat: hier ontstond een strategisch fort aan een belangrijk verkeersknooppunt. Het begon in hout. Later kwamen stenen muren, poorten en een stenen hoofdkwartier.

Rond het fort ontstond een vicus — een burgerlijke nederzetting met woningen, werkplaatsen, handel en voorzieningen. Matilo was dus meer dan een militaire kazerne. En na de Romeinen eindigt het verhaal niet. Tussen 1464 en 1572 stond hier het Sint Margarethaconvent.

Zusters van de Derde Orde van Sint Franciscus baden hier, werkten, weefden, bakten brood, verzorgden zieken en hielden dieren. Dat klooster ligt óók grotendeels ondergronds. Je staat dus eigenlijk op meerdere verdwenen werelden tegelijk.

Romeins fort. Middeleeuws convent. Modern park. Het moderne Park Matilo werd in 2014 officieel geopend en is ontworpen om archeologie te beschermen én zichtbaar te maken. Landschapsarchitect Frank Kalshoven vertaalde de archeologische gegevens in de huidige parkstructuur.

En toen kwam in 2021 internationale erkenning. De resten van Matilo werden samen met andere forten, wegen en nederzettingen van de Neder-Germaanse Limes opgenomen op de UNESCO-Werelderfgoedlijst. Kijk nu opnieuw naar het gras. Niets spectaculairs?

Dat is precies de truc. De echte schat ligt er nog. Onder je voeten. Wachtend op vragen... die archeologen misschien pas over honderd jaar kunnen stellen.`,
    en: `Stop for a moment. Look at the grass. The earthworks. The towers. Now consider something unusual: the most important thing you have come here to see... is invisible. The real Roman fort still lies beneath your feet. Protected below the modern park are the archaeological remains of Castellum Matilo, a military base on the northern frontier of the Roman Empire.

The site has been legally protected as a national archaeological monument since 1976, and much of it is deliberately being preserved underground. That is not a failure to excavate. It is a conservation strategy. Archaeological excavation is destructive.

Once layers are removed, they cannot simply be put back exactly as they were. Future researchers may have techniques unavailable today. Sometimes the most responsible archaeological decision is therefore: do not dig. But how can visitors understand a buried fort?

That is why Park Matilo exists. The modern earthworks follow the actual dimensions and position of the Roman defences. The towers are interpretive structures rather than exact replicas. Lines in the landscape indicate former buildings. The route through the park helps reveal the fort's organisation.

Matilo occupied an exceptionally strategic location. It stood near the Rhine, which functioned as the imperial frontier, and at the entrance to the Canal of Corbulo, an engineered water route connecting the Rhine region toward the Meuse.

The exact foundation date remains debated. One national Roman-heritage source suggests an early fort may have been established around AD 47, around the time of the canal. Park Matilo's own current historical interpretation places the first castellum after the Batavian Revolt, around AD 69 or 70.

That uncertainty is important. Archaeology does not always produce one perfectly precise answer. What is clear is that the fort developed over time. Early phases used timber. Later construction included stone walls, gates and headquarters.

Outside the military fort grew a vicus — a civilian settlement containing homes, workshops, trade and other facilities. Matilo was therefore more than a military compound. And the site did not become empty after Rome. Between 1464 and 1572, the Sint Margarethaconvent stood here.

Women of the Third Order of Saint Francis lived, prayed and worked on the site, producing textiles and food, caring for the sick and managing livestock. Those remains are also protected beneath the ground. You are therefore standing above several vanished landscapes at once.

Roman fort. Medieval convent. Modern park. The modern archaeological park was officially opened in 2014. Landscape architect Frank Kalshoven translated archaeological evidence into the present design. Then, in 2021, the archaeological remains became part of the UNESCO World Heritage property known as the Lower German Limes, the Roman frontier along the Rhine.

Look at the grass again. It may appear quiet. But the absence of exposed ruins is the point. The archaeological archive is still there... beneath your feet... preserved for questions that researchers may not even know how to ask yet.`,
    de: `Bleiben Sie kurz stehen. Sehen Sie auf das Gras. Auf die Wälle. Auf die Türme. Und denken Sie an etwas Ungewöhnliches: Das Wichtigste, was Sie hier besichtigen... können Sie nicht sehen. Das echte römische Kastell liegt weiterhin unter Ihren Füßen.

Unter dem heutigen Park befinden sich die archäologischen Reste von Matilo, einem Militärstützpunkt an der Nordgrenze des Römischen Reiches. Seit 1976 steht die Fundstelle als archäologisches Rijksmonument unter Schutz. Ein großer Teil bleibt bewusst im Boden erhalten.

Das ist keine verpasste Ausgrabung. Es ist Denkmalschutz. Archäologische Ausgrabungen zerstören immer auch den ursprünglichen Zusammenhang von Bodenschichten. Künftige Wissenschaftler besitzen möglicherweise bessere Untersuchungsmethoden.

Manchmal lautet die verantwortungsvollste Entscheidung deshalb: nicht graben. Der heutige Park macht das unsichtbare Kastell trotzdem lesbar. Die Wälle folgen den tatsächlichen Ausmaßen des römischen Forts. Türme markieren die Struktur.

Linien im Gras zeigen Gebäude. Es handelt sich nicht um eine exakte Rekonstruktion. Es ist eine moderne landschaftliche Interpretation der unterirdischen Archäologie. Matilo lag an einem strategischen Ort. Hier traf die Rhein-Grenze auf den Kanal des Corbulo.

Beim genauen Gründungsjahr gibt es unterschiedliche Interpretationen. Eine nationale Römerplattform hält eine frühe Anlage um 47 n. Chr. für wahrscheinlich. Die eigene historische Darstellung von Park Matilo setzt das erste Kastell nach dem Bataveraufstand um 69 oder 70 n. Chr. an.

Diese Unsicherheit gehört zur Archäologie. Das Kastell wurde später verändert. Zunächst Holz. Später Steinmauern, Tore und ein steinernes Hauptquartier. Außerhalb entwickelte sich ein ziviles Lagerdorf, der Vicus. Nach den Römern erhielt das Gelände erneut eine völlig andere Funktion.

Zwischen 1464 und 1572 stand hier das Sint-Margarethaconvent. Schwestern des Dritten Franziskanerordens lebten und arbeiteten an diesem Ort. Heute liegen also mehrere Geschichten übereinander. Römisches Kastell. Mittelalterliches Kloster.

Moderner Park. Der moderne Park wurde 2014 offiziell eröffnet. Der Landschaftsarchitekt Frank Kalshoven übersetzte archäologische Erkenntnisse in die sichtbare Gestaltung. Seit 2021 gehören die Überreste außerdem zum UNESCO-Welterbe Niedergermanischer Limes. Sehen Sie noch einmal nach unten. Das Gras ist nicht leer. Es schützt Geschichte.`,
  }),
  L037: edition({
    nl: `Kijk om je heen. Weilanden. Sloten. Bomen. Vogels. Misschien een koe in de verte. Het lijkt alsof je Leiden hebt verlaten. Maar dit landschap is minder natuurlijk dan het eruitziet. En veel ouder dan het park zelf. Polderpark Cronesteyn werd pas in 1982 aangelegd.

Landschapsontwerper Evert Cornet kreeg de opdracht een groot recreatiegebied te maken, maar hij koos er bewust voor om het oude polderlandschap niet volledig glad te strijken. Oude sloten, verkaveling en historische structuren bleven zoveel mogelijk onderdeel van het ontwerp. Het huidige park beslaat ongeveer 90 hectare en is daarmee het grootste park van Leiden.

Maar midden in dat moderne park ligt een veel ouder spoor. Loop richting het Landgoedbos. Daar zie je water dat bijna onnatuurlijk rechthoekig om een stuk grond loopt. Dat is geen gewone parksloot. Hier stond ooit Cronesteyn. De geschiedenis van die hofstede gaat minstens terug tot de veertiende eeuw. Rond 1510 verschijnt de naam Cronesteyn in de bronnen.

En dan komt 1574. Leiden wordt belegerd. Voor de verdediging van de stad worden gebouwen buiten de muren bewust afgebroken. Niet door Spaanse soldaten... maar door Leiden zelf. Huizen, kloosters en buitenplaatsen konden anders bescherming bieden aan de belegeraars.

Ook Cronesteyn werd getroffen. Archeologisch onderzoek naar het beleg benadrukt dat deze kaalslag onderdeel was van een bewuste Leidse verdedigingsstrategie. Na het beleg werd het huis opnieuw opgebouwd. Eeuwenlang bleef het een buitenplaats.

Maar tegen het einde van de achttiende eeuw was het complex sterk vervallen. Rond 1800 verdwenen de laatste gebouwen. Wat bleef? De plaats. De grachten. Funderingen. En het landschap eromheen. Dat maakt Cronesteyn interessant. Je kijkt niet naar een gerestaureerd kasteel.

Je kijkt naar afwezigheid die nog vorm heeft. In 2025 besloot Leiden het polderpark bovendien als gemeentelijk monument te beschermen. Niet alleen vanwege het verdwenen kasteel, maar ook vanwege de historische verkaveling, het landschapsontwerp uit 1982 en de natuurwaarden.

En die natuur wordt nog steeds actief ontwikkeld. Sinds eind 2022 werkt de gemeente onder andere aan hogere waterstanden voor weidevogels, natuurvriendelijke oevers, een paddenpoel, nieuwe bomen en herstel van de moerastuin. Dus kijk opnieuw.

Dit park is geen leeg groen vlak. Onder de recreatie van vandaag liggen eeuwen van landbouw... een verdwenen kasteel... oorlog... waterbeheer... en een landschap dat bewust niet helemaal opnieuw is ontworpen. Soms zit geschiedenis niet in een gebouw. Soms zit ze... in de vorm van een sloot.`,
    en: `Look around. Meadows. Ditches. Trees. Birds. Perhaps cattle in the distance. It feels as though the historic city of Leiden has disappeared. But this landscape is far less accidental than it appears. And much older than the park itself.

Polderpark Cronesteyn was created only in 1982. Landscape designer Evert Cornet developed the modern park while deliberately retaining important features of the older polder landscape. Historic waterways, field patterns and landscape structures remained part of the design. Today the park covers approximately 90 hectares, making it Leiden's largest park.

Hidden within that modern landscape is something much older. Walk toward the area known as the Landgoedbos, or Estate Wood. Notice the strangely regular water surrounding a piece of ground. This is not simply a decorative park pond. A fortified residence once stood here.

Its history extends back into the fourteenth century, and the name Cronesteyn appears in written records by 1510. Then came the siege of Leiden. During the conflict of 1573–1574, Leiden deliberately demolished buildings outside its defences.

The logic was brutal but practical. A farmhouse, convent or country house could provide shelter for enemy soldiers. So the landscape outside the city was intentionally stripped. Cronesteyn was among the properties destroyed. Modern archaeological research emphasises that much of this destruction was carried out by Leiden's defenders themselves.

The estate was rebuilt after the siege. For generations it remained a country residence. But by the late eighteenth century it had deteriorated badly. Around 1800 the remaining structures disappeared. The house was gone. The place survived.

Its moat. Its foundations. Its relationship with the surrounding polder. That is what makes Cronesteyn unusual. You are not looking at a reconstructed castle. You are looking at an absence that still shapes the landscape.

In 2025, Leiden's municipal authorities decided to protect Polderpark Cronesteyn as a municipal monument, recognising not only the former castle site but also its historic field structure, the 1982 landscape design and wider cultural value.

The landscape is still changing. Since late 2022, Leiden has been improving biodiversity through measures including higher water levels for meadow birds, wildlife-friendly banks, ponds, tree planting and restoration of the marsh garden.

So look again. This is not simply green space outside the city. It contains agricultural history... a vanished estate... the siege of Leiden... centuries of water management... and a modern decision to preserve rather than erase the older landscape.

Sometimes history survives in stone. Here... it can survive in the shape of a ditch.`,
    de: `Schauen Sie sich um. Wiesen. Gräben. Bäume. Vögel. Vielleicht Kühe in der Ferne. Die historische Innenstadt scheint plötzlich sehr weit entfernt. Doch diese Landschaft ist weniger zufällig, als sie aussieht. Und wesentlich älter als der heutige Park.

Polderpark Cronesteyn entstand erst 1982. Der Landschaftsplaner Evert Cornet gestaltete einen modernen Erholungspark, erhielt dabei aber bewusst wichtige Strukturen der alten Polderlandschaft. Historische Gräben, Parzellierungen und Geländestrukturen blieben sichtbar. Heute umfasst der Park ungefähr 90 Hektar und ist damit der größte Park Leidens.

Doch mitten im modernen Park liegt eine viel ältere Geschichte. Gehen Sie in Richtung Landgoedbos. Dort verläuft Wasser auffallend regelmäßig um ein Stück Land. Das ist kein dekorativer Parkteich. Hier stand einst Cronesteyn. Die Geschichte der Hofanlage reicht mindestens bis ins 14. Jahrhundert zurück. Um 1510 erscheint der Name Cronesteyn in den Quellen.

Dann kam die Belagerung Leidens. 1573 und 1574 wurden zahlreiche Gebäude außerhalb der Stadt absichtlich zerstört. Nicht nur durch den Feind. Die Leidener selbst beseitigten Gebäude, die spanischen Soldaten Schutz hätten bieten können. Auch Cronesteyn wurde dabei schwer getroffen. Moderne archäologische Forschung betont, dass diese Verwüstung Teil einer bewussten Verteidigungsstrategie war.

Nach der Belagerung wurde das Anwesen wieder aufgebaut. Später diente es erneut als Landsitz. Im 18. Jahrhundert verfiel es jedoch zunehmend. Um 1800 verschwanden die letzten Gebäudereste. Doch nicht alles verschwand. Gräben. Fundamente.

Grundstücksgrenzen. Landschaft. Deshalb ist Cronesteyn so interessant. Sie betrachten kein rekonstruiertes Schloss. Sie betrachten eine Abwesenheit, die noch immer Form besitzt. 2025 beschloss Leiden, den Park als kommunales Denkmal zu schützen. Dabei ging es nicht nur um den ehemaligen Schlossplatz, sondern auch um historische Landschaftsstrukturen und den Parkentwurf von 1982.

Gleichzeitig wird die Natur weiterentwickelt. Seit Ende 2022 wurden unter anderem Wasserstände für Wiesenvögel angepasst, naturnahe Ufer angelegt, Teiche verbessert und neue Bäume gepflanzt. Sehen Sie sich noch einmal um. Geschichte befindet sich hier nicht nur unter der Erde. Sie steckt auch... in der Form der Landschaft selbst.`,
  }),
  L038: edition({
    nl: `Kijk vanaf de straat naar de smalle toegang. En luister. Het verkeer van Leiden lijkt ineens verder weg. Baksteen. Een kleine tuin. Oude huisjes. En daar... een kapel. Dat laatste maakt deze plek uitzonderlijk. Want het Sint Anna Aalmoeshuis is niet alleen één van de oudste hofjes van Leiden.

Het bezit nog altijd zijn eigen laatmiddeleeuwse kapel. Het verhaal begint met een bierbrouwer. Willem Claesz en zijn vrouw Hillegont Willemsdr. bepaalden dat hier een liefdadige woonvoorziening moest ontstaan. In 1492 werd het hofje gesticht.

Het was bedoeld voor dertien arme vrouwen die zichzelf op oudere leeftijd niet konden onderhouden. Een historische beschrijving van het testament spreekt over dertien arme vrouwen van goede naam en faam. Dertien. Niet toevallig een christelijk geladen getal.

Maar dit was geen moderne sociale woningbouw. Liefdadigheid en controle liepen door elkaar. Bewoonsters kregen huisvesting en verzorging, maar leefden onder regels van de stichting. Wie hulp ontving... werd ook onderdeel van een institutioneel systeem.

En dan die kapel. De nabijgelegen Sint-Pancraskerk — de huidige Hooglandse Kerk — zag een zelfstandige kapel als concurrentie. De bouw en het religieuze gebruik leidden daarom tot conflict. Pas in 1509 werd de kapel officieel gewijd. Kijk binnen, als de kapel geopend is.

Veel kerken in de Noordelijke Nederlanden verloren tijdens de Reformatie en de Beeldenstorm middeleeuwse altaren, beelden en glas. Hier bleef uitzonderlijk veel bewaard. De hofwebsite beschrijft zelfs oorspronkelijke glasdelen uit 1492 als het oudste gebrandschilderde glas van Nederland. Andere ramen tonen voorstellingen uit het leven van Sint Anna.

Maar zelfs deze verborgen plek ontsnapte niet aan alles. Op 12 januari 1807 ontplofte aan het Steenschuur een kruitschip. De explosie was zo krachtig dat hier, verderop in de stad, 17 van de 28 glaspanelen werden vernield. Volgens de eigen collectie vloog een deel van een mast door de ramen.

Het stuk hout werd bewaard. Dat is bijna onvoorstelbaar. Vandaag wonen hier nog mensen. Dit is dus geen decorstuk. Geen leeg openluchtmuseum. Bezoekers zijn te gast in een woonomgeving. Loop daarom rustig. Praat zacht. En kijk goed. Want achter één kleine Leidse poort zijn meer dan vijf eeuwen wonen, geloven, liefdadigheid en stadsrampen bij elkaar gebleven.`,
    en: `Look at the narrow entrance from the street. Then listen. The noise of Leiden seems to retreat. Brick walls. A small garden. Historic houses. And there... a chapel. That final detail makes this place exceptional. The Sint Anna Aalmoeshuis is one of Leiden's oldest almshouse courtyards and still retains its own late-medieval chapel.

Its history begins with a brewer and his family. Willem Claesz and his wife Hillegont Willemsdr. established a charitable foundation here. The almshouse was founded in 1492 for thirteen poor women who could not provide adequately for themselves in old age.

But do not imagine modern social housing. Late-medieval charity combined support, religion and social regulation. Residents received accommodation and care. At the same time, life within such a foundation was governed by rules and expectations.

Charity could protect people... but it also organised their lives. Then there is the chapel. A nearby church — Saint Pancras, today's Hooglandse Kerk — objected to the creation of an independent religious space so close to its parish. The dispute delayed the chapel's full ecclesiastical use.

It was finally consecrated in 1509. If the chapel is open, look carefully inside. Across the northern Netherlands, religious change during the sixteenth century destroyed or removed huge quantities of medieval Catholic material culture.

Here, an extraordinary amount survived. The almshouse's own historical presentation identifies four heraldic stained-glass panels from 1492 as the oldest surviving stained glass of their kind in the Netherlands. Other windows contain scenes connected with Saint Anne.

Yet even this hidden courtyard was not protected from every disaster. On 12 January 1807, the gunpowder ship exploded at Steenschuur. The blast reached this chapel. According to the almshouse collection, 17 of its 28 glass panels were destroyed.

A fragment of the ship's mast reportedly smashed through the windows and was preserved. History suddenly connects across the city. A catastrophe at one stop leaves physical damage at another. Today, this is still a residential courtyard.

It should therefore not be treated like an empty museum set. Visitors enter somebody else's living environment. Walk slowly. Keep your voice down. And notice how much history can survive behind a single inconspicuous doorway.`,
    de: `Betrachten Sie den schmalen Eingang von der Straße aus. Und hören Sie. Der Lärm der Stadt scheint plötzlich weiter entfernt. Backstein. Ein kleiner Garten. Alte Häuser. Und dort... eine Kapelle. Genau diese Kapelle macht den Ort außergewöhnlich.

Das Sint Anna Aalmoeshuis gehört zu den ältesten Hofjes Leidens und besitzt noch immer eine eigene spätmittelalterliche Kapelle. Die Geschichte beginnt mit einem Bierbrauer. Willem Claesz und seine Frau Hillegont Willemsdr. gründeten hier eine wohltätige Einrichtung.

1492 entstand das Hofje für dreizehn arme Frauen, die im Alter nicht selbst für ihren Lebensunterhalt sorgen konnten. Doch dies war keine Sozialwohnung im modernen Sinn. Mittelalterliche Wohltätigkeit verband Hilfe mit Religion und Regeln.

Die Bewohnerinnen erhielten Unterkunft und Versorgung. Gleichzeitig bestimmte die Stiftung, wie das gemeinschaftliche Leben organisiert wurde. Dann kam die Kapelle. Die nahe Sint-Pancras-Kirche — heute Hooglandse Kerk — sah eine eigene Kapelle in der Nachbarschaft als Konkurrenz.

Darüber entstand Streit. Erst 1509 wurde die Kapelle offiziell geweiht. Wenn sie geöffnet ist, sehen Sie genau hin. Während Reformation und Bildersturm verschwanden in den nördlichen Niederlanden unzählige mittelalterliche Altäre, Bilder und Glasfenster.

Hier blieb außergewöhnlich viel erhalten. Die eigene Geschichtsdarstellung des Hofjes beschreibt vier Wappenscheiben aus 1492 als besonders alte erhaltene Glasmalerei der Niederlande. Doch auch dieser versteckte Ort blieb nicht von jeder Katastrophe verschont.

Am 12. Januar 1807 explodierte am Steenschuur ein mit Schießpulver beladenes Schiff. Die Druckwelle erreichte auch diese Kapelle. Nach Angaben des Hofjes wurden 17 von 28 Glasfeldern zerstört. Ein Teil eines Schiffsmastes soll sogar durch die Fenster geschlagen sein und wurde später aufbewahrt.

Heute ist der Hof weiterhin bewohnt. Besucher betreten also keinen leeren Museumsraum. Sie sind Gäste. Gehen Sie langsam. Sprechen Sie leise. Hinter dieser kleinen Tür liegen mehr als fünf Jahrhunderte Leidener Geschichte.`,
  }),
  L039: edition({
    nl: `Kijk naar de gevels. Breed. Hoog. Grote ramen. Bomen langs het water. Universiteitsgebouwen. Musea. Het Rapenburg voelt alsof het altijd bedoeld was als de deftige gracht van Leiden. Maar dat was het niet. Ooit keek je hier... naar de rand van de stad.

Rond 1250 werd Leiden naar het zuiden uitgebreid. Het Rapenburg en het Steenschuur werden gegraven als vestinggracht. Aan de ene kant lag de stad. Aan de andere kant lag buitengebied. Dus waar nu studenten fietsen... stond ooit de grens.

Dat veranderde aan het einde van de veertiende eeuw. Tussen ongeveer 1385 en 1389 breidde Leiden opnieuw uit. De nieuwe verdedigingslijn schoof zuidwaarts naar wat nu onder andere de Witte Singel en Zoeterwoudsesingel zijn. Het Rapenburg verloor daardoor zijn functie als buitenste gracht en kwam midden in de stad te liggen.

En juist toen kon deze plek iets anders worden. Woongebied. Status. Kennis. Macht. Vooral in de zeventiende eeuw werd het Rapenburg een geliefd adres voor rijke regenten, kooplieden, textielfamilies en hoogleraren. Achter de gevels zaten geen kleine eenvoudige kamers.

Sommige bewoners bouwden indrukwekkende kunstcollecties op. Historisch onderzoek naar Leidse boedels laat zien dat enkele van de grootste zeventiende-eeuwse particuliere kunstverzamelingen van de stad zich juist aan het Rapenburg bevonden.

Maar dan komt er nog iets bij. De universiteit. Leiden krijgt in 1575 een universiteit. Vanaf 1581 wordt de voormalige kloosterkerk van de Witte Nonnen aan Rapenburg 73 het Academiegebouw. Vanaf dat moment begint de gracht bijna alles samen te trekken.

Professoren. Studenten. Boeken. Botanica. Archeologie. Internationale bezoekers. De Hortus ontstaat erachter. Bibliotheca Thysiana verschijnt verderop. Siebold presenteert hier zijn Japanse collectie. Het Rijksmuseum van Oudheden krijgt uiteindelijk zijn monumentale onderkomen aan de gracht.

Loop één kilometer langs het Rapenburg... en je loopt eigenlijk langs een groot deel van de intellectuele geschiedenis van Leiden. Maar maak er geen romantisch universiteitsverhaal van zonder schaduwzijde. De rijkdom van Leiden kwam uit handel en textiel.

Universiteit, stadsbestuur, elite en later ook koloniale instituties raakten met elkaar verweven. Universiteit Leiden onderzoekt tegenwoordig zelf die verbindingen, waaronder relaties tussen academici, bestuur en koloniale handelsnetwerken.

Kijk daarom niet alleen naar welke gevel het mooist is. Vraag: wie kon hier wonen? Wie kon hier studeren? Wie betaalde voor deze huizen? Wie kreeg toegang tot de kennis achter deze deuren? Het Rapenburg begon als grens. Later werd het één van de plekken waar Leidse rijkdom en kennis zich juist concentreerden.

En misschien is dat wel de beste manier om deze gracht te bekijken: niet als één monument... maar als een hele stadsgeschiedenis... uitgerekt langs het water.`,
    en: `Look at the façades. Tall windows. Trees. Canal water. University buildings. Museums. The Rapenburg feels as though it was always intended to be Leiden's elegant academic canal. It was not. Originally... this was the edge of the city. Around 1250, Leiden expanded southward.

The Rapenburg and Steenschuur were excavated as a defensive moat. On one side stood the town. Beyond the water lay land outside it. Where students now cycle, Leiden once ended. Then the city expanded again. Between roughly 1385 and 1389, new fortifications were created farther south.

The Rapenburg lost its role as an outer defensive boundary and became incorporated into the city itself. That transformed its future. A former military edge could become a residential address. And eventually... a prestigious one. During the seventeenth century, wealthy merchants, textile families, civic officials and university professors increasingly occupied the canal.

Historical research into household inventories shows that several of Leiden's largest private art collections were housed in Rapenburg residences. Wealth was visible inside as well as outside. Then came another force: Leiden University.

The university was founded in 1575. In 1581, the former convent church of the White Nuns at Rapenburg 73 became its principal Academy Building. From that point onward, the canal accumulated institutions of knowledge. The university. The Hortus botanicus.

Bibliotheca Thysiana. Siebold's Japanese collections. The National Museum of Antiquities. Professors' homes. Student life. A walk along the Rapenburg therefore becomes something much larger than a canal walk. You are moving through several centuries of Leiden's intellectual infrastructure.

But avoid turning that into a simple celebration. The wealth of early modern Leiden came from trade and its enormous textile economy. University, urban government, commercial networks and later colonial institutions intersected. Leiden University now researches those connections itself, including relationships between academic office, textile interests and colonial trading organisations.

So do not ask only: “Which house is the most beautiful?” Ask: Who could afford to live here? Who gained access to education? Where did the wealth behind these façades come from? Who was excluded? The Rapenburg began as a boundary. Later it became a place where wealth, education, collections and institutional power were concentrated.

Perhaps that is the best way to understand it. Not as one monument... but as an entire history of Leiden... stretched along a canal.`,
    de: `Betrachten Sie die Fassaden. Hohe Fenster. Bäume. Wasser. Universitätsgebäude. Museen. Das Rapenburg wirkt, als sei es schon immer die repräsentative akademische Gracht Leidens gewesen. Das stimmt nicht. Ursprünglich lag hier... der Stadtrand.

Um 1250 wurde Leiden nach Süden erweitert. Rapenburg und Steenschuur entstanden als Verteidigungsgraben. Auf einer Seite lag die Stadt. Auf der anderen Seite begann das Außengebiet. Wo heute Studenten mit dem Fahrrad fahren... endete Leiden.

Dann wuchs die Stadt erneut. Zwischen ungefähr 1385 und 1389 wurde die Verteidigung weiter nach Süden verlegt. Das Rapenburg verlor seine Funktion als äußere Stadtgrenze und lag plötzlich innerhalb der erweiterten Stadt. Aus militärischer Infrastruktur konnte Wohnraum werden.

Und später: Prestige. Im 17. Jahrhundert zogen wohlhabende Kaufleute, Textilfamilien, Regenten und Professoren an die Gracht. Untersuchungen historischer Haushaltsinventare zeigen, dass sich einige der bedeutendsten privaten Leidener Kunstsammlungen in Häusern am Rapenburg befanden.

Dann kam eine zweite Entwicklung hinzu: die Universität. Die Universität Leiden wurde 1575 gegründet. Seit 1581 dient die ehemalige Klosterkirche der Witte Nonnen am Rapenburg 73 als Akademiegebäude. Damit entstand entlang der Gracht eine außergewöhnliche Konzentration von Wissen.

Professoren. Studenten. Bücher. Pflanzen. Sammlungen. Museen. Hortus botanicus. Bibliotheca Thysiana. SieboldHuis. Rijksmuseum van Oudheden. Auf nur ungefähr einem Kilometer begegnen Ihnen mehrere Jahrhunderte Wissenschaftsgeschichte. Doch die Geschichte besteht nicht nur aus schönen Universitätsgebäuden.

Leidens Reichtum beruhte stark auf Handel und Textilindustrie. Stadtverwaltung, Universität, Kaufleute und später koloniale Netzwerke waren miteinander verbunden. Auch die Universität selbst untersucht heute diese historischen Verflechtungen.

Schauen Sie deshalb nicht nur auf die schönste Fassade. Fragen Sie: Wer konnte hier wohnen? Wer durfte studieren? Woher stammte der Reichtum? Wer blieb draußen? Das Rapenburg begann als Grenze. Später wurde es ein Ort, an dem sich Wohlstand und Wissen konzentrierten. Eine ganze Stadtgeschichte... entlang eines einzigen Wasserlaufs.`,
  }),
  L040: edition({
    nl: `Ga aan de waterkant staan. En kijk niet eerst naar de huizen. Kijk naar het water zelf. Want voordat Leiden kerken had... voordat er een universiteit was... voordat de Breestraat vol winkels stond... was hier al de Rijn. Ten oosten van Leiden splitst de rivier zich in twee armen.

De noordelijke arm noemen we de Oude Rijn. De zuidelijke arm de Nieuwe Rijn. In het centrum komen die twee waterlopen weer samen, ongeveer in het historische gebied rond de Waag en de Burcht. Onderzoek naar het oudste Leiden laat zien dat hier zelfs meerdere rivierlopen bij elkaar kwamen. Juist dit rivierlandschap vormde één van de belangrijkste voorwaarden voor het ontstaan van de nederzetting die uiteindelijk Leiden werd.

De namen kunnen verwarrend zijn. “Nieuwe Rijn” klinkt alsof iemand deze waterweg eeuwen later volledig heeft gegraven. Zo eenvoudig is het niet. Beide armen behoren tot het historische Rijnsysteem. De rivier veranderde door de eeuwen heen van loop, breedte en betekenis.

Voor de afdamming van de Rijn bij Wijk bij Duurstede in 1122 was dit bovendien onderdeel van een veel belangrijkere natuurlijke rivierverbinding dan tegenwoordig. Kijk nu naar de straten naast het water. Dat is geen toeval. Water was eeuwenlang een verkeersweg.

Een schip kon enorme hoeveelheden goederen vervoeren die over land veel moeilijker te verplaatsen waren. Graan. Hout. Bier. Vis. Groente. Fruit. Textielgrondstoffen. Bouwmateriaal. Bij de Waag, waar Mare, Oude Rijn en Nieuwe Rijn samenkomen, konden goederen worden gelost, gewogen en belast.

De stad verdiende dus letterlijk aan wat over het water voorbij kwam. De eerste waag stond hier al in de vijftiende eeuw; de huidige Waag uit 1657 werd juist op dit handelsknoppunt gebouwd. En handel betekende regels. Historische Leidse buurtarchieven laten bijvoorbeeld zien dat er aan de Nieuwe Rijn zelfs conflicten ontstonden over appelschepen die de ruimte voor winkeliers en marktkooplieden blokkeerden.

Het stadsbestuur bepaalde vervolgens waar die schepen wel en niet mochten afmeren. Dat klinkt klein. Maar het vertelt iets groots. De Rijn was geen romantisch decor. Het was infrastructuur. Een laadplaats. Een markt. Een verkeersader. Een bron van inkomsten.

En dat karakter is niet helemaal verdwenen. Iedere woensdag en zaterdag wordt rond de Nieuwe Rijn, Botermarkt en Vismarkt nog steeds markt gehouden. De zaterdagmarkt telt tegenwoordig ongeveer tweehonderd kramen. Natuurlijk komen de meeste producten nu niet meer per houten schuit aan.

Maar de functie blijft herkenbaar: mensen, handel, voedsel, water en stad... op dezelfde plek. Kijk tenslotte richting de Burcht. Daar begrijp je waarom juist hier een nederzetting kon groeien. Twee rivierarmen. Hoger rivierland. Een strategisch punt.

Water dat mensen vervoerde... maar ook goederen, geld, informatie en gevaar. Leiden werd niet toevallig een waterstad. Het water was er eerst.`,
    en: `Stand beside the water. Do not begin by looking at the houses. Look at the river. Because before Leiden had monumental churches... before the university... before the shopping streets... the Rhine was already here. East of Leiden, the river divides into two branches.

The northern branch is known as the Oude Rijn, the Old Rhine. The southern branch is the Nieuwe Rijn, the New Rhine. Inside Leiden, the two come together again in the historic centre, around the area of the Waag and the Burcht. Research into early Leiden shows that several watercourses converged in this small area.

That river landscape was one of the essential conditions from which the settlement that became Leiden developed. The names can be misleading. “New Rhine” sounds as though the entire southern branch was simply dug recently by human hands.

The history is more complicated. Both belong to the old Rhine system, whose channels changed over centuries. Before the Rhine was dammed upstream at Wijk bij Duurstede in 1122, this water system formed part of a much more significant natural river route.

Now look at the streets beside the river. Urban life concentrated here for a reason. For centuries, water was one of the most efficient forms of transport. A boat could carry quantities of goods that were extremely difficult to move over muddy roads.

Grain. Timber. Beer. Fish. Fruit. Building materials. Raw materials for industry. At the location of the Waag, the Mare, Oude Rijn and Nieuwe Rijn created a commercial junction. Goods could be unloaded, officially weighed and taxed. A weighing house stood here from the fifteenth century; the present monumental Waag was built in 1657 precisely in this trading landscape.

Trade also created congestion and regulation. Historic Leiden neighbourhood records even describe disputes about boats loaded with apples obstructing traders along the Nieuwe Rijn. The city authorities responded by regulating where those boats could moor.

It sounds like a minor administrative dispute. But it reveals what the river really was. Not decoration. Infrastructure. A marketplace. A loading zone. A transport network. A source of municipal income. That commercial function has never disappeared completely.

Every Wednesday and Saturday, Leiden's city-centre market still spreads around the Nieuwe Rijn, Botermarkt and Vismarkt. The Saturday market now contains roughly two hundred stalls. The goods may arrive by truck rather than wooden barge... but the relationship between market and river survives.

Finally, look toward the Burcht. This is where Leiden's geography begins to make sense. Two branches of a river. Slightly higher ground. A strategic crossing point. Water moving people... goods... news... wealth... and sometimes danger. Leiden did not happen to become a city of water. The water came first.`,
    de: `Stellen Sie sich ans Wasser. Schauen Sie zunächst nicht auf die Häuser. Schauen Sie auf den Fluss. Denn bevor Leiden große Kirchen besaß... bevor es eine Universität gab... bevor Einkaufsstraßen entstanden... war hier bereits der Rhein.

Östlich von Leiden teilt sich der Fluss in zwei Arme. Der nördliche heißt Oude Rijn — Alter Rhein. Der südliche Nieuwe Rijn — Neuer Rhein. Im historischen Zentrum vereinigen sich beide Arme wieder, ungefähr im Gebiet zwischen Waag und Burcht.

Forschungen zur frühen Stadtgeschichte zeigen sogar, dass hier mehrere Wasserläufe zusammentrafen. Gerade dieses Flusssystem war eine entscheidende Voraussetzung für die Entstehung Leidens. Die Namen können täuschen. „Nieuwe Rijn“ klingt nach einem vollständig neu gegrabenen Kanal.

So einfach ist die Geschichte nicht. Beide Wasserläufe gehören zum historischen Rheinsystem, dessen Verlauf sich über Jahrhunderte verändert hat. Bevor der Rhein 1122 bei Wijk bij Duurstede abgedämmt wurde, war dieses Flusssystem außerdem wesentlich bedeutender als Verkehrsweg.

Sehen Sie jetzt auf die Straßen entlang des Wassers. Dort konzentrierte sich Handel. Ein Schiff konnte wesentlich größere Mengen transportieren als ein Wagen auf schlechten Straßen. Getreide. Holz. Bier. Fisch. Obst. Baumaterial. Rohstoffe.

Bei der Waag trafen Mare, Oude Rijn und Nieuwe Rijn zusammen. Waren konnten hier gelöscht, offiziell gewogen und besteuert werden. Bereits im 15. Jahrhundert stand hier eine Waage; das heutige Gebäude stammt von 1657. Handel brachte jedoch auch Regeln mit sich.

Historische Leidener Quellen berichten beispielsweise über Apfelschiffe an der Nieuwe Rijn, die Händlern den Platz versperrten. Die Stadtverwaltung legte deshalb fest, wo diese Schiffe anlegen durften. Eine kleine Geschichte... mit großer Bedeutung.

Der Rhein war kein romantischer Hintergrund. Er war Infrastruktur. Markt. Hafen. Transportweg. Einnahmequelle. Ein Teil dieser Funktion besteht bis heute. Jeden Mittwoch und Samstag findet rund um Nieuwe Rijn, Botermarkt und Vismarkt der Leidener Wochenmarkt statt. Die Samstagsausgabe umfasst heute ungefähr zweihundert Stände.

Die Waren kommen heute meist nicht mehr per Holzschiff. Doch Markt und Wasser gehören weiterhin zusammen. Blicken Sie zum Schluss in Richtung Burcht. Zwei Flussarme. Ein strategischer Ort. Etwas höherer Boden. Transport. Handel. Menschen.

Information. Leiden wurde nicht zufällig zur Wasserstadt. Der Fluss war zuerst da.`,
  }),
  L041: edition({
    nl: `Kijk naar het plein. Terrassen. Fietsen. Boten. Mensen die wachten op een rondvaart. Misschien klinkt er muziek. Nu moet je één ding toevoegen aan dat beeld: dieren. Heel veel dieren. Runderen. Schapen. Lammeren. Varkens. Want de naam Beestenmarkt is geen gezellig historisch etiket.

Dit plein was daadwerkelijk gemaakt voor de veemarkt. De huidige driehoekige Beestenmarkt ontstond bij de grote Leidse stadsuitbreiding van 1611. Hier, tussen de weg richting Rijnsburg — de huidige Steenstraat — en de toenmalige stadsrand werd ruimte gereserveerd voor handel in vee.

En dat was geen nieuw soort handel. Leiden had al eerder een veemarkt. Voor 1611 vond die plaats dichter bij de oude stad, rond het gebied tussen Noordrundersteeg en Zuidrundersteeg. Toen Leiden groeide, verhuisde de markt mee. Dat is eigenlijk heel logisch.

Honderden dieren wil je niet midden in de smalste straten hebben. Ze moesten worden aangevoerd. Vastgezet. Bekeken. Verkocht. En daarna weer afgevoerd. Probeer je de geluiden eens voor te stellen. Geen terrasgesprekken. Maar geloei. Geblaat.

Handelaren die prijzen roepen. Hoefslagen op straat. En natuurlijk... de geur. Er bestond zelfs een officiële marktbel. In 1734 liet de gemeente op de Beestenmarkt een klokkenstoel bouwen. De bel gaf aan wanneer de handel mocht beginnen.

Na het eerste luiden mochten eerst de stedelijke slagers kopen. Pas na een tweede luiding konden andere handelaren beginnen. Dat kleine systeem vertelt veel. Een markt was geen chaos. De stad organiseerde wie wanneer mocht kopen. Welke groepen voorrang kregen.

En waar de handel plaatsvond. Op deze Beestenmarkt werden volgens historische documentatie vooral schapen en lammeren verkocht, maar ook runderen en varkens. Later werd de handel te groot en verspreidde hij zich. In de negentiende eeuw verschoof een belangrijk deel van de veemarkt naar de brede straat op de plaats van de gedempte Westdwarsgracht.

Daarom heet die straat vandaag nog altijd: Nieuwe Beestenmarkt. De marktbel hier werd uiteindelijk overbodig. In 1927 kreeg de bel een nieuwe bestemming op de Kaasmarkt. En toen veranderde het plein opnieuw. Dieren verdwenen. Auto's kwamen.

Nog maar enkele tientallen jaren geleden werd een groot deel van dit plein gebruikt om auto's te parkeren. Daarna verschoof het steeds sterker naar verblijfsruimte, horeca en toerisme. De gemeente omschrijft de Beestenmarkt inmiddels als één van de zichtbare ontmoetingsplekken tussen station en binnenstad.

Tegenwoordig vertrekken hier rondvaartboten. Mensen eten op terrassen. En tijdens grote stadsfeesten wordt het gebied opnieuw druk. Dus kijk naar de open ruimte. Leiden heeft niet veel grote pleinen. Dat deze driehoek open bleef... komt rechtstreeks voort uit zijn economische functie.

Een plein om dieren te verhandelen werd een plein om mensen te ontmoeten. Maar de naam bleef. Beestenmarkt.`,
    en: `Look across the square. Café terraces. Bicycles. Tour boats. People meeting friends. Now add one missing element: animals. Large numbers of them. Cattle. Sheep. Lambs. Pigs. The name Beestenmarkt literally means animal market, and it is not a nostalgic invention.

The present triangular square was created during Leiden's major urban expansion of 1611. The open ground between the road toward Rijnsburg — today's Steenstraat — and the city's defensive edge was designated for livestock trading. Livestock markets already existed elsewhere in Leiden.

Before the new square was created, cattle trading took place closer to the older city in an area remembered by names such as Noordrundersteeg and Zuidrundersteeg. When the city expanded, the market moved. That made practical sense. Large numbers of animals required space.

They had to arrive. Wait. Be inspected. Be sold. And leave again. Imagine the soundscape. Not café conversation. Cattle. Sheep. Traders shouting. Hooves. And, inevitably... the smell. The market even had an official bell. In 1734, Leiden's city government constructed a bell frame on the Beestenmarkt.

The bell regulated the beginning of trade. After the first ringing, city butchers were allowed to make purchases. Only after the second ringing could other traders enter the market. That detail reveals how regulated a historic market could be.

The city controlled timing and access. Historical documentation says sheep and lambs were especially important here, although cattle and pigs were also traded. Eventually, livestock trading outgrew this single square. During the nineteenth century, an important part of the market shifted to the wide street created after the Westdwarsgracht was filled.

That location still bears the name: Nieuwe Beestenmarkt — New Animal Market. The old market bell became unnecessary and in 1927 was transferred to the Kaasmarkt. Then the square changed again. Animals disappeared. Cars arrived. Only a few decades ago, large areas of the Beestenmarkt were used for parking.

More recently, the square has increasingly become pedestrian public space, hospitality area and meeting point. Leiden's municipality now describes it as one of the city's visible central meeting areas between the railway station and the historic centre.

Canal cruises leave from here. Restaurants surround the square. Major city events still fill the space with crowds. So look again at the unusual openness. Leiden has relatively few large central squares. This one survived because it once needed enough room... for animals.

The livestock are gone. The market function changed. But the name remains. Beestenmarkt.`,
    de: `Sehen Sie über den Platz. Terrassen. Fahrräder. Ausflugsboote. Menschen. Und fügen Sie jetzt in Gedanken etwas hinzu: Tiere. Sehr viele Tiere. Rinder. Schafe. Lämmer. Schweine. Der Name Beestenmarkt bedeutet wörtlich Tiermarkt. Und genau dafür wurde dieser Platz genutzt.

Die heutige dreieckige Beestenmarkt entstand während der großen Leidener Stadterweiterung von 1611. Zwischen dem Weg Richtung Rijnsburg — heute Steenstraat — und der damaligen Stadtgrenze wurde eine offene Fläche für den Viehhandel angelegt.

Viehhandel gab es in Leiden schon vorher. Der ältere Markt lag weiter im historischen Zentrum. Mit dem Wachstum der Stadt wurde er verlegt. Das war praktisch. Große Mengen Tiere brauchten Platz. Ankunft. Kontrolle. Verkauf. Abtransport.

Stellen Sie sich die Geräusche vor. Nicht Stimmen von Cafébesuchern. Sondern Muhen. Blöken. Händler. Hufe. Und natürlich Geruch. Der Markt besaß sogar eine eigene Glocke. 1734 errichtete die Stadt auf dem Platz einen Glockenstuhl. Nach dem ersten Läuten durften zunächst die Leidener Fleischer einkaufen.

Erst nach dem zweiten Läuten waren andere Händler an der Reihe. Die Stadt regelte also sogar die Reihenfolge des Handels. Vor allem Schafe und Lämmer wurden hier verkauft, daneben auch Rinder und Schweine. Im 19. Jahrhundert verlagerte sich ein großer Teil des Viehhandels auf eine neue breite Straße, die nach dem Zuschütten der Westdwarsgracht entstanden war.

Daher heißt sie bis heute: Nieuwe Beestenmarkt. Die alte Marktglocke verlor ihre Funktion und wurde 1927 zur Kaasmarkt versetzt. Danach veränderte sich der Platz erneut. Tiere verschwanden. Autos kamen. Noch vor einigen Jahrzehnten wurde ein großer Teil als Parkplatz benutzt.

Heute dominieren Gastronomie, Fußgänger, Fahrräder und Tourismus. Die Stadt betrachtet die Beestenmarkt inzwischen als wichtigen Treffpunkt zwischen Bahnhof und Innenstadt. Sehen Sie auf die offene Fläche. Leiden besitzt nur wenige große Plätze.

Dass gerade dieser Platz offen blieb... verdankt er seiner früheren Funktion. Aus einem Ort für Tierhandel wurde ein Ort für Menschen. Der Name blieb. Beestenmarkt.`,
  }),
  L042: edition({
    nl: `Kijk omhoog. Niet naar een kerktoren. Niet naar een middeleeuwse stadspoort. Maar naar beton... baksteen... staal... silo's. Dit is óók monumentaal Leiden. De Meelfabriek. Hier draaide vanaf het einde van de negentiende eeuw één van de belangrijkste industriële bedrijven van de stad.

Op 1 mei 1884 richtten molenaar Adriaan Jacob Koole en graanhandelaar Arie de Koster sr. de firma De Koster & Co. op. Aan de Zijlsingel bouwden zij een moderne stoommeelfabriek. De Leidse architect W.C. Mulder kreeg een belangrijke rol bij de eerste fabrieksgebouwen en latere uitbreidingen.

Waarom hier? Kijk naar de singel. Graan kwam per schip. Een fabriek naast open vaarwater kon lading direct ontvangen. De Meelfabriek gebruikte bovendien moderne technieken voor zijn tijd, waaronder pneumatisch lossen van graan en vroege elektrische verlichting.

Dit was geen romantische windmolen. Het was industriële productie. Machines namen werk over dat eeuwen eerder veel kleinschaliger was uitgevoerd. Graan kwam binnen. Werd gereinigd. Gemalen. Opgeslagen. Als meel en bloem weer afgevoerd. En het complex bleef groeien.

Daarom zien de gebouwen er ook niet allemaal hetzelfde uit. Dit is geen fabriek die in één jaar door één architect werd neergezet. Het terrein is bijna een geschiedenisboek van industrieel bouwen. De Rijksdienst beschrijft bijvoorbeeld het ketelhuis uit 1896 en het silogebouw uit 1904 als de oudste nog bestaande delen van het beschermde complex.

Later kwamen grote functionalistische gebouwen van onder anderen architect B. Buurman. Na de Tweede Wereldoorlog draaide de fabriek op enorme schaal. Eind jaren vijftig werkten ongeveer 150 productiemedewerkers hier aan ongeveer 420 ton bloem per dag.

Volgens de bedrijfsgeschiedenis was dat voldoende voor ongeveer 750.000 broden per dag — meel voor naar schatting twintig procent van de Nederlandse bevolking. Denk daar even over na. Dit ene complex in Leiden... meel voor honderdduizenden broden.

In 1964 werd De Sleutels overgenomen door het Rotterdamse Meneba. En in 1988 stopte de productie in Leiden. Niet omdat iedere machine ineens waardeloos was. Het bedrijf concentreerde zijn productie elders. Toen begon een tweede strijd. Niet om meel.

Maar om de gebouwen. Sloop lag serieus op tafel. Industrieel erfgoed werd toen nog veel minder vanzelfsprekend gewaardeerd dan een zeventiende-eeuws grachtenpand. Monumentenbeschermers vochten voor behoud. Op 26 februari 2001 werden beschermde onderdelen officieel in het Rijksmonumentenregister ingeschreven.

Daarna begon een transformatie die tientallen jaren duurt. De Zwitserse architect Peter Zumthor ontwikkelde vanaf 2002 het idee “Back to the Bones”: haal weg wat niet essentieel is... en laat de krachtige industriële structuur spreken. Sinds 2015 werkt Studio Akkerhuis als hoofdarchitect aan de verdere transformatie.

Landschapsontwerpers, waaronder Piet Oudolf, spelen eveneens een rol. En kijk nu opnieuw. Mensen wonen waar machines stonden. Er is een tuin. Nieuwe gebouwen staan naast oude fabrieksdelen. Onder meer delen rond het toekomstige hotel zijn nog in ontwikkeling.

Dat maakt dit misschien wel het interessantste moment om hier te staan. Je kijkt tegelijkertijd naar: industrie die verdwenen is... erfgoed dat behouden bleef... en een nieuwe stadswijk die nog gebouwd wordt. De Meelfabriek is dus geen monument omdat de tijd hier stilstond. Juist het tegenovergestelde. Bijna alles hier veranderde.`,
    en: `Look upward. Not at a church tower. Not at a medieval gateway. At concrete... brick... steel... silos. This is also monumental Leiden. De Meelfabriek — the Flour Factory. From the late nineteenth century, this complex became one of Leiden's major industrial sites.

On 1 May 1884, miller Adriaan Jacob Koole and grain merchant Arie de Koster Sr. established the company De Koster & Co. They created a modern steam-powered flour mill beside the Zijlsingel. Leiden architect W.C. Mulder became closely involved in the early factory architecture and subsequent expansion.

Why build here? Look at the canal. Grain arrived by boat. Locating the factory beside navigable water allowed bulk cargo to reach the industrial site directly. The company embraced new technology, including pneumatic grain unloading and relatively early electric lighting.

This was no romantic traditional windmill. It was industrial production. Grain entered. It was cleaned. Milled. Stored. Processed flour left again. The factory continued expanding. That is why the buildings do not share one appearance. De Meelfabriek is not a single building designed once by one architect.

It is almost a catalogue of industrial construction. The Dutch national heritage register identifies a boiler house from 1896 and silo building from 1904 among the oldest surviving protected structures. Later decades produced large functional industrial buildings designed by architects including B. Buurman.

After the Second World War, production reached enormous levels. By the late 1950s, roughly 150 production workers were producing around 420 tonnes of flour each day. According to the factory's historical documentation, that represented enough flour for roughly 750,000 loaves of bread every day and around one fifth of national demand.

Consider the scale. One industrial complex in Leiden... feeding a significant part of the Netherlands. In 1964, the company was acquired by the Rotterdam-based Meneba group. In 1988, Leiden production ended as Meneba consolidated operations elsewhere.

Then another struggle began. Not over flour... but over the buildings. Demolition was seriously considered. Industrial architecture was not yet valued as automatically as an old church or canal house. Heritage campaigners fought for preservation.

Protected components of the complex were formally entered in the national monuments register on 26 February 2001. A long redevelopment followed. Beginning in 2002, Swiss architect Peter Zumthor developed a masterplan philosophy known as “Back to the Bones”: remove unnecessary additions, reveal the strength of the industrial structure, and adapt rather than imitate.

Since 2015, Studio Akkerhuis has served as lead architect for the continuing redevelopment. Landscape designer Piet Oudolf is also involved in the public landscape. Now look again. People live where machines once operated. A public garden has opened.

New architecture stands beside industrial monuments. Several buildings, including parts planned for the hotel, are still under development. That makes this a particularly interesting time to visit. You are seeing three periods simultaneously: industry that has disappeared... heritage that survived... and a new piece of Leiden still taking shape.

De Meelfabriek is not a monument because nothing changed. It is a monument precisely because... change never stopped.`,
    de: `Schauen Sie nach oben. Nicht auf einen Kirchturm. Nicht auf ein mittelalterliches Stadttor. Sondern auf Beton... Backstein... Stahl... Silos. Auch das ist monumentales Leiden. De Meelfabriek. Seit dem späten 19. Jahrhundert befand sich hier einer der bedeutenden Industriestandorte der Stadt.

Am 1. Mai 1884 gründeten der Müller Adriaan Jacob Koole und der Getreidehändler Arie de Koster sr. die Firma De Koster & Co. An der Zijlsingel entstand eine moderne Dampfmühle. Der Leidener Architekt W.C. Mulder spielte beim frühen Fabrikbau und bei späteren Erweiterungen eine wichtige Rolle.

Warum gerade hier? Sehen Sie auf das Wasser. Getreide kam per Schiff. Der Standort an einer befahrbaren Singel ermöglichte direkten Massentransport. Die Fabrik nutzte für ihre Zeit moderne Technik, darunter pneumatische Getreideentladung und frühe elektrische Beleuchtung.

Das war keine romantische Windmühle. Es war Industrie. Getreide kam an. Wurde gereinigt. Gemahlen. Gelagert. Mehl verließ die Fabrik wieder. Der Betrieb wuchs ständig. Deshalb sehen die Gebäude so unterschiedlich aus. Die Meelfabriek ist kein einzelnes Bauwerk aus einem einzigen Jahr.

Sie dokumentiert verschiedene Generationen industrieller Architektur. Das Rijksmonumentenregister nennt unter anderem das Ketelhuis von 1896 und ein Silogebäude von 1904 als frühe erhaltene Teile. Später kamen große funktionalistische Gebäude von Architekten wie B. Buurman hinzu.

Nach dem Zweiten Weltkrieg erreichte die Produktion enorme Größenordnungen. Ende der 1950er Jahre stellten ungefähr 150 Produktionsarbeiter täglich etwa 420 Tonnen Mehl her. Nach Angaben der Fabrikgeschichte reichte das für ungefähr 750.000 Brote pro Tag und entsprach rund einem Fünftel des niederländischen Bedarfs.

1964 übernahm Meneba aus Rotterdam den Betrieb. 1988 endete die Produktion in Leiden. Danach drohte der Abriss. Industriebauten galten noch längst nicht selbstverständlich als schützenswertes Kulturerbe. Denkmalpfleger kämpften um den Erhalt.

Am 26. Februar 2001 wurden geschützte Teile offiziell in das niederländische Rijksmonumentenregister eingetragen. Ab 2002 entwickelte der Schweizer Architekt Peter Zumthor das Konzept „Back to the Bones“. Die industrielle Grundstruktur sollte sichtbar bleiben.

Seit 2015 leitet Studio Akkerhuis die weitere architektonische Transformation. Auch der Landschaftsgestalter Piet Oudolf ist beteiligt. Heute wohnen Menschen in ehemaligen Fabrikgebäuden. Ein Garten ist entstanden. Neubauten ergänzen die Monumente.

Unter anderem zukünftige Hotelbereiche befinden sich weiter in Entwicklung. Sie sehen also nicht einfach eine alte Fabrik. Sie sehen einen Ort... an dem Industriegeschichte gerade in eine neue Stadtlandschaft verwandelt wird.`,
  }),
  L043: edition({
    nl: `Kijk op de hoek van de Lokhorststraat en de Schoolsteeg naar de gevel. Toen de jonge Rembrandt hier naar school ging, was dit schoolgebouw nog maar een paar jaar oud. In 1599 had het een eerdere school op dezelfde plek vervangen.

Stel je een ochtend in dit gebouw voor. Een jongen van een jaar of tien buigt zich over een rij Latijnse woorden. Bij elk woord hoort een uitgang. Eén letter kan bepalen wie in een zin iets doet en wie iets ondergaat.

De Latijnse School kende in Rembrandts tijd zes klassen. Een groot deel van de lessen draaide om grammatica. Wie de taal beheerste, kon verder studeren aan de universiteit. Voor veel ouders lag daar een loopbaan als predikant of geleerde in het verschiet.

Rembrandt koos voor het schildersatelier. Zijn school en de Langebrug, waar je meer over zijn leermeester te weten komt, liggen nog altijd op loopafstand van elkaar.`,
    en: `Stand at the corner of Lokhorststraat and Schoolsteeg and look at the façade. When Rembrandt came here as a schoolboy, this was still a fairly new building. In 1599 it had replaced an earlier school on the same spot. Imagine a morning inside. A boy of about ten leans over a list of Latin words. Each word has an ending. A single letter can tell you who performs an action and who is on the receiving end.

In Rembrandt’s time the Latin School had six classes. Much of the teaching was devoted to grammar. Mastering Latin prepared pupils for university. Many parents could imagine their sons becoming ministers or scholars. Rembrandt chose the painter’s workshop. His school and Langebrug, where you can learn about his teacher, are still just a short walk apart.`,
    de: `Schau an der Ecke Lokhorststraat und Schoolsteeg zur Fassade hinauf. Als Rembrandt hier zur Schule ging, war dieses Schulgebäude noch recht neu. Es hatte 1599 eine ältere Schule am selben Ort ersetzt. Stell dir einen Vormittag im Klassenzimmer vor. Ein Junge von etwa zehn Jahren beugt sich über eine Liste lateinischer Wörter. Jedes Wort hat eine Endung. Ein einziger Buchstabe kann anzeigen, wer handelt und wem etwas geschieht.

Zu Rembrandts Zeit hatte die Lateinschule sechs Klassen. Ein großer Teil des Unterrichts galt der Grammatik. Wer Latein beherrschte, war auf das Studium vorbereitet. Viele Eltern sahen in ihren Söhnen schon künftige Geistliche oder Gelehrte.

Rembrandt entschied sich für die Malerei. Von seiner Schule bis zur Langebrug, wo du mehr über seinen Lehrmeister erfährst, sind es nur ein paar Gehminuten.`,
  }),
  L044: edition({
    nl: `Blijf op de Hooglandse Kerkgracht en kijk hoe ver de gevel doorloopt. Hoeveel kinderen zouden hier tegelijk hebben gewoond? Voordat het weeshuis hierheen verhuisde, woonden de kinderen in een rij panden aan de Breestraat. Het begon daar met een kantoor en een pakhuis. In de loop van de jaren werden er steeds meer huizen naast gekocht. In 1583 woonden er 49 kinderen.

Dat jaar verhuisden ze naar deze plek. De stad had een bestaand gasthuis laten verbouwen. Het gebouw kreeg een nieuwe bestemming die tot 1961 zou blijven bestaan.

Daarachter schuilt een verandering in de schaal van de stad. Terwijl de textielnijverheid groeide, groeide ook de vraag naar opvang. In deze gebouwen sliepen kinderen, aten ze samen en kregen ze onderwijs. Kijk nog eens langs die lange gevel. Voor generaties Leidse kinderen was dit hun adres.`,
    en: `Stay on Hooglandse Kerkgracht and look along the façade. How many children might have lived behind those windows at once? Before the orphanage moved here, the children lived in a row of houses on Breestraat. The institution started there with an office and a warehouse. As the years passed, it acquired more of the neighbouring houses. In 1583 there were 49 children.

That year they moved here. A former hospital had been adapted for them. The building would serve as an orphanage until 1961. The scale of this place reflects the changing city. As Leiden’s textile industry grew, so did the need for care. Within these walls children slept, ate together and took lessons. Look along the façade again. For generations of children in Leiden, this was their address.`,
    de: `Bleib an der Hooglandse Kerkgracht stehen und lass den Blick die lange Fassade entlangwandern. Wie viele Kinder mögen hier gleichzeitig gewohnt haben? Vor dem Umzug lebten die Kinder in einer Häuserzeile an der Breestraat. Dort hatte die Einrichtung zunächst ein Büro und ein Lager. Im Laufe der Jahre kamen immer mehr Nachbarhäuser hinzu. 1583 lebten dort 49 Kinder.

In jenem Jahr zogen sie hierher. Ein ehemaliges Hospital war für sie umgebaut worden. Bis 1961 diente das Gebäude als Waisenhaus. Die Größe der Anlage erzählt vom Wandel der Stadt. Mit der Textilindustrie wuchs auch der Bedarf an Betreuung. Hinter diesen Fenstern schliefen Kinder, aßen gemeinsam und hatten Unterricht. Schau noch einmal die Fassade entlang. Für Generationen von Kindern in Leiden war das hier ihre Adresse.`,
  }),
};

export function getLocationStory(id: string): LocationStory | undefined {
  return Object.hasOwn(locationStories, id) ? locationStories[id] : undefined;
}
