# Nieuwsbrief van CityWalkStories

## Direct aanmelden

De nieuwsbrief gebruikt één leeg selectievakje met de tekst **Ja, ik wil e-mails van CityWalkStories met aanbiedingen en reclame.** Wie dit aanvinkt en op **Aanmelden** drukt, geeft direct toestemming voor de nieuwsbrief van CityWalkStories. Deze kan ook nieuwe stadswandelingen in andere steden aankondigen. Een account, aankoop of opgeslagen wandeling geeft nooit toestemming.

Het formulier stuurt geen verificatie- of welkomstmail. Een nieuwe inschrijving wordt direct in Cloudflare D1 vastgelegd. De website geeft bewust hetzelfde antwoord voor een nieuwe inschrijving, een bestaand adres en een eerdere afmelding. Zo kan niemand het ledenbestand opvragen via het formulier. Een dubbele aanvraag wijzigt geen bestaande keuzes. De website verstuurt zelf geen campagnes.

## Bij een nieuw account

Het [registratieformulier](../src/components/dashboard/LoginPage.tsx) toont hetzelfde vakje. Het staat standaard uit. De bezoeker kan zonder nieuwsbrief een account maken en de proefwandeling starten. Alleen na een geslaagde registratie met het vakje aan stuurt [de browser](../src/components/dashboard/registration-newsletter.ts) een afzonderlijk verzoek naar `POST /api/newsletter`. Dit verzoek bevat het accountnummer, de gegeven toestemming, de taal, de bron `account` en de versie van de toestemming. De server leest het e-mailadres uit de actieve sessie. Als het account inmiddels is gewisseld of de bezoeker een ander adres meestuurt, weigert de server deze aanmelding. Een gewone login stuurt dit verzoek nooit.

Als de nieuwsbriefaanmelding na vijf seconden nog geen bevestiging heeft, kan de bezoeker doorgaan met het nieuwe account. De melding gaat alleen over de nieuwsbrief. Wie zich eerder afmeldde, blijft afgemeld. Via Mijn account kan de bezoeker ook rechtstreeks naar de [afmeldpagina](http://localhost:3123/nl/privacy/newsletter).

## Lokaal testen

1. Start `npm run dev -- --port 3123`. De voorbereiding maakt de tabellen in [newsletter.sql](../scripts/newsletter.sql). De ontwikkelserver accepteert uitsluitend adressen op `.invalid` en gebruikt geen externe maildienst.
2. Open de homepage en voer een nieuw adres in, bijvoorbeeld `wandeling-1@voorbeeld.invalid`. Vink de toestemming aan en meld je aan. Je bent meteen klaar.
3. Kies **Afmelden** bij het formulier of open [de afmeldpagina](http://localhost:3123/nl/privacy/newsletter). Vul het testadres in en druk op **Afmelden**. Er is geen inlog of e-mailbevestiging nodig.
4. Met `node tests/newsletter-local.mjs 3123` controleer je de lokale API en D1 met een tijdelijk testadres. `npm test -- tests/newsletter.test.ts` controleert onder meer oude aanvragen, afmeldingen, limieten en een gesimuleerde maildienst.
5. Gebruik op [de registratiepagina](http://localhost:3123/nl/login?next=/trial) twee verschillende lokale testadressen op `.invalid`. Controleer dat alleen het account met het aangevinkte vakje een aanvraag voor de nieuwsbrief oplevert en dat beide accounts verder kunnen naar de proefwandeling.

## In productie inschakelen

1. Controleer bedrijfsidentiteit, privacycontact, verwerkingsafspraken, eventuele internationale doorgiften en bewaartermijnen. Privacyverzoeken komen binnen via /contact totdat het e-mailadres van Haascom werkt. Controleer de tabel contact_messages regelmatig. Houd afmelden mogelijk als je aanmeldingen pauzeert.
2. Maak een back-up. Pas [het schema](../scripts/newsletter.sql) toe op de bedoelde D1-database. Een eigen binding `CWS_NEWSLETTER_DB` krijgt voorrang. Zonder deze binding gebruikt de app afzonderlijke tabellen in `CWS_AUTH_DB`. Neem bestaande afmeldingen mee bij iedere verhuizing.
3. Bewaar `CWS_NEWSLETTER_SECRET` als een stabiel versleuteld Worker-geheim van minimaal 32 tekens. Wijzig dit niet bij gewone releases. Het beschermt de herkenning van eerdere adressen, afmeldingen en tijdelijke tellers. Alleen bij gebruik van de aparte HTTP-onderhoudstaak is ook een eigen `CWS_NEWSLETTER_MAINTENANCE_SECRET` nodig.
4. Zet `CWS_NEWSLETTER_ORIGIN` op de exacte publieke HTTPS-herkomst zonder afsluitende slash. Kies eventueel `CWS_NEWSLETTER_DAILY_LIMIT=100` voor honderd nieuwe contacten per UTC-dag. Leeg betekent geen daglimiet. Gebruik een positief geheel getal van maximaal negen cijfers. Een afmelding maakt die dag geen extra plaats vrij. Bij een volle lijst blijft afmelden beschikbaar.
5. Richt de onderhoudstaak hieronder in. Zet `CWS_NEWSLETTER_ENABLED=1` om directe aanmeldingen toe te laten. Zonder die instelling is aanmelden buiten de ontwikkelserver uitgeschakeld. Laat `CWS_NEWSLETTER_SYNC` leeg voor uitsluitend D1. De oude Resend-variabelen worden niet meer gebruikt.

## Eerdere versies van het formulier

Het schema opnieuw toepassen voegt een index toe en activeert geen oude aanvragen. Het veld `confirmed_at` is om compatibiliteitsredenen behouden. Bij `cws-leiden-single-2` en `cws-marketing-3` staat daar het moment waarop het formulier toestemming vastlegde, gelijk aan `requested_at`. Dit bewijst geen bezit van de mailbox. Bij oudere bevestigde aanvragen blijft het oorspronkelijke tijdstip behouden.

- Onbevestigde oude aanvragen blijven buiten de doelgroep en vervallen na 24 uur. Alleen een nieuwe, expliciete inzending kan zo’n aanvraag eerder vervangen. De nieuwe toestemming en taal zijn dan leidend. Oude bevestigingslinks activeren niets.
- Eerdere afmeldingen blijven geblokkeerd. Ook een verse formulierinzending, een herhaalde klik of een positieve providerstatus kan ze niet opnieuw activeren. Bestaande persoonlijke afmeldlinks blijven bruikbaar.
- Selecteer voor de algemene nieuwsbrief met aanbiedingen en aankondigingen van nieuwe steden alleen `consent_version = 'cws-marketing-3' AND confirmed_at IS NOT NULL AND withdrawn_at IS NULL AND sync_action IS NULL AND email IS NOT NULL`. Filter daarnaast op de juiste taal. De kolom `city` geeft de stad van het formulier aan. De oude kolom `future_cities` blijft voor de nieuwe versie op 0 omdat er geen afzonderlijke keuze is gemaakt.
- Oudere inschrijvingen behouden hun oorspronkelijke reikwijdte. Bij `cws-leiden-single-2` geldt toestemming voor e-mails over Leiden en alleen bij `future_cities = 1` ook voor de eerder beschreven stadsberichten. Controleer vóór een eventuele import afzonderlijk afmeldingen en klachten bij vroegere diensten. De site importeert geen bestaande lijsten automatisch.

## Afmelden en misbruik beperken

Het formulier op `/{taal}/privacy/newsletter` en de oude persoonlijke afmeldlink werken zonder account of verificatie. Alleen een expliciete aanvraag via `POST /api/newsletter/manage` wijzigt de keuze. Een automatisch bezoek aan een link doet niets. De website maakt niet bekend of een ingevoerd adres voorkomt. Als het adres op de lijst staat, wordt de blokkade direct opgeslagen.

Zonder mailboxcontrole kan iemand een ander adres invoeren, ook bij afmelden. Beide formulieren controleren de herkomst, accepteren begrensde JSON, hebben een verborgen veld tegen eenvoudige bots en hanteren afzonderlijke limieten van acht pogingen per uur per verbindingsadres. Voor deze tellers wordt een elk uur wisselende code bewaard. Zorg dat alleen Cloudflare de kop `CF-Connecting-IP` kan invullen. Stel ook snelheidslimieten in bij Cloudflare en monitor afwijkende aantallen, bounces en klachten. Een persoonlijke afmeldlink blijft bruikbaar als de limiet voor het openbare formulier is bereikt.

## Optioneel koppelen aan MailerLite

Gebruik een eigen omgeving voor CityWalkStories. Afmelden geldt daar voor de hele abonnee. Zorg voor een herkenbare, geverifieerde afzender en een werkende afmeldlink van de maildienst in iedere campagne.

- Controleer in [MailerLite](https://www.mailerlite.com/help/how-to-use-double-opt-in-when-collecting-subscribers) onder **Account settings → Subscribe settings** dat **Double opt-in for API and integrations** uit staat. Controleer ook automatische welkomstmails. Deze instellingen kunnen andere integraties in dezelfde omgeving beïnvloeden. De website wijzigt ze niet.
- Gebruik voor de algemene nieuwsbrief één nieuwe, lege groep per taal. Houd bestaande Leidse groepen apart. Stel `MAILERLITE_API_KEY` en drie verschillende groeps-ID’s in via `MAILERLITE_GROUP_ID_NL`, `MAILERLITE_GROUP_ID_EN` en `MAILERLITE_GROUP_ID_DE`.
- Configureer een [ondertekende webhook](https://developers.mailerlite.com/api/webhooks) voor losse meldingen van `subscriber.unsubscribed`, `subscriber.bounced` en `subscriber.spam_reported` naar `/api/newsletter/mailerlite`. Bewaar het geheim als `MAILERLITE_WEBHOOK_SECRET`.
- Stel pas na controle `CWS_NEWSLETTER_SYNC=mailerlite-single` in. Dan worden nieuwe inschrijvingen na lokale opslag via de [abonnee-API](https://developers.mailerlite.com/api/subscribers) gekoppeld. De app forceert geen actieve status en vraagt geen herinschrijving aan. De oude instelling `mailerlite` activeert geen koppeling meer. Eerdere D1-inschrijvingen worden niet automatisch overgezet.
- Test met gecontroleerde adressen alle talen en afmeldingen in beide richtingen voordat je een campagne plant. Dit is een afzonderlijke externe proef. De lokale tests gebruiken uitsluitend simulaties en lokale D1.

## Onderhoud

- [De Worker](../worker.mjs) ruimt dagelijks om 03.13 UTC verlopen tellers, verouderde afmeldingen en oude openstaande inschrijvingen op. Er is geen externe maildienst geactiveerd. Bij activering van MailerLite is ook de HTTP-onderhoudstaak nodig. Doe dan regelmatig een lege `POST /api/newsletter/maintenance` met `Authorization: Bearer <CWS_NEWSLETTER_MAINTENANCE_SECRET>`. Deze verwerkt maximaal vijf koppelingen per keer, met afmeldingen eerst. Herhaal totdat `remaining` nul is. De afzonderlijke teller `legacy` geeft oudere openstaande inschrijvingen aan. Deze gaan niet naar de nieuwe groepen. Afmeldingen van alle versies blijven werken.
- Controleer openstaande fouten bij de dienst. Pauzeer verzendingen zolang er afmeldingen openstaan. Houd de koppeling voor afmeldingen beschikbaar als je inschrijvingen pauzeert. Een afmelding blijft lokaal gelden terwijl een externe update opnieuw wordt geprobeerd.
- Bij een verzoek per e-mail kan een bevoegde beheerder met dezelfde autorisatie JSON sturen naar het onderhoudseindpunt met `{"unsubscribe":"adres@voorbeeld.invalid"}`. Zet adressen en sleutels nooit in URL’s, logs of gedeelde scripts. Bij `pending: true` staat de blokkade lokaal vast en moet de maildienst nog worden bijgewerkt.
- De tabel bevat de opgegeven taal, stad van aanmelding, bron, exacte toestemmingstekst, versie en tijdstippen in UTC-milliseconden. Verhoog bij wijzigingen aan de toestemmingsvraag ook de versie in [newsletter-copy.ts](../src/lib/newsletter-copy.ts).
- Na afmelding verdwijnt het e-mailadres lokaal zodra een eventuele externe afmelding is afgehandeld. De afgeschermde adrescode voorkomt onbedoelde herinschrijving. De huidige keuze is vijf jaar bewijs en blokkering na afmelding. Controleer vóór ingebruikname of dit aansluit op de laatste verzending en de verantwoordingsplicht. Onderhoud ook de bewaartermijnen bij de maildienst.

De [ACM](https://www.acm.nl/nl/verkoop-aan-consumenten/reclame-en-verleiden/spam-voorkomen-uw-reclame) noemt bewuste toestemming, een herkenbare afzender, gratis en snel afmelden en aantoonbaarheid tot vijf jaar na verzending. De [AVG](https://eur-lex.europa.eu/eli/reg/2016/679/2016-05-04?locale=nl) behandelt onder meer toestemming en intrekking, informatie bij verzameling en bezwaar tegen direct marketing in artikelen 7, 13 en 21.
