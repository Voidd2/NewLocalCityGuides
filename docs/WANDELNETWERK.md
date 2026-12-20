# Wandelroutes in Leiden

## Kaartgegevens en herbouw

© [OpenStreetMap-bijdragers](https://www.openstreetmap.org/copyright), onder de [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). De afgeleide database [leiden.json](../public/routing/leiden.json) is zelf beschikbaar onder ODbL 1.0, inclusief een downloadlink onder de routekaart. Momentopname van 20 december 2026 om 12.23 UTC. De achterliggende kaartstijl en tegels komen van OpenFreeMap met eigen bronvermelding.

Vraag in [Overpass Turbo](https://overpass-turbo.eu/) de volgende JSON op. Bewaar het ruwe antwoord buiten de website en Git. Gebruik geen geocodering van bezoekers of massale kaarttegeldownload.

```overpass
[out:json][timeout:105];
way["highway"~"^(footway|pedestrian|path|residential|unclassified|living_street|tertiary|secondary|primary|steps|service|track|cycleway|road|primary_link|secondary_link|tertiary_link|bridleway)$"](52.119,4.421,52.191,4.565);
(._;>;);
out body qt;
```

Draai `python scripts/build-leiden-network.py pad-naar-antwoord.json` met Python 3.11. Controleer de nieuwe gegevens en pas bij vervanging ook de cacheversie in public/sw.js aan. De huidige database bevat 121.136 punten en 133.400 verbindingen, circa 981 kB met gzip. Coördinaten staan afwisselend als lengte en breedte in honderdduizendsten van een graad vanaf 4,49 en 52,16. Verbindingen zijn paren van nulgebaseerde puntnummers.

De generator behoudt alleen het verbonden deel rond de Waag en splitst lange segmenten voor een betere koppeling tussen straat en locatie. Hij filtert onder meer expliciete voetgangersverboden, privétoegang zonder toestemming, tol, tijdsgebonden poorten en verboden doorgangen. Voor fietspaden telt onder andere de [Nederlandse OSM-tagging](https://wiki.openstreetmap.org/wiki/NL%3ACycleway) mee. Incomplete tags, een verkeerde oever, trappen of werken blijven mogelijk. Dit is geen actuele controle op afsluitingen of rolstoeltoegankelijkheid.

## Planning

- De telefoon laadt het lokale netwerk. De planner kiest het dichtstbijzijnde punt binnen 125 meter. Verder weg is handmatig kiezen nodig. Voor GPS telt de aanloop naar de dichtstbijzijnde historische stop over de beschikbare wegen mee. Een lus komt terug bij die eerste stop. Een zelf gekozen stop blijft eerste als hij nog op de wensenlijst mag staan. Bij een al bezochte of afgewezen stop telt de positie alleen als vertrekpunt. Startplekken zonder vast kaartpunt, zoals een losse marktkraam of stadsbreed festival, ontbreken in de keuzelijst.
- Dijkstra berekent afstanden en paden. Bij het kiezen van een volgende stop telt de extra looptijd, de belangstelling, een nieuw onderwerp en spreiding mee. Aanvullend kan de planner gelijksoortige plekken aanbevelen via cosinusgelijkenis tussen de categorieën van de eigen favorieten, naar rechts geveegde plekken en de kandidaat. Gezien en afgewezen plekken vallen af, ook bij een handmatige start. Bij een bezoek vervallen ook andere verhalen binnen 15 meter van dezelfde ingang. De bezoeker kan dit terugdraaien via Mijn keuzes. Na invoegen verkort 2-opt de route waar mogelijk. De methode geeft een voorstel, zonder bewijs van een wereldwijd optimum.
- Rekenregels zijn 70 meter per minuut, vier minuten per verhaal, maximaal veertien verhalen en waar mogelijk minstens twee plekken. Bij Vrij geldt een streefduur tot 90 minuten met maximaal zes verhalen. De gezinsstand rekent 55 meter per minuut en vijf minuten per verhaal. Bij afgelegen startpunten kan zelfs de kortste optie meer tijd vergen. Dan staat er een waarschuwing. Museumbezoeken en eventuele wachttijd zijn extra. Een pauze voor vis of kaas voegt tien minuten en de omweg toe. De planner probeert eerst de kraam op de marktdag en vergelijkt alle invoegposities, ook voor twee pauzes samen. [Pauzes en uren](PROEVEN.md) bevatten de aannames. De planner toetst begin én einde van het verwachte bezoek in de tijdzone Europe/Amsterdam. Het gaat om gebruikelijke tijden. Bij feestdagen of afwijkende opening kan een zaak gesloten zijn.
- De planner gebruikt één GPS-meting met tijdstip. Tijdens de wandeling kan de bezoeker live locatie aanzetten. De gekozen plaats-ID’s, stap, luskeuze, eventuele gezinsstand, sterretjes en identificatie van de wandeling worden voor hervatten op het apparaat bewaard. Een bewuste accountopslag gebruikt de bestaande routeopslag. De GPS-positie gaat niet in de opgeslagen route. Kaarttegels kunnen de bekeken omgeving aan de kaartdienst tonen. Navigatie-apps ontvangen na een tik de gekozen bestemming.
- Een eerder opgehaald wandelnetwerk kan in de serviceworker-cache zitten. Volledige offline kaarten, ononderbroken achtergrond-GPS en gesproken navigatie zijn niet gegarandeerd. De fietsroute blijft schematisch. Voor externe navigatie zijn er knoppen per bestemming.

## Test voor een nieuwe versie

Draai `npm test -- tests/walking-network.test.ts tests/walk-preferences.test.ts tests/tastings.test.ts tests/live-geolocation.test.ts tests/map-directions.test.ts` en vervolgens `npm run check`. Loop buiten met een iPhone en Android-toestel vanaf de Waag en via de Burgsteeg naar de toegang van de Burcht. Test een oversteek bij de Rembrandtbrug, een route bij de Hortus, een andere oever en de smalle doorgangen. Loop ook een route vanaf Centraal en aan de randen bij Matilo en Cronesteyn. Vergelijk GPS met de werkelijke ingang. Zet de telefoon op slot, wissel naar een navigatie-app, hervat, trek toestemming in en controleer de handmatige bediening. Herhaal op marktdagen. Noteer problemen en leg onderbouwde correcties vast.
