# CityWalkStories voor beheerders

## De gids op je eigen computer testen

Probeer [de eerste halte bij De Burcht](http://localhost:3123/nl/sample) zonder account. Het verhaal en de kijkvraag staan in de vertaalbestanden onder `sample.L001`. De code van de halte en het juiste antwoord staan in `src/lib/sample-walk.ts`. Voor de planner, de Vismarkt, de Koornbrug en de rest van de wandeling heb je ook lokaal gidsrechten nodig. Houd de opnamen in privéopslag.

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

Het dev-commando gebruikt de omgeving `local` uit `wrangler.jsonc`. De [lokale D1-database](https://developers.cloudflare.com/d1/best-practices/local-development/) en de lokale R2-opslag staan onder `.wrangler/`. De lokale scripts schakelen externe verbindingen met bindings uit. In een schone checkout ontbreken de privéfilms. Volg de stappen voor het lokaal laden van de films hieronder.

## Inloggen en afmelden controleren

De browser vraagt de status op met `GET /api/session/status`. Inloggen, registreren en afmelden gebruiken respectievelijk `POST /api/session/login`, `POST /api/session/register` en `POST /api/session/logout`. De hoofdapp behoudt ook de bestaande routes onder `/api/auth/`. Beide reeksen delen dezelfde afhandeling, D1-tabellen en HTTP-only cookie `cws_session`. Een bestaande geldige sessie blijft bruikbaar.

Bij een mislukte statuscontrole behoudt de app de laatst bevestigde toestand. Een geslaagde statuscontrole met `user: null` wist de lokale aanmelding. De afmeldknop wacht op de bevestiging van de server. Bij een fout blijft de knop beschikbaar om opnieuw te proberen. De server controleert toegang tot afgeschermde inhoud bij elk verzoek.

De lokale voorbereiding maakt met `scripts/auth-attempts.sql` een teller per e-mailadres en een tweede teller per netwerkadres. Beide gebruiken een vast tijdvak van vijf minuten. Geldig gevormde verzoeken tellen mee, ook bij een succesvolle aanmelding.

| Actie | Per e-mailadres | Per netwerkadres |
|---|---:|---:|
| Inloggen | 10 | 60 |
| Registreren | 5 | 20 |

Na de limiet volgt HTTP 429 met `Retry-After` in seconden. Statuscontrole en uitloggen blijven beschikbaar. De tabel bevat alleen een hash per tijdvak, een aantal en een vervaltijd. Ieder volgend aanmeld- of registratieverzoek ruimt maximaal honderd verlopen tellers op. Het netwerkadres komt uit [Cloudflares CF-Connecting-IP](https://developers.cloudflare.com/fundamentals/reference/http-headers/#cf-connecting-ip). Bij afwezigheid van deze header delen gebruikers één netwerkteller. Controleer dit bij andere proxies en houd rekening met gedeelde wifi op toeristische plekken.

Test lokaal met `npm.cmd exec -- vitest run tests/session.test.ts`. Controleer daarna op een telefoon of de wachtwoordknop en automatische invulling werken. Onderbreek de verbinding tijdens het afmelden, herstel de verbinding en probeer het nog eens. Controleer ook een tweede browsertabblad. Neem geen cookies, wachtwoorden of formulierinhoud op in testverslagen.

## Films en audiogidsen

Met een gratis account toont [de filmbibliotheek](http://localhost:3123/nl/films) alleen de welkomstfilm (`WELCOME`) en De Burcht (`L001`) zodra beide films beschikbaar zijn. Voor de overige films zijn gidsrechten nodig. Dezelfde toegangsregel geldt voor audio, posters en ondertitels. De speler gebruikt de Engelse ondertitels als transcript bij de audio.

Houd het uitgepakte pakket buiten Git en buiten `public`. Gebruik de vaste codes `WELCOME` of `Lxxx` als mapnaam. Per film laadt de lokale import uitsluitend `video.mp4`, `audio-en.mp3`, `poster.webp`, `nl.vtt`, `en.vtt` en `de.vtt`. Gebruik H.264 en AAC met de bestandsmetadata vooraan. Laat het bronregister, de losse stemmen en de productiebestanden altijd lokaal.

```powershell
node scripts/local-guide.mjs media private-media
$env:NEXT_PUBLIC_LEIDEN_FILMS = '1'
npm.cmd run dev -- --port 3123
```

Test in een tweede terminal met dezelfde map en instelling. De controle gebruikt een tijdelijk lokaal account en vergelijkt de bestanden met de oorspronkelijke opnamen.

```powershell
$env:NEXT_PUBLIC_LEIDEN_FILMS = '1'
node scripts/test-local-guide.mjs 3123 private-media
```

Controleer per locatie de duur in `src/data/film-selection.ts`. De instelling in `src/data/published-videos.ts` geldt bij het bouwen van zowel de pagina als de API. Verifieer de welkomstfilm, de taalkeuze, het doorspoelen en de terugkeer naar de gids op mobiel. Controleer met een gratis account of de film bij De Burcht werkt en of een directe link naar een andere halte, bijvoorbeeld De Waag, naar de prijspagina leidt. Controleer dat uitloggen ook de posters en de ondertitels afsluit.

In productie wijst `CWS_MEDIA` naar de besloten bucket `citywalkstories-media`. Laat openbare toegang uitgeschakeld. De lokale omgeving heeft een eigen binding. De Worker controleert de sessie en gidsrechten in D1 en geeft de stream vanuit R2 rechtstreeks door. De Next-route voor lokale ontwikkeling gebruikt dezelfde toegangsregels, bestandslijst en afhandeling van bytebereiken.

De publieke bouwinstelling `NEXT_PUBLIC_LEIDEN_FILMS=1` in `.env.production` zet de bibliotheek aan. Houd deze gelijk aan de waarde in `define` bovenaan `wrangler.jsonc`. Om de films terug te trekken, zet je beide waarden op `0` en publiceer je de website opnieuw. Bewaar geen geheimen in deze bestanden.

Bekijk de inhoud en rechten apart vóór vrijgave. Bij L009, L012 en L014 zijn AI-reconstructies uitgesloten. Brongegevens voor video's blijven privé bij Lucas. De site voegt geen videobronvermelding toe. De aanduiding voor een AI-impressie is informatief.

## Productie apart voorbereiden

- Controleer de bestaande `CWS_AUTH_DB` en de tabellen `users` en `sessions` in een testomgeving. Pas **vóór de release** `scripts/auth-attempts.sql` toe op de D1-database van de betreffende omgeving. Ontbreekt de tellertabel, dan geven login en registratie HTTP 503. Het schema voor bestaande gebruikers en sessies blijft gelijk. De kolom `users.has_paid` bepaalt toegang tot de Leiden-gids. Een nieuw account heeft toegang tot de openbare onderdelen en, na inloggen, de introductiefilm en de film bij De Burcht. Er is geen betaalprovider, aankoopherstel of wachtwoordherstel gekoppeld.
- Controleer op ieder domein welke Worker de twee reeksen API-routes afhandelt. Een afzonderlijke Worker op `/api/auth/*` valt buiten de pogingenlimiet in de hoofdapp. Test de oude en de nieuwe route met dezelfde sessie en zorg dat beide dezelfde bescherming krijgen voordat je de oude route wijzigt.
- Voortgang blijft per account beschikbaar op het apparaat. Oudere apparaatdata kan de eigenaar eenmalig importeren vanuit **Mijn routes**. Automatisch synchroniseren staat aan in ontwikkeling. Maak voor productie eerst een back-up, controleer de tabellen uit `scripts/guide-progress.sql` en `scripts/walk-preferences.sql` op staging en test met twee apparaten. Activeer vervolgens pas de servervariabele `CWS_PROGRESS_SYNC=enabled`. De routegegevens bevatten stopcodes, volgorde, bevestigde bezoeken en eventueel gezinsstand en sterren. Gps-metingen blijven op het apparaat. Zet de variabele uit om terug te vallen op lokaal bewaren. De tabel blijft daarbij behouden.
- Koppel voor externe media een privébucket onder de [R2-binding](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/) `CWS_MEDIA`. Gebruik `leiden/L001/video.mp4`, `leiden/L001/nl.vtt`, `leiden/L001/en.vtt`, `leiden/L001/de.vtt`, `leiden/L001/poster.webp` en `leiden/L001/audio-en.mp3`. Houd de bucket en objecten buiten openbare assets. Controleer de oude URL `/audio/de-burcht-en.mp3` en wis eventuele oude kopieën uit de CDN-cache bij uitrol. De eerdere openbare GitHub-geschiedenis bevat tekst, routes en audio. Maak de broncode en het werkarchief privé voordat je exclusieve nieuwe inhoud toevoegt. Eerder verspreide kopieën zijn hiermee niet terug te halen.
- Alle leesverzoeken naar `/api/premium/media/`, `/api/premium/routes` en `/api/premium/stories/` controleren de actuele sessie en toegang. De speler ondersteunt afzonderlijke bytebereiken en stuurt geen permanente opslaglink naar de browser. De serviceworker slaat de API-antwoorden niet op. Bij verlies van de databaseverbinding blijven deze onderdelen afgesloten. Controleer na uitrol zowel toegang als afwijzing met testaccounts.

## Voorkeuren

De app bewaart gastkeuzes op het apparaat, apart van elk account. De bezoeker kan gastkeuzes bewust overnemen. Ingelogde bezoekers kunnen hun keuzes ook zonder aanschaf bij hun account bewaren als synchronisatie is aangezet. De beveiligde GET en PUT op `/api/walk/preferences` verwerken per gebruiker een keuze per historische locatie. De server bepaalt de eigenaar uit de sessie en controleert bij schrijven ook de opgegeven eigenaar. Updates bevatten alleen de gewijzigde plekken. Bij gelijktijdige keuzes voor één plek geldt de laatste ontvangen wijziging. Na een storing probeert de browser het opnieuw bij terugkeer of herstel van de verbinding.

Een historische aankomst in een eerder opgeslagen wandeling telt als gezien. 'Weer voorstellen' bewaart een neutrale keuze zodat die aankomst de uitsluiting niet opnieuw oplegt. Een verwijdering van het account dient ook de voorkeuren te verwijderen. Controleer na het aanmaken van de lokale testdatabase met `node tests/walk-preferences-local.mjs 3123` terwijl de lokale ontwikkelserver draait. Dit gebruikt uitsluitend tijdelijke lokale proefaccounts.

## Contact via de website

De formulieren op /nl/contact, /en/contact en /de/contact sturen naar `POST /api/contact`. De API controleert herkomst, lengte en de uurlimiet. Berichten staan alleen in de afgeschermde D1-database onder de binding CWS_AUTH_DB. Totdat de mailbox actief is, moet Haascom zelf de tabel contact_messages controleren. Het formulier verzendt geen e-mail en gebruikt geen nieuwsbriefinschrijving. Er bestaat geen publieke leesroute. De dagelijkse taak in worker.mjs verwijdert berichten vanaf 89 dagen oud bij de eerstvolgende uitvoering. Test het formulier lokaal met `node tests/contact-local.mjs 3123`.

Bij installatie horen ook [contact.sql](../scripts/contact.sql) en [newsletter.sql](../scripts/newsletter.sql). Bewaar de bestaande sleutel voor de tijdelijke tellers en afmeldingen als Worker-geheim. De topconfiguratie in wrangler.jsonc zet routevoortgang en directe aanmelding aan voor het hoofddomein. De lokale en productiegegevens blijven gescheiden.
