import { betaEnabled } from "../../lib/beta";

export const filmCopy = {
  nl: {
    arrived: "Ik ben hier", read: "Lees het verhaal", info: "Praktische info",
    watch: "Bekijk video", choices: "Terug naar keuzes",
    saveFailed: "Je taalkeuze kon niet worden opgeslagen.",
    title: "Leiden in beeld", welcome: "Welkom in Leiden", list: "Alle films", preview: "Gratis te bekijken", upgrade: "Bekijk de volledige gids", listen: "Luisteren",
    note: betaEnabled
      ? "Tijdens de bèta bekijk je met een gratis account alle 20 films uit de Leidse stadsgids. De films zijn Engels gesproken, met Nederlandse, Engelse en Duitse ondertitels."
      : "Met een gratis account bekijk je de introductiefilm en één film op een plek die je zelf kiest. De overige films horen bij de betaalde gids. De films zijn Engels gesproken, met Nederlandse, Engelse en Duitse ondertitels.",
    start: "Start je wandeling hier", intro: "Plan je wandeling", explore: "Bekijk de films",
  },
  en: {
    arrived: "I’m here", read: "Read the story", info: "Practical info",
    watch: "Watch video", choices: "Back to choices",
    saveFailed: "We couldn’t save your language preference.",
    title: "Leiden on film", welcome: "Welcome to Leiden", list: "All films", preview: "Free to watch", upgrade: "Explore the full guide", listen: "Listen",
    note: betaEnabled
      ? "During the beta, a free account lets you watch all 20 films in the Leiden guide. All films have English narration and English, Dutch and German subtitles."
      : "A free account lets you watch the introduction and one film at a stop you choose. The remaining films require the paid guide. All films have English narration and Dutch, English and German subtitles.",
    start: "Start your walk here", intro: "Plan your walk", explore: "Browse films",
  },
  de: {
    arrived: "Ich bin da", read: "Geschichte lesen", info: "Praktische Infos",
    watch: "Video ansehen", choices: "Zurück zur Auswahl",
    saveFailed: "Deine Sprachwahl konnte nicht gespeichert werden.",
    title: "Leiden im Film", welcome: "Willkommen in Leiden", list: "Alle Filme", preview: "Kostenlose Filme", upgrade: "Zum vollständigen Stadtführer", listen: "Anhören",
    note: betaEnabled
      ? "Während der Beta kannst du mit einem kostenlosen Konto alle 20 Filme im Stadtführer für Leiden ansehen. Alle Filme haben englischen Ton und deutsche, englische und niederländische Untertitel."
      : "Mit einem kostenlosen Konto siehst du den Einführungsfilm und einen Film an einer Station deiner Wahl. Für die weiteren Filme brauchst du den kostenpflichtigen Stadtführer. Alle Filme haben englischen Ton und deutsche, englische und niederländische Untertitel.",
    start: "Spaziergang hier starten", intro: "Spaziergang planen", explore: "Filme ansehen",
  },
};
