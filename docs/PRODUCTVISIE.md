# CityWalkStories | productkeuzes van Lucas

Lees dit document bij een volgende werksessie. Lokale code, een productie-uitrol en een gecontroleerde wandeling op straat hebben elk hun eigen status.

## Wat de bezoeker moet kunnen

CityWalkStories helpt toeristen op hun eigen tempo een stad te ontdekken. Begin met Leiden en houd de naam onafhankelijk van de stad. Een bezoeker kan alleen, met een partner, met vrienden of met het gezin wandelen, op elk gewenst moment pauzeren en op een rustige plek bij een monument het verhaal openen. De telefoon is het primaire apparaat. Houd de interface eenvoudig, met goed leesbare teksten, rustige beelden, duidelijke prijzen en knoppen die met één hand bruikbaar zijn.

De terugkerende proef is een toerist bij de Waag. Na een bewuste locatiekeuze begint het bezoek daar. Wie geen locatie deelt kan ieder vast startpunt zelf aanwijzen. Toon één standaardwandeling, **Het beste van Leiden**, met de duur op **Hele route**. Er is geen keuze uit thema’s. De dertien haltes staan in [de routeplanner](../src/lib/walk-planner.ts). Op de rondwandeling bepaalt het startpunt bij welke halte je instapt. Alleen wie dat wil, kort de wandeling in of past hem aan met swipes, favorieten of pauzes. Houd rekening met eerder bezochte plekken en gebruik de straten en bruggen. Geef de extra tijd van een omweg aan. Maak terugkeren, overslaan en hervatten makkelijk. Klikken op de bestemming moet keuze bieden tussen Google Maps en Apple Kaarten. De gebruiker bevestigt een bezoek.

Leg op een swipkaart meteen uit waarom de plek er is of wat er gebeurde. Kies waar mogelijk één concreet menselijk verhaal. Bij de Burcht is dat de vlucht van gravin Ada in 1203. Ga uit van bezoekers die geen Leidse straatnamen kennen. Gebruik herkenbare details voor de weg naar de ingang. Bewaar straatnamen voor adres en navigatie.

## Hoe we het uitje presenteren

CityWalkStories is een betaalde gids waarmee bezoekers zelf een dagje uit in de stad plannen. Begin op de homepage, in zoekresultaten en in teksten voor partners die naar ons linken met wat de bezoeker onderweg beleeft. Bezoekers kunnen een openbaar voorbeeld lezen. Wie een gratis account maakt, kan de welkomstfilm en de film van één zelfgekozen halte bekijken. Zet de toegangsvoorwaarden erbij waar iemand kiest om te lezen, te kijken of verder te wandelen.

Een voorbeeld voor een vermelding bij een hotel of een gezinsblog is [Plan je eigen dagje Leiden met CityWalkStories](https://citywalkstories.com/nl/leiden).

> Begin je wandeling waar je wilt. Bij De Burcht ontdek je waarom gravin Ada hier haar toevlucht zocht. Met kinderen kun je onderweg speurvragen oplossen. Tijd voor een ijsje aan de gracht? Neem pauze en wandel verder wanneer het jullie uitkomt.

Kies voor een verwijzing de pagina die bij de lezers past, bijvoorbeeld [Leiden met kinderen](https://citywalkstories.com/nl/blog/leiden-with-children) voor gezinnen. Houd de keuze voor één standaardwandeling herkenbaar. Laat de carrousel zien hoe het plannen, wandelen en ontdekken werkt en maak duidelijk welke functies bij de betaalde gids horen.

## Toegang tot de gids

| Bezoeker | Wat is beschikbaar? |
| --- | --- |
| Zonder account | Op `/sample` het verhaal en de kijkvraag van De Burcht. Ook praktische bezoekinformatie, korte routevoorbeelden, losse tickets en Schaapsvishandel zijn openbaar. |
| Ingelogd met een gratis account | Op `/trial` de welkomstfilm en, na bevestiging, de film van één gekozen halte. Inclusief de bijbehorende audiogidsen en ondertitels. |
| Ingelogd met gidsrechten | De hele wandeling, planner, interactieve kaart, fotolocaties, speuropdrachten, overige verhalen en alle vrijgegeven films en audiogidsen. |

De volledige route, de kaart en de gidsverhalen bij de Vismarkt en de Koornbrug vereisen gidsrechten. Bij de volledige wandeling kies je zelf waar je begint. De introductieprijs is € 6,99 per persoon. Lucas koppelt later de betaling. Tot die tijd staat de verkoop uit. Toon het aanbod vóór de proeffilm op het dashboard en in Mijn account. Een eenmalig verzoek om bericht bij de verkoopstart staat los van de nieuwsbrief.

## Na het inloggen

- Een bestaande gebruiker komt na inloggen en bij het opnieuw openen van de homepage op het dashboard. Het logo en de onderste navigatie brengen ook proefaccounts terug naar het dashboard. Bij registratie voor de proef opent de welkomstfilm vanuit het dashboard.
- Bij een tijdelijke storing in de sessie krijgt de bezoeker een herstelknop. Behandel een mislukte controle nooit als een terugval naar het proefaccount. Laat ook op de pagina met alle films, in het leesvoorbeeld en op de routepagina een duidelijke terugweg naar het dashboard zien.
- Het dashboard toont een voorlopige proefbestemming alleen in hetzelfde tabblad. Een gekozen plek moet aan het account en de actuele lijst van beschikbare haltes voldoen. Een definitieve keuze komt van de server en heeft voorrang.
- Een gepauzeerde wandeling uit de planner blijft op dit apparaat bij hetzelfde account beschikbaar, inclusief de huidige halte en kindersterren. Bewaarde routes staan daarnaast in Mijn routes. Bewaar ook favorieten lokaal per account. Alleen op verzoek neemt de bezoeker de bestaande gedeelde lijst over.
- Ontdek geeft proefaccounts toegang tot bezoekinformatie en vervoer. De gratis proef blijft opnieuw te bekijken. Acties voor de planner, routes of kaart openen bij een proefaccount uitleg over de volledige gids. Een gebruiker met volledige toegang komt direct in de betreffende functie.
- Geef onder de film van elke halte een korte historische samenvatting in de taal van de app. Toon deze alleen met dezelfde toegang als de film. Houd de welkomstfilm los van de haltes.
- Vertel bij een museum wat er binnen te zien is en gebruik herkenbare beelden van de collectie en het gebouw. Vermijd lokale voorkennis bij de uitleg over vervoer. De knop **Bus of lopen** vergelijkt een wandeling met een directe rit. Toon alleen actuele vertrektijden als de bron bij de rit past. Zie [dienstregeling en onderhoud](OV-LEIDEN.md).
- De laatst aangeklikte ticketbestemming is een hulpmiddel om de route terug te vinden in hetzelfde tabblad. Een klik is geen bevestiging van een aankoop. Toon kortingen alleen als er echt een aanbod is.

## De proefwandeling op de telefoon

1. **Starten.** De bezoeker kiest de proefwandeling en maakt een account aan of logt in. De welkomstfilm start zodra de browser dat toelaat. Als de telefoon automatisch afspelen blokkeert, kan de bezoeker zelf het geluid aanzetten of op afspelen tikken.
2. **Een halte kiezen.** Na toestemming voor locatiegebruik zoekt de telefoon een filmhalte met de kortste geschatte loopafstand. Ontbreekt het wandelnetwerk, dan toont de gids een afstand in vogelvlucht. De bezoeker kan ook zelf een halte kiezen. De Burcht is de eerste suggestie zonder locatie. De keuze blijft aanpasbaar tot de bezoeker op **Ik ben er** tikt.
3. **Kijken.** De bezoeker kan de route naar de halte openen of direct **Ik ben er** kiezen, ook thuis. De eerste bevestigde halte blijft bij dit account horen. Bij terugkeer laat de proefwandeling die film en de optie om de welkomstfilm opnieuw te bekijken zien.
4. **De dag verder plannen.** Het dashboard verwijst naar de proefwandeling, de markt, musea, rondvaarten, gezinstips en ideeën voor regenachtige dagen. Met gidsrechten kun je een eigen wandeling plannen en een begonnen route hervatten. Via Mijn account zijn onder meer contact, privacy en afmelden voor de nieuwsbrief bereikbaar.

## Wat er lokaal is gebouwd

- Log in met een testaccount met [lokale gidsrechten](backend-guide.md). Open [de planner](http://localhost:3123/nl/plan?start=L023). De lokale aanbevelingen gebruiken gelijkenis met bewaarde favorieten, de vaste wandeling, swipevoorkeuren en loopafstanden. Voor het plannen is geen taalmodel nodig. De [technische verantwoording](WANDELNETWERK.md) beschrijft de aannames en de [GPS-handleiding](GPS-ROUTES-AND-MAPS.md) het herstel na uitval.
- Benoem het voordeel van een eigen vertrektijd en eigen gezelschap. Vermijd een algemeen prijsvoordeel, vaste groepsgrootte of gemiddeld tarief zonder representatief onderzoek. [Gilde Leiden](https://www.visitleiden.nl/nl/cultuur/stadswandelingen/gidsen/gilde-leiden) en [Explore Leiden](https://www.visitleiden.nl/nl/cultuur/stadswandelingen/gidsen/explore-leiden) bieden verschillende ervaringen aan. Zie [concurrentievergelijking](CONCURRENTEN-LEIDEN.md).
- Toon bij registratie en bij het losse nieuwsbriefformulier één leeg vakje voor aanbiedingen en reclame van CityWalkStories per e-mail. Bij registratie is dit vakje optioneel. De proefwandeling blijft ook zonder aanmelding beschikbaar. Aankondigingen van stadswandelingen in nieuwe steden horen bij deze nieuwsbrief. Eerdere keuzes en afmeldingen blijven gelden. Stuur geen marketing op grond van een account, ticket of gekocht product alleen. Een bewuste aanmelding geldt direct, zonder verificatiemail. Maak afmelden eenvoudig. Zie [nieuwsbrief](NEWSLETTER.md). Geen GPS-gegevens naar de nieuwsbrieflijst.

- Bezoekers swipen naar rechts voor een voorkeur en naar links voor een afwijzing. ‘Gezien’ blijft bewaard voor de volgende route. ‘Overslaan’ geldt alleen voor de huidige wandeling. ‘Mijn keuzes’ laat de gebruiker alles terugdraaien. Gastkeuzes gaan alleen op verzoek mee naar het eigen account.
- Met kinderen krijgt de wandeling een lager tempo en speuropdrachten met sterren. Houd de voortgang bij per wandeling. Kinderen hebben geen profiel of e-mailadres nodig.

## Inkomsten en redactionele grenzen

Houd de wandeling bruikbaar zonder bijbestellingen. Geef bij de juiste plek relevante opties zoals de Hortus, een museumkaartje of een rondvaart. Promoot geen concurrerende stadswandelingen of externe stadstours. Een gebouw met uitsluitend toegang onder begeleiding kan als gebouwbezoek worden uitgelegd. Voeg onbekende producten alleen toe na controle van de bestemming, aanbieder, prijscommunicatie en commissievoorwaarden. Toon eigen belangen en commissies herkenbaar. Toon alleen prijzen voor volwassenen en kinderen, met de leeftijdsgrenzen van de gekozen verkoper. Gebruik één boekingsknop via GetYourGuide waar een passend los ticket gecontroleerd is. Houd de wandeling vrij van automatische touraanbevelingen. Zie [ticketkoppelingen](AFFILIATE-LINKS.md).

[Schaap’s Vishandel](https://schaapsvishandel.nl/nl) is een eigen familiebedrijf. Laat toeristen desgewenst kennismaken met haring of kibbeling. Houd de pauze optioneel, pas de locatie aan op dag en verwachte aankomst en noem de meerprijs als die vaststaat. De [markt](https://schaapsvishandel.nl/nl/marktkraam-leiden) staat woensdag aan de Botermarkt en zaterdag bij de Waag. De winkel is aan Herenstraat 48. De kraam krijgt voorrang op de winkel als het tijdstip past. Geef op zondag alleen een kaaspauze als Fromagerie Bon open is. Controleer aankomst en duur en laat de wandeling doorlopen bij een sluiting. De [uren en uitzonderingen](PROEVEN.md) leggen ook uit waarom een winkelbezoek geen geboekte proeverij is.

Voeg een verwijzing naar Tripadvisor toe zodra de vermelding is gecontroleerd.

## Ideeën voor later

- Onderzoek of hotels in Leiden folders met een link naar de gids willen aanbieden.
- Geef tips voor eten en drinken onderweg. Onderzoek met lokale ondernemers een eventuele korting of proefbon per gezelschap. Controleer eerst prijs, porties, openingstijden en inwisseling. Er is nog geen actieve kortingsbon.
- Help bezoekers later ook met een dagtrip vanuit hun verblijfplaats naar een nabijgelegen stad. Begin met Leiden en verken daarna Amsterdam en Rotterdam. Bij uitbreiding naar onder meer Duitsland, Spanje en Frankrijk vraagt iedere stad eigen controle van taal, tijden, historische feiten, kaarten, beeldrechten en partners.

## Films

De definitieve selectie omvat een welkomstfilm, dertien haltes van de rondwandeling en zes extra verhalen. De proefwandeling combineert de welkomstfilm (`WELCOME`) met één film uit de beschikbare locaties. De dertien routehaltes en de extra verhalen kunnen hiervoor in aanmerking komen. De complete bibliotheek op `/nl/films` vereist gidsrechten en is ook beschikbaar in het Engels en Duits. Gebruik één Engelse vertelstem met Nederlandse, Engelse en Duitse ondertiteling. Volg voor de vaste codes de indeling van het laatste aangeleverde pakket. De [eerdere filmkeuze](FILMKEUZE.md) is de oorspronkelijke productieplanning.

Videobronnen gaan uitsluitend privé naar Lucas met de maker of uitgever, bronlink, tijdcodes en bekende voorwaarden. Geen credits in beeld, gesproken tekst, ondertitels of publicatietekst. Lucas beslist hoe hij met publicatievoorwaarden omgaat. Sluit materiaal uit zolang de gewenste toepassing niet is vrijgegeven. De lokale overdracht staat onder `output/videoplan` en hoort buiten Git en de publieke website. Zie [publicatie van media](VIDEO-PUBLISHING-WORKFLOW.md).
