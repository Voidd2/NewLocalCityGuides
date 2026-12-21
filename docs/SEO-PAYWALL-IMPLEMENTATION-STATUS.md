# Toegang tot CityWalkStories

## Wat bezoekers zien

- Bij [De Burcht](http://localhost:3123/nl/sample) kan iedereen het eerste verhaal lezen en de kijkvraag proberen. Oude links naar een andere proefhalte openen het beginscherm van De Burcht.
- Na inloggen opent een gratis account de [proefwandeling](http://localhost:3123/nl/trial) met de introductiefilm. De eerste bevestiging via **Ik ben er** voegt één gekozen film toe. De proefpagina heeft `noindex`. Voor een publieke verwijzing blijven de stadspagina en het leesvoorbeeld bij De Burcht geschikt.
- Bij een gidsroute zien bezoekers een foto, korte introductie, duur en afstand. De stopvolgorde, vertrekgegevens en navigatie zitten achter de toegangstoets.
- De openbare plekindex, kaartjes op de blog en het bestand `llms-full.txt` publiceren geen complete plaatsengids. De sitemap bevat onder meer De Burcht en pagina’s met losse ticketaanbiedingen. De detailpagina’s van de Vismarkt en de Koornbrug blijven afgeschermd. Schaapsvishandel heeft een openbare pagina voor de winkel en markt.
- De proefprijs staat op de prijspagina. De verkoop staat uit. Er is geen incasso of automatische abonnementsverlenging.

## Controle per verzoek

De server leest de sessie uit de cookie en kijkt de geldigheidsduur en het bestaande recht `users.has_paid = 1` na in D1. De servercomponenten gebruiken `hasGuideAccess()` uit [guide-access.ts](../src/lib/guide-access.ts). De privé-API’s gebruiken dezelfde controle in [session-server.ts](../src/lib/session-server.ts). Registreren, inloggen of inschrijven op de nieuwsbrief verleent geen recht op de gids.

Voor media controleren zowel de [Cloudflare Worker](../src/lib/media-worker.ts) als de [Next-route](../src/app/api/premium/media/%5Bid%5D/%5Bname%5D/route.ts) de sessie en [filmtoegang](../src/lib/trial-access.ts). De uitzonderingen voor een gratis account zijn `WELCOME` en de gekozen code in `trial_unlocks`. Dezelfde regel geldt voor de film, het audiobestand, de poster en de ondertitels.

De component [ProtectedGuide](../src/components/guide/ProtectedGuide.tsx) levert de gegevens voor de wandeling na de controle. De eigen locatie van de wandelaar en de routeberekening blijven op het apparaat. Bij een verlopen of ingetrokken sessie verbergt de app ook de open gids bij de volgende sessiecontrole. De serviceworker bewaart geen besloten pagina’s of API-antwoorden.

## Controleren na wijzigingen

1. Voer `npm run check` uit. De productiebuild scant ook de gegenereerde browserbestanden, statische pagina’s en tekstfeeds op betaalde inhoud met `npm run guide:check`.
2. Controleer de eerste halte en de URL’s voor de planner, kaart, individuele locaties, vaste routes, eigen routes en opgeslagen routes in alle drie de talen. Gebruik zowel een gast als een gratis account en een [lokaal testaccount met gidsrechten](backend-guide.md). Controleer bij een actieve filmbibliotheek dat een gast moet inloggen, een gratis account de welkomstfilm en na bevestiging één gekozen film ziet en een account met gidsrechten alle vrijgegeven films kan afspelen.
3. Test als ingelogde gebruiker het intrekken van de toegang, uitloggen in een ander tabblad en teruggaan in de browser.
4. Houd bronbestanden en eerder gemaakte exports buiten publieke distributie. De controle op de website kan eerder gedeelde kopieën niet intrekken.
