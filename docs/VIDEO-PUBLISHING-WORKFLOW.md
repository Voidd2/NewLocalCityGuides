# Video publiceren

De actuele stappen voor een besloten MP4 met ondertitels staan in [de beheerhandleiding](backend-guide.md). De speler gebruikt de privéopslag van Cloudflare R2. Een gratis account kan in `/trial` de welkomstfilm (`WELCOME`) en na **Ik ben er** één gekozen film bekijken. De opgeslagen halte kan per account verschillen. De overige films en audiogidsen vereisen gidsrechten.

- Bewaar de master buiten Git en buiten de openbare bestanden. Gebruik de vaste locatiecode van de gids.
- Controleer de tekst, het geluid, de poster en de ondertitels in alle drie de talen. Leg historische AI-impressies vast in de filmgegevens. De voorwaarden geven hierover algemene uitleg. Zie de uitzonderingen in de handleiding.
- Bewaar videobronnen uitsluitend privé voor Lucas, met maker of uitgever, bronlink, tijdcodes en bekende voorwaarden. Lucas beslist over openbare vermeldingen.
- Test afspelen, pauzeren en zoeken op een telefoon, ook bij een trage verbinding. Controleer bij elke film de toegang met een gast, een gratis account, een account met gidsrechten en een verlopen sessie. Controleer ook audio, posters en ondertitels.
- Publiceer de registratie in `src/data/published-videos.ts` pas na controle van de bestanden. Een eventueel openbaar fragment vraagt een eigen vrijgave.
- Draai `npm run check` voor de uitrol.

## Leidse filmreeks

De speler vraagt nog steeds de bestaande afgeschermde URL per film op. Gebruik bij updates de juiste versie per bestand. WELCOME, L009 en L015 gebruiken v4 voor hun film, Engelse audio en drie VTT-sporen. Voor L001, L019, L024, L031 en L036 is alleen het beeld vernieuwd. Bij L022 is alleen het Duitse spoor op v4 gezet. Andere bestanden blijven hun eerdere versie gebruiken. Zie de lijst in `src/lib/media-keys.mjs`. Elk van de twintig codes heeft precies zes bestanden, met dezelfde namen als in de beheerhandleiding. De originele objecten met het voorvoegsel `leiden/` blijven gescheiden. Houd de daadwerkelijke upload, rechten en bronadministratie buiten de repository.

De welkomstfilm duurt 44 seconden. De 19 locatieverhalen omvatten de 13 vaste haltes en 6 extra plekken. De duur in de speler is afgerond op de dichtstbijzijnde seconde. Tien films tonen een historische AI-impressie. De voorwaarden leggen dit uit. Laat de informatie over De Waag en alle andere films gelijklopen met de actieve versie. Controleer bij iedere wissel ook de inhoud van de drie tekstsporen en laat het vorige bestand beschikbaar voor herstel.
