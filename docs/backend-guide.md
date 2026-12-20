# CityWalkStories voor beheerders

## De gids op je eigen computer testen

De [openbare proefwandeling](http://localhost:3123/nl/sample) kan zonder testaccount worden bekeken. De drie korte verhalen staan in de vertaalbestanden onder `sample`. De volgorde en juiste antwoorden staan in `src/lib/sample-walk.ts`. De [beeldvergelijking bij de Koornbrug](http://localhost:3123/nl/sample?stop=koornbrug) gebruikt de websitefoto’s van L003. Voor een openbare voorfilm is een afzonderlijke publicatiestap nodig. Houd de volledige opnamen in privéopslag.

Gebruik Node 24. Voer de volgende opdrachten uit vanuit de projectmap.

```powershell
npm.cmd ci
npm.cmd run dev -- --port 3123
```

Open [de lokale inlogpagina](http://localhost:3123/nl/login) en maak een testaccount aan. Geef dit account in een tweede terminal lokaal toegang. Vervang het voorbeeldadres door dat van je testaccount.

```powershell
node scripts/local-guide.mjs grant lucas@example.test
```

Vernieuw de pagina. Open [Historisch Leiden te voet](http://localhost:3123/nl/routes/centrum-route), kies **Start route** en bevestig je aankomst bij De Burcht. Je kunt lezen en, als de lokale opname aanwezig is, ook in het Engels luisteren. De speler start uitsluitend op verzoek. Gebruik voor de controles en voor het weer intrekken van de testtoegang de volgende opdrachten.

```powershell
node scripts/test-local-guide.mjs 3123
node scripts/local-guide.mjs revoke lucas@example.test
```

Het testscript gebruikt een tijdelijk lokaal account en ruimt dat na afloop op. De eerste scriptregel test onder andere het blokkeren van een verlopen sessie, een inkomende synchronisatie met een oude versie en toegang tot de gidstekst. De tests voeren geen betalingen uit.

Het dev-commando gebruikt de omgeving `local` uit `wrangler.jsonc`. De [lokale D1-database](https://developers.cloudflare.com/d1/best-practices/local-development/) en de lokale R2-opslag staan onder `.wrangler/`. De lokale scripts schakelen externe verbindingen met bindings uit. Bij een schone checkout ontbreekt de privé-opname. Plaats de eigen opname in `private-media/de-burcht-en.mp3` en start opnieuw. Deze map blijft buiten Git.

## Een video toevoegen

1. Zoek de vaste locatiecode in `src/data/locations.ts`. Voor De Burcht is dat `L001`. Alle 44 codes kunnen een video krijgen.
2. Exporteer een MP4 met H.264 en AAC en zet de metadata vooraan voor snel starten. Maak per taal een WebVTT-bestand met gecontroleerde timing. Bewaar de video en ondertitels buiten `public`. Zet alleen een vrijgegeven poster in `public/images/`.
3. Sla de vier bestanden op onder `private-media/L001/`. Importeer ze met de opdrachten hieronder in de lokale emulatie. Gebruik bij een andere locatie dezelfde code in beide paden.
4. Registreer de video in `src/data/published-videos.ts` met de echte duur, de URL van de poster en een aanduiding voor AI-impressies. De sleutel is de locatiecode. De registratie geeft de video en de drie ondertitelsporen vrij voor leden. Zij geeft geen openbaar fragment vrij.
5. Controleer het resultaat bij de stop op mobiel en desktop. Probeer pauzeren, zoeken, wisselen van ondertiteltaal en teruggaan naar de route. Test ook uitgelogd. Verwijder de registratie om een video weer uit te schakelen.

```powershell
foreach ($file in 'video.mp4','nl.vtt','en.vtt','de.vtt') {
  npx.cmd wrangler r2 object put "citywalkstories-local-media/leiden/L001/$file" --env local --local --file "private-media/L001/$file"
}
```

Voorbeeld van één record in het object `publishedVideos` met fictieve waarden.

```ts
L001: { poster: "/images/burcht-poster.webp", durationSeconds: 85, aiImpression: true },
```

Bekijk de inhoud en rechten apart vóór vrijgave. Bij L009, L012 en L014 zijn AI-reconstructies uitgesloten. Brongegevens voor video's blijven privé bij Lucas. De site voegt geen videobronvermelding toe. De aanduiding voor een AI-impressie is informatief.

## Productie apart voorbereiden

- Controleer de bestaande `CWS_AUTH_DB` en het schema van `users` en `sessions` in een testomgeving. De bestaande kolom `users.has_paid` blijft de bron voor toegang tot de Leiden-gids. Een nieuw account heeft geen toegang. Er is geen betaalprovider, aankoopherstel of wachtwoordherstel gekoppeld. Stel limieten voor authenticatieverzoeken in voordat je registratie breed openstelt.
- Voortgang blijft per account beschikbaar op het apparaat. Oudere apparaatdata kan de eigenaar eenmalig importeren vanuit **Mijn routes**. Automatisch synchroniseren staat aan in ontwikkeling. Maak voor productie eerst een back-up, controleer de extra tabel uit `scripts/guide-progress.sql` op staging en test met twee apparaten. Activeer vervolgens pas de servervariabele `CWS_PROGRESS_SYNC=enabled`. De routegegevens bevatten stopcodes, volgorde en bevestigde bezoeken. Gps-metingen blijven op het apparaat. Zet de variabele uit om terug te vallen op lokaal bewaren. De tabel blijft daarbij behouden.
- Koppel voor externe media een privébucket onder de [R2-binding](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/) `CWS_MEDIA`. Gebruik `leiden/L001/video.mp4`, `leiden/L001/nl.vtt`, `leiden/L001/en.vtt`, `leiden/L001/de.vtt` en eventueel `leiden/L001/audio-en.mp3`. Houd de bucket en objecten buiten openbare assets. Controleer de oude URL `/audio/de-burcht-en.mp3` en wis eventuele oude kopieën uit de CDN-cache bij uitrol. De eerdere openbare GitHub-geschiedenis bevat tekst, routes en audio. Maak de broncode en het werkarchief privé voordat je exclusieve nieuwe inhoud toevoegt. Eerder verspreide kopieën zijn hiermee niet terug te halen.
- Alle leesverzoeken naar `/api/premium/media/`, `/api/premium/routes` en `/api/premium/stories/` controleren de actuele sessie en toegang. De speler ondersteunt afzonderlijke bytebereiken en stuurt geen permanente opslaglink naar de browser. De serviceworker slaat de API-antwoorden niet op. Bij verlies van de databaseverbinding blijven deze onderdelen afgesloten. Controleer na uitrol zowel toegang als afwijzing met testaccounts.
