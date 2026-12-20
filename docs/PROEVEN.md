# Vis en kaas tijdens een wandeling in Leiden

Broncontrole op 20 december 2026. De planner kan met toegang tot de gids een optionele winkel- of marktpauze van tien minuten voorstellen. De bezoeker kiest zelf of die de omweg wil maken. De tijd voor het lopen komt erbij. Een aankoop, een plaats in het proeflokaal en een kortingsbon zijn niet inbegrepen.

## Adressen en reguliere uren

Alle tijden gelden in Leiden. De kaart gebruikt de WGS84-adrespunten van de BAG via PDOK. De twee marktpinnen verwijzen naar een herkenningspunt aan de kade. De viskar kan iets verderop staan.

| ID | Bestemming en controle kaartpunt | Normale openingstijden | Bron |
| --- | --- | --- | --- |
| S030 | Schaap’s Vishandel, [Herenstraat 48](https://api.pdok.nl/bzk/locatieserver/search/v3_1/lookup?id=adr-ec1ce9550593b4da999003cfb24fc6e0) · 52.15179491, 4.48910268 | Di–vr 09.00–18.00, za 09.00–17.00 | [Winkel en markten](https://schaapsvishandel.nl/nl/bezoek-ons) |
| S031 | Woensdagkraam bij Dille & Kamille, [Botermarkt 10](https://api.pdok.nl/bzk/locatieserver/search/v3_1/lookup?id=adr-d93adeaafd21814a232d30d409854f71) · 52.15745244, 4.49220301 | Wo 08.30–17.00 | [Marktkraam Leiden](https://schaapsvishandel.nl/nl/marktkraam-leiden) |
| S032 | Zaterdagkraam bij De Waag, [Aalmarkt 21](https://api.pdok.nl/bzk/locatieserver/search/v3_1/lookup?id=adr-5ada1ecc73f693fca703f545b6077705) · 52.15933089, 4.49049741 | Za 08.30–17.00 | [Marktkraam Leiden](https://schaapsvishandel.nl/nl/marktkraam-leiden) |
| S051 | Fromagerie Bon, [Oude Rijn 1](https://api.pdok.nl/bzk/locatieserver/search/v3_1/lookup?id=adr-554b6a26bb70785fb9a3e0fad8641eb6) · 52.15944971, 4.4916491 | Wo 10.00–19.00, do–vr 10.00–20.00, za 09.00–19.00, zo 12.00–17.00 | [Winkel en openingstijden](https://www.fromageriebon.nl/) |

Schaap’s Vishandel is het eigen familiebedrijf van Lucas. Vermeld dit bij de suggestie en geef aan dat de bezoeker apart betaalt. De winkel is ook op marktdagen open. De vrijdagskraam staat in Voorschoten en valt buiten de Leidse route. De ondernemer noemt haring en warme kibbeling in het [marktaanbod](https://schaapsvishandel.nl/nl/marktkraam-leiden). Het contactnummer is 071 512 4810.

## Waarom Fromagerie Bon

Vanaf De Waag berekende het lokale wandelnetwerk circa 115 meter tot het pad bij de winkel. De zaak vermeldt [Boeren Leidsche in verschillende rijpingen](https://www.fromageriebon.nl/kazen/). De [vereniging van kaasmakers](https://www.boerenleidsekaas.nl/?pagina=boerenleidse) beschrijft het gebruik van komijn. Zo kunnen kinderen op zoek naar de zaadjes. De winkel is normaal op zondag open. De andere kaaswinkel uit de gids, [Van Boheemen](https://www.kaasvanboheemen.nl/contact), is op zondag gesloten.

Plan tien minuten om iets uit de winkel te kiezen. De [aparte kaasproeverij](https://www.fromageriebon.nl/proeverijen/) is volgens Bon mogelijk vanaf twee personen. De winkel raadt reserveren aan en vraagt contact op te nemen over het actuele aanbod. Het [interview met de eigenaar](https://lieverinleiden.nl/inspiratie/blogs/casual-chic-ondernemer/) beschrijft de winkel en het proeflokaal afzonderlijk. Beloof geen gratis proefstukje, directe beschikbaarheid of vaste proeverijduur. Contact via 06 46 160 173.

## Tijd en uitzonderingen

- `src/data/local-spots.ts` bevat per zaak één weekrooster van maandag tot en met zondag. `src/data/tastings.ts` leest deze waarden ook voor suggesties. Het adres, nummer en de coördinaten komen uit hetzelfde record.
- `tastingOpen(id, at, stayMinutes)` rekent in `Europe/Amsterdam`. Het openingsmoment telt mee. Met tien minuten pauze moet de bezoeker vóór sluiting kunnen vertrekken. Bij sluiting om 17.00 uur is 16.49 uur geschikt en 16.50 uur te laat.
- `nextTastingOpening(id, at)` geeft de eerstvolgende opening ná het opgegeven tijdstip als `Date`. De berekening volgt lokale kalenderdagen, ook bij het ingaan van zomer- en wintertijd.
- `tastingInfo(id, locale, at)` levert uren, dagnaam, eerstvolgende opening en toelichting in NL, EN en DE. `week` is het normale rooster. `today` en `open` houden rekening met bevestigde sluitingen. Geef de status weer als indicatie volgens rooster en toon de waarschuwing.
- [Schaap’s Vishandel](https://schaapsvishandel.nl/nl/bezoek-ons) meldt dat alle verkooppunten vrijdag 25 en zaterdag 26 december 2026 gesloten zijn. Dit geldt uitsluitend voor de aangekondigde data. De eerstvolgende zaterdagkraam volgens rooster is 2 januari 2027.
- De [reguliere centrummarkt](https://gemeente.leiden.nl/inwoners-en-ondernemers/ondernemers/winkels-en-markten/marktstandplaatsvergunning/) begint om 08.00 uur. De viskraam begint om 08.30 uur. Artikel 2.1.2.5 van de [geldende Leidse verordening](https://lokaleregelgeving.overheid.nl/CVDR645163/) sluit de gewone markt uit op onder meer nieuwjaarsdag, beide kerstdagen en 3 oktober. De overige in dat artikel genoemde feestdagen vallen nooit op woensdag of zaterdag. Er wordt geen alternatieve kraam of vervangende marktdag verondersteld. De winkel heeft een eigen rooster.
- Opgeslagen routes slaan een gesloten pauze tijdelijk over zonder het bezoek te registreren. Bij een bruikbare GPS-positie of een laatst bevestigde stop telt de geschatte looptijd mee, met 70 meter per minuut via het wandelnetwerk of bij ontbreken daarvan de rechte lijn maal 1,25. Zonder vertrekpunt wordt alleen de bezoektijd getoetst. De controle wordt na terugkeer in de gids en iedere minuut herhaald.
- Op andere [Nederlandse feestdagen](https://www.rijksoverheid.nl/themas/werk/arbeidsovereenkomst-en-cao/vraag-en-antwoord/arbeidsovereenkomst-en-cao/officiele-feestdagen) en op 3 oktober geeft `uncertain` aan dat afwijkende uren mogelijk zijn. Er is geen live koppeling met de winkels. Controleer rond de jaarwisseling nieuwe sluitingsberichten en vul de verschuivende feestdagen na 2027 aan.

## Controle

Voer `npx vitest run tests/tastings.test.ts tests/leiden-venues.test.ts tests/walking-network.test.ts` uit. De tests controleren onder meer de tijdgrenzen, zomer- en wintertijd, de bevestigde kerstsluiting en de drie talen. De adressen en loopafstand zijn op basis van openbare gegevens gecontroleerd. De verkooppunten zijn niet ter plaatse bezocht.
