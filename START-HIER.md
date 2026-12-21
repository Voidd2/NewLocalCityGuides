# CityWalkStories Leiden

Deze versie draait op je eigen computer. Een lokale test verandert niets aan citywalkstories.com en kost bezoekers geen geld.

## Bekijk de gids

1. Open [de startpagina](http://localhost:3123/nl). Als de site niet draait, start dan de lokale server met de opdracht hieronder.
2. Open [De Burcht](http://localhost:3123/nl/sample) zonder account. Lees het verhaal van gravin Ada en probeer de kijkvraag. Je hoeft je locatie niet te delen.
3. [Log in](http://localhost:3123/nl/login) met een gratis testaccount. Als de films lokaal zijn geladen en ingeschakeld, toont [de filmbibliotheek](http://localhost:3123/nl/films) de welkomstfilm en de film bij De Burcht. Beide zijn ook als audiogids beschikbaar.
4. Geef je testaccount [lokale gidsrechten](docs/backend-guide.md). Open [de planner](http://localhost:3123/nl/plan) en kies je startpunt voor **Het beste van Leiden**. Probeer de gezinsstand, onderbreek de wandeling en ga later verder. Controleer ook [de kaart](http://localhost:3123/nl/map) en de overige films.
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
