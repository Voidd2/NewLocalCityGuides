# CityWalkStories onderweg

Bij slecht bereik kan een al geladen deel van de wandeling bruikbaar blijven. Houd de pagina open. Voor opnieuw openen, films, aanmelden en actuele informatie is verbinding nodig.

- Next.js gebruikt `experimental.useOffline` om onderbroken paginawisselingen opnieuw te proberen. De melding is sluitbaar en komt terug bij een volgende onderbreking.
- Bij een mislukte documentaanvraag geeft `public/sw.js` een lokale foutpagina met een link naar dezelfde URL in het Nederlands, Engels of Duits. De pagina bevat geen accountgegevens.
- De serviceworker bewaart uitsluitend de openbare loopverbindingen uit `/routing/leiden.json`. Een bestaande versie is direct bruikbaar terwijl de browser controleert op updates. Zonder opslag blijft online gebruik mogelijk.
- Installatie vraagt geen taalversies van de homepage op. Documenten, privémateriaal en API-antwoorden komen niet in de serviceworkercache. Versie 7 ruimt oude caches van deze app op. Voor openbare foto's met een unieke bestandsnaam op basis van de inhoud geldt de gewone HTTP-cache.
- De routevoortgang op dit toestel blijft los van deze cache per account bewaard. Test bij wijzigingen aan navigatie, de drie talen en accountwisselingen ook `tests/offline-worker.test.ts` en `tests/route-resume.test.ts`.
