# Nieuwsbrief van CityWalkStories

## Wat werkt er al?

De nieuwsbrief staat los van inloggen, aankopen en opgeslagen wandelingen. De bezoeker kiest zelf voor e-mails met routes, verhalen en aanbiedingen in Leiden. Een tweede, optioneel vakje geeft toestemming voor berichten over nieuwe steden. Beide staan standaard uit.

Bij lokaal ontwikkelen kan alleen een testadres op `.invalid` worden gebruikt. De site verstuurt dan niets. In productie staat de bevestigingsmail uit zolang de afzender en levering ontbreken. De site meldt in dat geval dat aanmelden tijdelijk niet lukt. Er worden geen campagnes aangemaakt of verstuurd.

### Lokaal controleren

1. Start `npm run dev -- --port 3123`. De lokale voorbereiding maakt de tabellen in [newsletter.sql](../scripts/newsletter.sql).
2. Open de Nederlandse, Duitse of Engelse homepage. Gebruik een nieuw adres zoals `wandeling-1@voorbeeld.invalid`. Klik na aanmelden op de getoonde testlink en daarna op bevestigen. Hetzelfde adres levert geen tweede link op.
3. Draai `node tests/newsletter-local.mjs 3123` om ook afmelden en het blokkeren van hergebruik op echte lokale D1-opslag te controleren. Het script ruimt alleen zijn eigen testregels op. Met `npm test -- tests/newsletter.test.ts` test je de koppelingen zonder internetverkeer.

## Aanmelding en afmelding

- `POST /api/newsletter` controleert herkomst, formulierbron, taal, e-mailadres, toestemmingsversie en expliciete keuze. Maximaal acht geldige aanvragen per uur per verbindingsadres. Voor de teller wordt een per uur wisselende code bewaard.
- Het formulier bewaart de inschrijving als aanvraag. Na 24 uur vervalt de eenmalige bevestiging. De ontvanger bevestigt op `/{taal}/privacy/newsletter`. De links gebruiken een willekeurige code achter het hekje. De website bewaart alleen de hash. Het openen of vooraf bekijken van een link verandert niets. Pas de knop stuurt de keuze naar `POST /api/newsletter/manage`.
- De aparte afmeldlink werkt zonder account. Afmelden blokkeert ook een openstaande bevestiging. Een nieuwe formulierinzending, een herhaald bevestigingsverzoek of een statuswijziging bij de maildienst heft die blokkade niet op. Er is geen automatische herinschrijving.
- Externe afmeldingen, klachten en bounces uit MailerLite worden via een ondertekende webhook verwerkt. Een mislukte externe afmelding blijft als `remove` klaarstaan. De website bewaart de lokale afmelding meteen. Pauzeer verzendingen als er afmeldingen openstaan. Controleer ook handmatig alle betrokken lijsten bij een gemiste webhook.

## Voor echte adressen

1. Controleer de identiteit en contactgegevens van de verantwoordelijke, de mailbox voor privacyverzoeken, dienstverleners, doorgiften, verwerkersafspraken en bewaartermijnen. Publiceer de correcte informatie vóór het verzamelen van echte adressen. De code verifieert geen mailbox.
2. Pas [het schema](../scripts/newsletter.sql) na een back-up toe op de bedoelde D1-database. Een eigen binding `CWS_NEWSLETTER_DB` krijgt voorrang. Zonder die binding gebruikt de app afzonderlijke tabellen in `CWS_AUTH_DB`. Kies de database vóór de eerste inschrijving. Bewaar ook uitschrijvingen bij een migratie. Geef alleen bevoegde beheerders toegang.
3. Configureer servergeheimen buiten versiebeheer. Gebruik voor `CWS_NEWSLETTER_SECRET` en `CWS_NEWSLETTER_MAINTENANCE_SECRET` afzonderlijke willekeurige waarden van minimaal 32 tekens. De eerste bepaalt adrescodes. Wijzig deze alleen met een migratieplan dat ook de afmeldingen behoudt.
4. Stel `CWS_NEWSLETTER_ORIGIN` in op de exacte publieke HTTPS-herkomst zonder afsluitende slash en `CWS_NEWSLETTER_FROM` op de geverifieerde afzender. Stel `RESEND_API_KEY` in en schakel `CWS_NEWSLETTER_DELIVERY=resend` pas in na een gecontroleerde proef. [Resend](https://resend.com/docs/api-reference/emails/send-email) verzorgt dan alleen de bevestigingsmail. Zet linktracking voor deze berichten uit. De oude `RESEND_AUDIENCE_ID`-instellingen worden niet meer gebruikt, zodat een bestaande afmelding niet ongemerkt wordt teruggedraaid. Controleer bestaande lijsten vóór een overstap.
5. Richt de onderhoudstaak hieronder in. Zonder geconfigureerde taak gebeurt opschonen alleen bij een nieuwe geldige aanvraag. Zet daarnaast snelheidslimieten op Cloudflare voor het openbare formulier en controleer misbruik. Gebruik uitsluitend het vertrouwde Cloudflare-netwerk voor de herkomst van `CF-Connecting-IP`.

### Optioneel koppelen aan MailerLite

Gebruik een eigen MailerLite-omgeving voor CityWalkStories. Afmelden geldt daar voor de hele abonnee. Richt lege groepen per taal in. Gebruik geen bestaande marketinglijsten, geïmporteerde contacten of automatische welkomstcampagnes.

- Configureer `MAILERLITE_API_KEY` en drie verschillende groeps-ID’s met `MAILERLITE_GROUP_ID_NL`, `MAILERLITE_GROUP_ID_EN` en `MAILERLITE_GROUP_ID_DE`.
- Voor berichten over nieuwe steden kun je drie extra groepen instellen met `MAILERLITE_FUTURE_GROUP_ID_NL`, `MAILERLITE_FUTURE_GROUP_ID_EN` en `MAILERLITE_FUTURE_GROUP_ID_DE`. Zonder deze groepen blijft de extra keuze uitsluitend in D1 staan. Verstuur berichten over nieuwe steden alleen aan de apart toegestane doelgroep.
- Maak een [MailerLite-webhook](https://developers.mailerlite.com/api/webhooks) voor `subscriber.unsubscribed`, `subscriber.bounced` en `subscriber.spam_reported` naar `/api/newsletter/mailerlite`. Gebruik losse meldingen. Stel het bijbehorende geheim in als `MAILERLITE_WEBHOOK_SECRET`. De app controleert de handtekening van de ongewijzigde aanvraag. Activeer en test de webhook vóór koppeling.
- Schakel daarna `CWS_NEWSLETTER_SYNC=mailerlite` in. Alleen nieuwe aanvragen met deze instelling worden na bevestiging gekoppeld via de [abonnee-API](https://developers.mailerlite.com/api/subscribers). Controleer de instelling voor dubbele bevestiging bij API-inschrijvingen. Een tweede bevestigingsstap bij de provider kan de koppeling in de wacht zetten. De app forceert geen actieve status. Laat de configuratie voor bestaande afmeldingen beschikbaar als je nieuwe aanmeldingen pauzeert.
- Gebruik in iedere campagne de werkende afmeldlink van de maildienst en een duidelijk herkenbare afzender. Test afmelding in beide richtingen met gecontroleerde adressen voordat je een campagne plant. Die externe proef is hier niet uitgevoerd.

## Beheer en bewaartermijnen

- Plan minimaal dagelijks een lege `POST /api/newsletter/maintenance` via een beveiligde taak met de kop `Authorization: Bearer <CWS_NEWSLETTER_MAINTENANCE_SECRET>`. Deze taak is niet automatisch ingepland. Ze ruimt verlopen gegevens op en probeert maximaal vijf koppelingen per keer, met afmeldingen eerst. Herhaal totdat `remaining` nul is. Onderzoek terugkerende fouten bij de dienst voordat je verder mailt.
- Voor een afmelding per e-mail kan een bevoegde beheerder na controle van het verzoek naar hetzelfde eindpunt JSON sturen met `{"unsubscribe":"adres@voorbeeld.invalid"}` en dezelfde autorisatie. Zet adressen en sleutels nooit in URL’s, logs of gedeelde scripts. Bij `pending: true` is de lokale blokkade actief en moet de maildienst nog worden bijgewerkt.
- Een inschrijving is alleen bruikbaar als `confirmed_at IS NOT NULL AND withdrawn_at IS NULL AND sync_action IS NULL`. Bevestigingstijden, aanvraag, afmelding en tellerverval worden als UTC-milliseconden vastgelegd. De tabel bevat ook de exacte tekst, versie, bron, taal, stad en aparte stedenkeuze. Pas bij wijzigingen aan de toestemmingsvraag ook de versie in [newsletter-copy.ts](../src/lib/newsletter-copy.ts) aan.
- Na afmelding verdwijnt het e-mailadres lokaal zodra een eventuele externe afmelding is afgehandeld. De beveiligde adrescode voorkomt onbedoelde herinschrijving. De huidige keuze is vijf jaar bewijs en blokkering na afmelding. Controleer vóór ingebruikname of dit past bij de laatste verzending en de verantwoordingsplicht. Beoordeel en onderhoud ook de bewaartermijnen bij de maildiensten.

De [ACM](https://www.acm.nl/nl/verkoop-aan-consumenten/reclame-en-verleiden/spam-voorkomen-uw-reclame) noemt bewuste toestemming, een herkenbare afzender, gratis en snel afmelden en aantoonbaarheid tot vijf jaar na verzending. De [AVG](https://eur-lex.europa.eu/eli/reg/2016/679/2016-05-04?locale=nl) behandelt onder meer toestemming en intrekking, informatie bij verzameling en bezwaar tegen direct marketing in artikelen 7, 13 en 21. De dubbele bevestiging is hier gekozen als extra controle op het e-mailadres.
