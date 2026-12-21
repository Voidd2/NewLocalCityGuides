# Met de bus of te voet naar een ticketlocatie

Bij **Bus of lopen** kiest de bezoeker een vertrekpunt. Na **Gebruik mijn locatie** vraagt de browser eenmalig om de positie. De gebruiker kan ook zelf een bekende plek kiezen. De looproute en de keuze van de bus worden op de telefoon berekend. De site verstuurt en bewaart geen gps-coördinaten. Bij terugkeer uit een andere app vraagt de planner bij een meting van twee minuten of ouder om de locatie opnieuw te kiezen. Een handmatig gekozen vertrekpunt blijft staan.

De kaartenapps krijgen de bestemming. Als de bezoeker zelf een herkenningspunt kiest, wordt dat het vertrekpunt. Anders bepaalt de kaartenapp het vertrekpunt of kan de bezoeker daar een adres opgeven. Voor de laatste wandeling naar de ingang is de uitstaphalte het vertrekpunt. Zie [Google Maps URLs](https://developers.google.com/maps/architecture/maps-url) en [Apple Maps, met busvoorkeur](https://developer.apple.com/documentation/mapkit/unified-map-urls).

Na een klik op een ticketlink onthoudt het huidige tabblad de laatste bestemming en de eventuele account-ID onder `cws:last-ticket`. Die plek is terug te vinden boven het ticketoverzicht en op het dashboard. Het kruisje wist de keuze. Een klik zegt niets over het wel of niet afronden van de aankoop.

## Vooraf ingevulde reizen bij NS

De [NS Reisplanner](https://www.ns.nl/reisplanner/) opent pas wanneer iemand op een link tikt. Elke bestemming heeft drie snelle opties, meestal vanaf Leiden Centraal, De Burcht en De Waag. Dezelfde ingang kan nooit tegelijk vertrek en bestemming zijn. Bij een andere keuze in het menu verschijnt een knop voor de reis vanaf de gekozen plek. NS bepaalt de vertrektijd bij het openen en kan ook reizen met een overstap tonen. Engels en Duits openen de [Engelse reisplanner](https://www.ns.nl/en/journeyplanner/).

Na een gps-meting kan een bekende ingang op minder dan 80 meter als eerste suggestie verschijnen. De link voor de eigen locatie vult alleen de bestemming in. Bij NS kiest de bezoeker zelf de huidige locatie of een adres. De website geeft alleen vaste openbare punten door.

Controleer na wijzigingen aan de reisplanner de links in een mobiele browser. Kies Naturalis en controleer of NS bij De Burcht beide namen en reisadviezen toont. Probeer ook Leiden Centraal, een ander adres en de Engelse versie. De parameters horen bij de publieke website van NS en kunnen veranderen.

## Berekening en grenzen

- De [lokale wandelkaart](WANDELNETWERK.md) levert afstanden over straten en bruggen. De looptijd is een schatting bij 75 meter per minuut. Looproutes naar de juiste instaphalte zijn apart te openen.
- Het reisadvies vergelijkt de wandeling met directe Qbuzz-ritten in en rondom Leiden. Het zoekt naar de vroegste aankomst inclusief lopen en wachten. Bij gelijke aankomst krijgt de rit met minder looptijd de voorkeur. Elke loopafstand naar of vanaf een halte is begrensd op 13 minuten. We rekenen twee minuten extra om in te stappen. De bus moet binnen 45 minuten vertrekken. We tonen alleen ritten die binnen een uur op de bestemming uitkomen en de totale looptijd verkorten.
- De planner rekent in de tijdzone Europe/Amsterdam. Hij gebruikt de ingangsdatum, de kalender per rit en de haltevolgorde van de vervoerder. Tussen middernacht en 04.00 uur, bij wandelingen korter dan vijf minuten en buiten de geldigheid van de dienstregeling slaat hij de lokale busberekening over. De links naar NS en de kaartenapps blijven dan beschikbaar, ook als het laden van de dienstregeling mislukt.
- De bezoekingangen staan in [visit-journey.ts](../src/lib/visit-journey.ts). Zie de [locatiecontrole](research/leiden-stops.md), de [ingangen van Naturalis](https://www.naturalis.nl/museum/praktische-informatie), de [ingang van het Pilgrim Museum via Museumcafé Pieter](https://pieterskerk.com/pilgrimmuseum/), [Gravensteen](https://pieterskerk.com/gravensteen/) en [de opstapplaats van Bootjes en Broodjes](https://www.bootjesenbroodjes.nl/contact/).

## Actuele vertrektijden

`/api/bus-departures` haalt een gedeeld overzicht op uit de [GTFS-RT-feed van OVapi](https://gtfs.ovapi.nl/nl/tripUpdates.pb). De aanvraag vermeldt geen bestemming, halte, rit of gps-positie. De server gebruikt een herkenbare user-agent, gzip en If-Modified-Since volgens de [gebruiksvoorwaarden van OVapi](https://gtfs.ovapi.nl/README). Server en edge cachen het antwoord een minuut. De dekking van deze bron is afhankelijk van de vervoerder.

De app koppelt een prognose aan de interne lijncode, het ritnummer, de dienstdatum, het volgnummer van de instaphalte en de geplande tijd. De Qbuzz-volgnummers beginnen op 1 en tellen ook de tussenliggende tijdmeetpunten mee. Bij een ontbrekende prognose, een tijdsverschil tussen bronnen of gegevens ouder dan 150 seconden toont de app alleen de geplande tijd en verwijst naar NS. Bij een mislukte download van het wandelnetwerk of de dienstregeling kan de bezoeker opnieuw proberen.

Bij uitval of een overgeslagen in- of uitstaphalte zoekt de planner een bruikbaar alternatief. Een vervroegde rit valt af als de bezoeker die niet meer kan halen. Bij vertraging verschuift de geschatte aankomst met de vertraging bij vertrek, naar boven afgerond op hele minuten. Deze schatting beïnvloedt de keuze van de snelste verbinding. De bus kan onderweg tijd inhalen of verliezen. Bij de keuze van een haalbare instaptijd rekent de planner altijd op de mogelijkheid dat een vertraagde bus alsnog op tijd vertrekt.

## Onderhoud

De twee [Zuid-Holland Noord-bestanden van Qbuzz](https://data.ndovloket.nl/netex/qbuzz/) in de versie van 21 december 2026 gaan op 13 december 2026 en 4 januari 2027 in. Vanaf **11 juli 2027** zijn ze verlopen. Een nieuwere dienstregeling vervangt de oudere vanaf de ingangsdatum. Controleer bij wijzigingen en vóór de einddatum de nieuwe publicaties. De bron is beschikbaar via [NDOV onder CC0](https://data.ndovloket.nl/LICENTIE-CC0.TXT).

1. Draai `python scripts/build-leiden-bus.py` vanuit de projectmap met Python 3.11 en pyproj. Controleer de nieuwe bronbestanden en datums in `public/routing/leiden-bus.json`.
2. Controleer bij gewijzigde lijncodes ook de selectie in `src/lib/bus-feed.ts`. Controleer een rit vanaf de Burcht en een rit naar Darwinweg/Naturalis op een werkdag en in het weekend. Vergelijk met de actuele vertrektijden van Qbuzz.
3. Draai `npm test`. De regressietests voor de exacte vertrektijden horen bij de meegeleverde dienstregeling. Actualiseer ze met een gecontroleerde rit als die publicatie vervalt.
4. Publiceer het bijgewerkte bestand via de gebruikelijke release. Bij een verlopen dienstregeling verschijnen er geen verzonnen vertrektijden.
