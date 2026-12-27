# Video publiceren

De actuele stappen voor een besloten MP4 met ondertitels staan in [de beheerhandleiding](backend-guide.md). De speler gebruikt de privéopslag van Cloudflare R2. Een gratis account kan in `/trial` de welkomstfilm (`WELCOME`) en na **Ik ben er** één gekozen film bekijken. De opgeslagen halte kan per account verschillen. De overige films en audiogidsen vereisen gidsrechten.

- Bewaar de master buiten Git en buiten de openbare bestanden. Gebruik de vaste locatiecode van de gids.
- Controleer de tekst, het geluid, de poster en de ondertitels in alle drie de talen. Leg historische AI-impressies vast in de filmgegevens. De voorwaarden geven hierover algemene uitleg. Zie de uitzonderingen in de handleiding.
- Bewaar videobronnen uitsluitend privé voor Lucas, met maker of uitgever, bronlink, tijdcodes en bekende voorwaarden. Lucas beslist over openbare vermeldingen.
- Test afspelen, pauzeren en zoeken op een telefoon, ook bij een trage verbinding. Controleer bij elke film de toegang met een gast, een gratis account, een account met gidsrechten en een verlopen sessie. Controleer ook audio, posters en ondertitels.
- Publiceer de registratie in `src/data/published-videos.ts` pas na controle van de bestanden. Een eventueel openbaar fragment vraagt een eigen vrijgave.
- Draai `npm run check` voor de uitrol.

## Leidse filmreeks

De speler vraagt nog steeds de bestaande afgeschermde URL per film op. De achttien opnieuw gemonteerde films gebruiken `leiden-v3-L001-video.mp4` als naammodel. L009, L023, alle audiobestanden, posters en ondertitels blijven op v2. Zie de lijst in `src/lib/media-keys.mjs`. Elk van de twintig codes heeft precies zes bestanden, met dezelfde namen als in de beheerhandleiding. De originele objecten met het voorvoegsel `leiden/` blijven gescheiden. Houd de daadwerkelijke upload, rechten en bronadministratie buiten de repository.

De welkomstfilm duurt 44 seconden. De 19 locatieverhalen omvatten de 13 vaste haltes en 6 extra plekken. De duur in de speler is afgerond op de dichtstbijzijnde seconde. Tien films tonen een historische AI-impressie. De voorwaarden leggen dit uit. Laat de informatie over De Waag en alle andere films gelijklopen met de actieve versie. Controleer bij iedere wissel ook de inhoud van de drie tekstsporen en laat het vorige bestand beschikbaar voor herstel.
