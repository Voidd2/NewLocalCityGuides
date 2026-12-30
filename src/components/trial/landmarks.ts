import type { Locale } from "@/i18n/config";

// Short, public wayfinding cues. No route order, film transcript or paid story.
// Addresses and viewpoints are documented in docs/research/leiden-stops.md.
export const landmarks: Record<string, Record<Locale, string>> = {
  L001: {
    nl: "Kijk omhoog naar de ronde muur op de heuvel. Je kunt de film ook beneden bekijken.",
    en: "Look up at the round wall on the hill. You can also watch from the foot of the hill.",
    de: "Schau zur runden Mauer auf dem Hügel hinauf. Du kannst den Film auch von unten ansehen.",
  },
  L002: {
    nl: "Zoek de fontein aan de kant van de Vismarkt. Kun je de dolfijnen vinden?",
    en: "Find the fountain on the Vismarkt side of the canal. Can you spot the dolphins?",
    de: "Suche den Brunnen auf der Seite des Vismarkts. Entdeckst du die Delfine?",
  },
  L003: {
    nl: "Kijk naar de brug met de twee lange daken. Waar zou je droog staan als het regent?",
    en: "Look for the bridge with two long roofs. Where would you stay dry in the rain?",
    de: "Suche die Brücke mit den zwei langen Dächern. Wo bleibst du bei Regen trocken?",
  },
  L006: {
    nl: "Loop naar de ingang van de grote kerk aan de Kloksteeg 16. Blijf buiten voor de film.",
    en: "Find the entrance of the large church at Kloksteeg 16. Watch the film from outside.",
    de: "Suche den Eingang der großen Kirche an der Kloksteeg 16. Schau dir den Film draußen an.",
  },
  L009: {
    nl: "Kijk bij het water naar het informatiebord over de kruitramp, vlak bij de brug aan de Nieuwsteeg.",
    en: "Look by the water near the Nieuwsteeg bridge for the sign about the gunpowder explosion.",
    de: "Suche am Wasser bei der Brücke an der Nieuwsteeg die Infotafel zur Pulverexplosion.",
  },
  L010: {
    nl: "Zoek de toegang tot de tuin aan het Rapenburg 73. Voor de film kun je buiten blijven.",
    en: "Find the garden entrance at Rapenburg 73. You can watch from outside the gates.",
    de: "Suche den Garteneingang am Rapenburg 73. Du kannst den Film vor dem Tor ansehen.",
  },
  L013: {
    nl: "Zoek het smalle wevershuis op nummer 143 aan de Middelstegracht. Hoe breed schat je de gevel?",
    en: "Look for the narrow weaver’s house at Middelstegracht 143. How wide do you think it is?",
    de: "Suche das schmale Weberhaus an der Middelstegracht 143. Wie breit ist die Fassade wohl?",
  },
  L015: {
    nl: "Zoek de hoge stenen molen. Zie je de houten omloop hoog boven de straat?",
    en: "Look for the tall brick windmill. Can you see the wooden balcony high above the street?",
    de: "Suche die hohe Backsteinmühle. Siehst du den Holzumlauf hoch über der Straße?",
  },
  L016: {
    nl: "Kijk vanaf de kade naar de houten molen bij de brug. Kun je zien waar de wieken vastzitten?",
    en: "Look from the quay at the wooden windmill by the bridge. Can you see where the sails are attached?",
    de: "Schau vom Ufer zur Holzmühle an der Brücke. Wo sind die Flügel befestigt?",
  },
  L017: {
    nl: "Kijk vanaf de zijkant van de brug naar de stadspoort met de koepel. Laat het fietspad vrij.",
    en: "Look towards the domed city gate from beside the bridge. Stand clear of the cycle path.",
    de: "Blicke neben der Brücke zum Stadttor mit der Kuppel. Halte den Radweg frei.",
  },
  L019: {
    nl: "Kijk langs de grote kerk omhoog. Welk raam zou in jouw huis passen?",
    en: "Look up at the side of the church. Which window would fit in your home?",
    de: "Schau an der Seite der Kirche hoch. Welches Fenster würde in dein Zuhause passen?",
  },
  L022: {
    nl: "Ga naar de kant van de Breestraat voor de oude gevel van het stadhuis met zijn brede trap.",
    en: "Head to the Breestraat side of the town hall to see the old façade and its broad steps.",
    de: "Die alte Rathausfassade mit der breiten Treppe liegt auf der Seite der Breestraat.",
  },
  L023: {
    nl: "Zoek aan het water de grote deuren van De Waag, Aalmarkt 21. Kijk naar het beeldhouwwerk erboven.",
    en: "Look for the large doors by the water at Aalmarkt 21. Look up at the carving above them.",
    de: "Suche die großen Türen am Wasser, Aalmarkt 21. Schau dir das Relief darüber an.",
  },
  L024: {
    nl: "Zoek het museum aan de gracht op de Oude Singel 32. Bekijk eerst de gevel vanaf buiten.",
    en: "Find the museum on the canal at Oude Singel 32. Start by looking at the façade from outside.",
    de: "Suche das Museum an der Gracht, Oude Singel 32. Betrachte zuerst die Fassade von außen.",
  },
  L025: {
    nl: "Zoek de ingang van het museum aan de gracht op het Rapenburg 28. Je kunt hier buiten kijken.",
    en: "Find the museum entrance beside the canal at Rapenburg 28. You can watch from outside.",
    de: "Suche den Museumseingang an der Gracht, Rapenburg 28. Du kannst den Film draußen ansehen.",
  },
  L031: {
    nl: "Zoek het kleine atelier aan de Langebrug 89. Waar zou je bij het raam een schildersezel zetten?",
    en: "Find the small studio at Langebrug 89. Where by the window would you put an easel?",
    de: "Suche das kleine Atelier an der Langebrug 89. Wo am Fenster würdest du eine Staffelei aufstellen?",
  },
  L032: {
    nl: "Kijk langs het water naar de ronde koepels van de sterrenwacht. Je hoeft het terrein niet op.",
    en: "Look across the water for the round observatory domes. You can stay outside the grounds.",
    de: "Suche am Wasser die runden Kuppeln der Sternwarte. Du kannst außerhalb des Geländes bleiben.",
  },
  L036: {
    nl: "Zoek de uitkijktorens in het park. Hoe zou je van hieruit de omgeving in de gaten houden?",
    en: "Find the lookout towers in the park. How would you keep watch over the surrounding land?",
    de: "Suche die Wachtürme im Park. Wie würdest du von hier aus die Umgebung im Blick behalten?",
  },
  L039: {
    nl: "Kijk langs de gracht naar de gevel van Bibliotheca Thysiana op de hoek bij de brug.",
    en: "Look along the canal for the façade of Bibliotheca Thysiana on the corner by the bridge.",
    de: "Suche an der Gracht die Fassade der Bibliotheca Thysiana an der Ecke bei der Brücke.",
  },
};
