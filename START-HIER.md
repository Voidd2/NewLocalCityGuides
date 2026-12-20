# CityWalkStories Leiden

Deze versie draait op je eigen computer. Een lokale test verandert niets aan citywalkstories.com en kost bezoekers geen geld.

## Bekijk de gids

1. Open [de startpagina](http://localhost:3123/nl). Als de site niet draait, start dan de lokale server met de opdracht hieronder.
2. Probeer [de gratis wandeling](http://localhost:3123/nl/sample). Kies **Lees alvast mee** of **Ik ben er**. Je kunt door naar de Vismarkt en de [Koornbrug](http://localhost:3123/nl/sample?stop=koornbrug). Verschuif daar de lijn tussen de beelden of tik op een datum. De kijkvragen en de locatiecheck zijn optioneel.
3. Bewaar een plek met het hartje. Open [je favorieten](http://localhost:3123/nl/ontdek?category=saved) of [de kaart](http://localhost:3123/nl/map).
4. Voor de volledige wandeling heb je een lokaal testaccount met toegang nodig. Op de oorspronkelijke ontwikkelcomputer staan de testgegevens in `.wrangler/TOEGANG-LOKAAL.md`. [Log in](http://localhost:3123/nl/login), open [de centrumwandeling](http://localhost:3123/nl/routes/centrum-route) en kies **Start route**. Je kunt halverwege stoppen en later verdergaan.
5. [De prijspagina](http://localhost:3123/nl/pricing) toont de voorgestelde prijs. Er is nog geen kassa. Bekijk [de concurrenten in Leiden en het voorstel voor een prijsproef](docs/CONCURRENTEN-LEIDEN.md).

## Opnieuw starten

Open een terminal in deze map en voer met Node 24 en npm de volgende opdracht uit. Laat het venster open zolang je de website gebruikt. Op de oorspronkelijke computer staat ook een startbestand in `.wrangler/Start-CityWalkStories.cmd`.

```powershell
npm.cmd run dev -- --port 3123 --hostname localhost
```

Op een nieuwe computer volg je [de beheerhandleiding](docs/backend-guide.md). De lokale database, testgegevens en privéopnamen staan buiten Git.

## Video’s en onderzoek

- [Video en ondertiteling toevoegen](docs/backend-guide.md). Gebruik per halte de vaste locatiecode. De Burcht heeft code L001. Zolang een film niet is vrijgegeven, verschijnt er geen afspeelknop voor die film.
- [Controle van de 44 historische haltes en de routes](docs/research/leiden-stops.md).
- [Controle van de 70 lokale vermeldingen](docs/LEIDEN-VENUES.md). Een deel van de musea komt ook in de historische gids voor.
- [Tickets en uitstapjes](http://localhost:3123/nl/activiteiten). Open [de uitleg over GetYourGuide en Tiqets](docs/AFFILIATE-LINKS.md) om te zien welke links commissie kunnen opleveren. De Hortus en de losse rondvaart bevatten lokaal je GetYourGuide-code. De overige knoppen zijn gewone verwijzingen.
- [Bronnen van de websitefoto’s](http://localhost:3123/nl/photos).
- [Wat er voor verkoop nog moet gebeuren](TODOLIST.md). De wandelingen en fietsroute vragen nog een proef op straat. Controleer de vertelteksten nogmaals vóór opname. Houd exclusieve media en definitieve verhalen buiten de openbare GitHub-repository.
