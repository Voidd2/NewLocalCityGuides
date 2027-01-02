# CityWalkStories voor beheerders

## De gids op je eigen computer testen

Probeer [het openbare voorbeeld bij De Burcht](http://localhost:3123/nl/sample) zonder account. Het verhaal en de kijkvraag staan in de vertaalbestanden onder `sample.L001`. De code van de halte en het juiste antwoord staan in `src/lib/sample-walk.ts`. Dit voorbeeld legt geen proefhalte vast. Voor de planner en de volledige wandeling heb je ook lokaal gidsrechten nodig. Houd de opnamen in privéopslag.

Gebruik Node 24. Voer de volgende opdrachten uit vanuit de projectmap.

```powershell
npm.cmd ci
npm.cmd run dev -- --port 3123
```

Open [de lokale inlogpagina](http://localhost:3123/nl/login) en maak een testaccount aan. Controleer de gratis proef voordat je gidsrechten toevoegt. Lees voor de films eerst de [lokale media-instructies](#films-en-audiogidsen). Geef het testaccount daarna in een tweede terminal lokaal toegang. Vervang het voorbeeldadres door dat van je testaccount.

```powershell
node scripts/local-guide.mjs grant lucas@example.test
```

Vernieuw de pagina. Open [Historisch Leiden te voet](http://localhost:3123/nl/routes/centrum-route), kies **Start route** en bevestig je aankomst bij De Burcht. Je kunt lezen en, als de lokale opname aanwezig is, ook in het Engels luisteren. Op deze route start de speler op verzoek. Gebruik voor de controles en voor het weer intrekken van de testtoegang de volgende opdrachten.

```powershell
node scripts/test-local-guide.mjs 3123
node scripts/local-guide.mjs revoke lucas@example.test
```

Het testscript gebruikt een tijdelijk lokaal account en ruimt dat na afloop op. De eerste scriptregel test onder andere het blokkeren van een verlopen sessie, een inkomende synchronisatie met een oude versie en toegang tot de gidstekst. De tests voeren geen betalingen uit.

Het dev-commando gebruikt de omgeving `local` uit `wrangler.jsonc`. De [lokale D1-database](https://developers.cloudflare.com/d1/best-practices/local-development/) en de lokale R2-opslag staan onder `.wrangler/`. De lokale scripts schakelen externe verbindingen met bindings uit. In een schone checkout ontbreken de privéfilms. Volg de stappen voor het lokaal laden van de films hieronder.

## Inloggen en afmelden controleren

De browser vraagt de status op met `GET /api/session/status`. Inloggen, registreren en afmelden gebruiken respectievelijk `POST /api/session/login`, `POST /api/session/register` en `POST /api/session/logout`. De hoofdapp behoudt ook de bestaande routes onder `/api/auth/`. Beide reeksen delen dezelfde afhandeling, D1-tabellen en HTTP-only cookie `cws_session`. Een bestaande geldige sessie blijft bruikbaar.

Zonder specifieke bestemming opent na het aanmelden het [dashboard](http://localhost:3123/nl/dashboard). De [lijst met toegestane bestemmingen](../src/lib/login-destination.ts) beperkt de parameter `next` tot interne pagina’s. De [inlogpagina voor de proef](http://localhost:3123/nl/login?next=/trial) begint met account aanmaken. Bestaande gebruikers kunnen overschakelen naar inloggen. Een geslaagde aanmelding opent de proef in de gekozen taal.

Bij een mislukte statuscontrole kan de sessie nog de vorige gebruiker bevatten. Dashboard en account verbergen dan de naam, het e-mailadres en de persoonlijke routes. Bij uitloggen verdwijnen deze gegevens al tijdens het wachten op de server. Bij een fout kan de bezoeker het opnieuw proberen. Een geslaagde statuscontrole met `user: null` wist de lokale aanmelding. De server controleert toegang tot afgeschermde inhoud bij elk verzoek.

Controleer registratie met en zonder het optionele reclamevakje. Pas na succesvolle registratie én een aangevinkt vakje verstuurt de browser een apart verzoek naar `POST /api/newsletter`. Als de aanmelding voor reclame mislukt, kan de bezoeker met het nieuwe account verder. De gewone login meldt niemand aan voor reclame. Zie [nieuwsbrief](NEWSLETTER.md).

De lokale voorbereiding maakt met `scripts/auth-attempts.sql` een teller per e-mailadres en een tweede teller per netwerkadres. Beide gebruiken een vast tijdvak van vijf minuten. Geldig gevormde verzoeken tellen mee, ook bij een succesvolle aanmelding.

| Actie | Per e-mailadres | Per netwerkadres |
|---|---:|---:|
| Inloggen | 10 | 60 |
| Registreren | 5 | 20 |

Na de limiet volgt HTTP 429 met `Retry-After` in seconden. Statuscontrole en uitloggen blijven beschikbaar. De tabel bevat alleen een hash per tijdvak, een aantal en een vervaltijd. Ieder volgend aanmeld- of registratieverzoek ruimt maximaal honderd verlopen tellers op. Het netwerkadres komt uit [Cloudflares CF-Connecting-IP](https://developers.cloudflare.com/fundamentals/reference/http-headers/#cf-connecting-ip). Bij afwezigheid van deze header delen gebruikers één netwerkteller. Controleer dit bij andere proxies en houd rekening met gedeelde wifi op toeristische plekken.

Test lokaal met `npm.cmd exec -- vitest run tests/session.test.ts tests/login-trial.test.tsx tests/dashboard.test.tsx tests/trial-nearest.test.ts tests/film-library-links.test.tsx`. Controleer daarna op een telefoon of de wachtwoordknop en automatische invulling werken. Onderbreek de verbinding tijdens het afmelden, herstel de verbinding en probeer het nog eens. Controleer ook een tweede browsertabblad. Neem geen cookies, wachtwoorden of formulierinhoud op in testverslagen.

## Wachtwoord wijzigen en account verwijderen

Onder **Mijn account** kan de bezoeker zelf het wachtwoord wijzigen of het account verwijderen. Beide verzoeken vragen het huidige wachtwoord en het account van de sessie (`owner`). Ze tellen mee in de limiet voor inloggen.

| Verzoek | Gedrag |
| --- | --- |
| `POST /api/session/password` | Slaat het nieuwe wachtwoord op, beëindigt alle sessies van het account en geeft dit apparaat een nieuwe sessie. |
| `POST /api/session/delete` | Verwijdert het account, alle sessies, de proefhalte, taal, voortgang, voorkeuren en het verzoek om bericht bij de verkoopstart in één transactie. De browser wist daarna de gegevens van dat account op het apparaat. |

Een verkeerd wachtwoord geeft HTTP 403 en verandert niets. Een gidsaankoop vervalt bij verwijdering. De nieuwsbrief en gewone contactberichten staan los van het account en houden hun eigen bewaartermijn. Voeg een nieuwe tabel met accountgegevens ook toe aan `accountTables` in [auth-server.ts](../src/lib/auth-server.ts). Stem de verwijdering af op de wettelijke bewaarplicht voor transacties zodra betalingen worden gekoppeld.

## Vergeten wachtwoord herstellen

Onder het inlogformulier staat **Wachtwoord vergeten?**. De pagina `/{taal}/login/reset` vraagt een link aan en laat de bezoeker via die link een nieuw wachtwoord kiezen.

| Verzoek | Gedrag |
| --- | --- |
| `POST /api/session/reset/request` | Geeft voor ieder geldig adres hetzelfde antwoord (HTTP 202) en stuurt daarna alleen een bestaand account een e-mail. Per uur zijn er drie aanvragen per e-mailadres en twintig per netwerkadres mogelijk. |
| `POST /api/session/reset` | Slaat het nieuwe wachtwoord op en beëindigt alle sessies van het account. Een verlopen, vervangen of gebruikte link geeft HTTP 410. |

De link werkt één uur en één keer. Hij vervalt ook als het wachtwoord op een andere manier wijzigt. D1 bewaart alleen een hash. De code staat na het hekje in de link en komt daardoor niet in serverlogs terecht.

**Herstel is in productie uitgeschakeld** totdat `RESEND_API_KEY` en `CWS_MAIL_FROM` zijn ingesteld. Tot die tijd geeft een aanvraag HTTP 503 en verwijst de pagina naar het contactformulier. Zo schakel je het in:

1. Verifieer het domein van de afzender bij [Resend](https://resend.com/docs/dashboard/domains/introduction). Zet het bijhouden van kliks uit, want dat herschrijft de herstellink.
2. Voer [password-resets.sql](../scripts/password-resets.sql) uit op de D1-database van de omgeving.
3. Noem de maildienst als verwerker in het privacybeleid en regel de verwerkersovereenkomst.
4. Bewaar `RESEND_API_KEY` als Worker-geheim en stel `CWS_MAIL_FROM` in, bijvoorbeeld `CityWalkStories <noreply@citywalkstories.com>`.
5. Test met een eigen account in alle drie de talen. Zoek bij uitblijvende e-mail in de Worker-logs naar `password_reset_mail_failed`.

Lokaal verstuurt de site niets. De ontwikkelserver toont het bericht met de link in de terminal. Draai `npx vitest run tests/password-reset.test.ts` voor de geautomatiseerde controle.

## Proefwandeling en keuze per account

Op [de proefwandeling](http://localhost:3123/nl/trial) begint een nieuwe gebruiker met de welkomstfilm. Bij een volgend bezoek opent de eerder gekozen film en kan de bezoeker de welkomstfilm opnieuw afspelen. Als de browser afspelen met geluid weigert, probeert de speler het zonder geluid en toont hij een knop voor geluid of afspelen.

De knop **Zoek de dichtstbijzijnde halte** vraagt een eenmalige locatiebepaling op de telefoon. De [afstandsberekening](../src/lib/trial-nearest.ts) vergelijkt de beschikbare filmhaltes via het wandelnetwerk. Bij ontbrekende loopafstanden valt de app terug op de hemelsbrede afstand. De app laat de handmatige keuze staan als de meting minstens 15 seconden oud is, de nauwkeurigheid slechter is dan 35 meter of de aanbevolen halte op meer dan 5 kilometer afstand ligt. De bezoeker kan dan zelf een halte kiezen. Zonder locatie is De Burcht de eerste suggestie als de film beschikbaar is. Alleen **Ik ben er** legt de keuze vast, ook vanuit huis.

| Verzoek | Gedrag |
| --- | --- |
| `GET /api/trial` | Vraagt met een geldige sessie de accountcode, eventuele eerdere keuze en alfabetische lijst met namen, codes en coördinaten van beschikbare filmhaltes op. De lijst bevat geen routevolgorde of gidsteksten. |
| `POST /api/trial` | Bevestigt de gekozen halte met `owner` en `id`. Het account moet overeenkomen met de sessie. De telefoon stuurt geen eigen gps-meting mee. Een ongeldige halte geeft HTTP 400 en een gewisseld account HTTP 403. |
| Nogmaals bevestigen | Dezelfde keuze geeft HTTP 200. Bij een andere keuze op een gratis account geeft HTTP 409 de eerder gekozen code terug. De app opent die bestaande film. Met gidsrechten wordt geen gratis keuze vastgelegd. |

De [proef-API](../src/app/api/trial/route.ts) gebruikt [trial-access.ts](../src/lib/trial-access.ts) en de D1-binding `CWS_AUTH_DB`. De tabel `trial_unlocks` bevat per account de primaire sleutel `user_id`, de code `film_id` en het tijdstip `unlocked_at` in milliseconden sinds de Unix-epoch. De verwijzing naar `users(id)` heeft `ON DELETE CASCADE`. Bij gelijktijdige keuzes blijft de eerste opgeslagen rij staan. De server leest die rij na de invoeging opnieuw. De keuze blijft ook bestaan als synchronisatie van de wandeling uitstaat.

De [lokale voorbereiding](../scripts/local-guide.sql) maakt de tabel aan. Op een oudere D1-database maakt de app de ontbrekende tabel bij de eerste uitlezing aan. Controleer de tabel in de bedoelde omgeving met een proefaccount. Als de app de keuze niet kan lezen of vastleggen, geeft de API HTTP 503 en kan de bezoeker opnieuw proberen.

## Films en audiogidsen

De [filmbibliotheek](http://localhost:3123/nl/films) verwijst gratis accounts door naar `/trial`. Bij ingeschakelde films krijgt een gratis account toegang tot `WELCOME` en na bevestiging tot de film in `trial_unlocks`. Voor alle overige films zijn gidsrechten nodig. Dezelfde toegangsregel geldt voor audio, posters en ondertitels. De speler gebruikt de Engelse ondertitels als transcript bij de audio.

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

Controleer per locatie de duur in `src/data/film-selection.ts`. De instelling in `src/data/published-videos.ts` geldt bij het bouwen van zowel de pagina als de API. Verifieer de welkomstfilm, de taalkeuze, het doorspoelen en de terugkeer naar de gids op mobiel. Test met een nieuw gratis account en weiger locatiegebruik. Kies bijvoorbeeld De Waag, tik op **Ik ben er** en controleer dat dezelfde film na opnieuw inloggen beschikbaar blijft. Controleer dat een andere film, ook die van De Burcht, niet opent. Het openbare leesvoorbeeld blijft wel beschikbaar. Test met een tweede proefaccount bij de Waag ook het locatieadvies. Controleer dat uitloggen de toegang tot de media, inclusief posters en ondertitels, afsluit.

In productie wijst `CWS_MEDIA` naar de besloten bucket `citywalkstories-media`. Laat openbare toegang uitgeschakeld. De lokale omgeving heeft een eigen binding. De Worker controleert de sessie en gidsrechten in D1 en geeft de stream vanuit R2 rechtstreeks door. De Next-route voor lokale ontwikkeling gebruikt dezelfde toegangsregels, bestandslijst en afhandeling van bytebereiken.

De publieke bouwinstelling `NEXT_PUBLIC_LEIDEN_FILMS=1` in `.env.production` zet de bibliotheek aan. Houd deze gelijk aan de waarde in `define` bovenaan `wrangler.jsonc`. Om de films terug te trekken, zet je beide waarden op `0` en publiceer je de website opnieuw. Bewaar geen geheimen in deze bestanden.

Bekijk de inhoud en rechten apart vóór vrijgave. Bij L009, L012 en L014 zijn AI-reconstructies uitgesloten. Brongegevens voor video's blijven privé bij Lucas. De site voegt geen videobronvermelding toe. De voorwaarden geven algemene uitleg over historische impressies.

## Productie apart voorbereiden

- Controleer de bestaande `CWS_AUTH_DB` en de tabellen `users` en `sessions` in een testomgeving. Pas **vóór de release** `scripts/auth-attempts.sql` toe op de D1-database van de betreffende omgeving. Ontbreekt de tellertabel, dan geven login en registratie HTTP 503. Het schema voor bestaande gebruikers en sessies blijft gelijk. De kolom `users.has_paid` bepaalt toegang tot de Leiden-gids. Een nieuw account heeft toegang tot de openbare onderdelen en, na inloggen, de welkomstfilm en één gekozen film. Controleer daarvoor ook `trial_unlocks`. Er is geen betaalprovider of aankoopherstel gekoppeld. Wachtwoordherstel wacht op een maildienst.
- Controleer op ieder domein welke Worker de twee reeksen API-routes afhandelt. Een afzonderlijke Worker op `/api/auth/*` valt buiten de pogingenlimiet in de hoofdapp. Test de oude en de nieuwe route met dezelfde sessie en zorg dat beide dezelfde bescherming krijgen voordat je de oude route wijzigt.
- Voortgang blijft per account beschikbaar op het apparaat. Oudere apparaatdata kan de eigenaar eenmalig importeren vanuit **Mijn routes**. Automatisch synchroniseren staat aan in ontwikkeling. Maak voor productie eerst een back-up, controleer de tabellen uit `scripts/guide-progress.sql` en `scripts/walk-preferences.sql` op staging en test met twee apparaten. Activeer vervolgens pas de servervariabele `CWS_PROGRESS_SYNC=enabled`. De routegegevens bevatten stopcodes, volgorde, bevestigde bezoeken en eventueel gezinsstand en sterren. Gps-metingen blijven op het apparaat. Zet de variabele uit om terug te vallen op lokaal bewaren. De tabel blijft daarbij behouden.
- Koppel voor externe media een privébucket onder de [R2-binding](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/) `CWS_MEDIA`. Gebruik voor L001 `leiden-v4-L001-video.mp4`, `leiden-v2-L001-nl.vtt`, `leiden-v2-L001-en.vtt`, `leiden-v2-L001-de.vtt`, `leiden-v2-L001-poster.webp` en `leiden-v2-L001-audio-en.mp3`. Houd de bucket en objecten buiten openbare assets. Controleer de oude URL `/audio/de-burcht-en.mp3` en wis eventuele oude kopieën uit de CDN-cache bij uitrol. De eerdere openbare GitHub-geschiedenis bevat tekst, routes en audio. Maak de broncode en het werkarchief privé voordat je exclusieve nieuwe inhoud toevoegt. Eerder verspreide kopieën zijn hiermee niet terug te halen.
- Alle leesverzoeken naar `/api/premium/media/`, `/api/premium/routes` en `/api/premium/stories/` controleren de actuele sessie en toegang. De speler ondersteunt afzonderlijke bytebereiken en stuurt geen permanente opslaglink naar de browser. De serviceworker slaat de API-antwoorden niet op. Bij verlies van de databaseverbinding blijven deze onderdelen afgesloten. Controleer na uitrol zowel toegang als afwijzing met testaccounts.

## Voorkeuren

De app bewaart gastkeuzes op het apparaat, apart van elk account. De bezoeker kan gastkeuzes bewust overnemen. Ingelogde bezoekers kunnen hun keuzes ook zonder aanschaf bij hun account bewaren als synchronisatie is aangezet. De beveiligde GET en PUT op `/api/walk/preferences` verwerken per gebruiker een keuze per historische locatie. De server bepaalt de eigenaar uit de sessie en controleert bij schrijven ook de opgegeven eigenaar. Updates bevatten alleen de gewijzigde plekken. Bij gelijktijdige keuzes voor één plek geldt de laatste ontvangen wijziging. Na een storing probeert de browser het opnieuw bij terugkeer of herstel van de verbinding.

Een historische aankomst in een eerder opgeslagen wandeling telt als gezien. 'Weer voorstellen' bewaart een neutrale keuze zodat die aankomst de uitsluiting niet opnieuw oplegt. Een verwijdering van het account dient ook de voorkeuren te verwijderen. Controleer na het aanmaken van de lokale testdatabase met `node tests/walk-preferences-local.mjs 3123` terwijl de lokale ontwikkelserver draait. Dit gebruikt uitsluitend tijdelijke lokale proefaccounts.

## Contact via de website

De formulieren op /nl/contact, /en/contact en /de/contact sturen naar `POST /api/contact`. De API controleert herkomst, lengte en de uurlimiet. Berichten staan alleen in de afgeschermde D1-database onder de binding CWS_AUTH_DB. Totdat de mailbox actief is, moet Haascom zelf de tabel contact_messages controleren. Het formulier verzendt geen e-mail en gebruikt geen nieuwsbriefinschrijving. Er bestaat geen publieke leesroute. De dagelijkse taak in worker.mjs verwijdert berichten vanaf 89 dagen oud bij de eerstvolgende uitvoering. Test het formulier lokaal met `node tests/contact-local.mjs 3123`.

### Verzoeken om bericht bij verkoopstart

Een proefgebruiker kan bij het gidsaanbod één bericht aanvragen voor de start van de verkoop binnen 12 weken. `/api/guide-interest` leest de eigen status met GET, registreert een uitdrukkelijk verzoek met POST en trekt dit in met DELETE. Per account is er hoogstens één contactverzoek met de sleutel `guide-interest:<account-id>`. Herhaald klikken verlengt de termijn niet. Na 84 dagen vervalt het verzoek. De gewone opruimtaak verwijdert verlopen gegevens. Er is geen koppeling aan de nieuwsbrief en er wordt geen e-mail verstuurd bij de aanvraag.

Bij ingebruikname van de betaling verzorgt Haascom de eenmalige verzending. Selecteer vlak voor verzending alleen actuele verzoeken die nog bij een bestaand proefaccount en het actuele e-mailadres horen. Verwijder ieder afgehandeld verzoek na verzending. Houd de adressen privé.

```sql
SELECT c.id, c.email, c.locale, c.message
FROM contact_messages AS c
JOIN users AS u ON c.id = 'guide-interest:' || u.id AND c.email = u.email
WHERE u.has_paid = 0 AND c.received_at > (unixepoch() - 84 * 86400) * 1000;
```

Voer [account-language.sql](../scripts/account-language.sql) uit voor de eerste uitrol van taalvoorkeuren. Nieuwe gebruikers kiezen Nederlands, Engels of Duits. De speler gebruikt dezelfde taal voor de ondertitels en toelichting. Bij bestaande accounts zonder voorkeur geldt de paginataal totdat de gebruiker een taal kiest. De vertelstem blijft Engels.

Bij installatie horen ook [contact.sql](../scripts/contact.sql) en [newsletter.sql](../scripts/newsletter.sql). Bewaar de bestaande sleutel voor de tijdelijke tellers en afmeldingen als Worker-geheim. De topconfiguratie in wrangler.jsonc zet routevoortgang en directe aanmelding aan voor het hoofddomein. De lokale en productiegegevens blijven gescheiden.
