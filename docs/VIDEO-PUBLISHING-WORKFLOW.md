# Video publiceren

De actuele stappen voor een besloten MP4 met ondertitels staan in [de beheerhandleiding](backend-guide.md). De speler gebruikt de privéopslag van Cloudflare R2. Een gratis account kan in `/trial` de welkomstfilm (`WELCOME`) en na **Ik ben er** één gekozen film bekijken. De opgeslagen halte kan per account verschillen. De overige films en audiogidsen vereisen gidsrechten.

- Bewaar de master buiten Git en buiten de openbare bestanden. Gebruik de vaste locatiecode van de gids.
- Controleer de tekst, het geluid, de poster en de ondertitels in alle drie de talen. Vermeld een historische AI-impressie als zodanig. Zie de uitzonderingen in de handleiding.
- Bewaar videobronnen uitsluitend privé voor Lucas, met maker of uitgever, bronlink, tijdcodes en bekende voorwaarden. Lucas beslist over openbare vermeldingen.
- Test afspelen, pauzeren en zoeken op een telefoon, ook bij een trage verbinding. Controleer bij elke film de toegang met een gast, een gratis account, een account met gidsrechten en een verlopen sessie. Controleer ook audio, posters en ondertitels.
- Publiceer de registratie in `src/data/published-videos.ts` pas na controle van de bestanden. Een eventueel openbaar fragment vraagt een eigen vrijgave.
- Draai `npm run check` voor de uitrol.
