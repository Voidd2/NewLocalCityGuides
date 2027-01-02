import type { Locale } from "./config";

type Messages = typeof import("../../messages/nl.json");

const copy = {
  nl: {
    tag: "Gratis tijdens de bèta",
    start: "Start gratis met de bèta",
    register: "Test de hele gids tot de bèta stopt. Je betaalt niets, ook niet achteraf.",
    intro: "Maak een gratis account en ontdek Leiden met alle verhalen, films, wandelroutes en de interactieve kaart.",
    terms: "Je gratis toegang stopt na de bèta. Geen betaalgegevens nodig en geen automatische betaling.",
    tickets: "Tickets voor musea en rondvaarten koop je apart.",
    choose: "Kies zelf je startpunt en wandel op je eigen tempo.",
    map: "Volg de kaart langs de grachten en over de bruggen. Pauzeer wanneer je wilt.",
    active: "Je hebt de hele Leidse gids tijdens de bèta.",
    login: "Log in voor de volledige stadsgids.",
    account: "Ja, voor de hele gids heb je een gratis account nodig. Een fragment bij De Burcht kun je zonder account lezen.",
  },
  en: {
    tag: "Free during beta",
    start: "Join the free beta",
    register: "Try the full guide until the beta ends. No payment details or automatic charges.",
    intro: "Create a free account to explore Leiden with every story, film, walking route and the interactive map.",
    terms: "Free access ends with the beta. No payment details or automatic charges.",
    tickets: "Museum and canal cruise tickets are sold separately.",
    choose: "Choose your starting point and walk at your own pace.",
    map: "Follow the map along canals and over bridges. Stop whenever you like.",
    active: "You have the full Leiden guide during beta.",
    login: "Sign in to open the full city guide.",
    account: "Yes, you need a free account for the full guide. You can read an excerpt about De Burcht without one.",
  },
  de: {
    tag: "Kostenlos in der Betaphase",
    start: "Kostenlos mitmachen",
    register: "Teste den ganzen Stadtführer bis zum Ende der Betaphase. Keine automatische Abbuchung.",
    intro: "Erstelle ein kostenloses Konto und entdecke Leiden mit allen Geschichten, Filmen, Spaziergängen und der interaktiven Karte.",
    terms: "Der kostenlose Zugang endet mit der Betaphase. Keine Zahlungsdaten nötig und keine automatische Abbuchung.",
    tickets: "Tickets für Museen und Grachtenfahrten buchst du separat.",
    choose: "Wähle deinen Startpunkt und geh in deinem eigenen Tempo.",
    map: "Folge der Karte entlang der Grachten und über die Brücken. Mach Pause, wann du möchtest.",
    active: "Du hast in der Betaphase den kompletten Stadtführer für Leiden.",
    login: "Melde dich für den vollständigen Stadtführer an.",
    account: "Ja, für den kompletten Stadtführer brauchst du ein kostenloses Konto. Einen Auszug über De Burcht kannst du ohne Konto lesen.",
  },
};

// Keep the regular sales and sample copy intact for the build after the beta.
export function betaMessages(locale: Locale, m: Messages) {
  const c = copy[locale];
  const offer = c.tag + ". " + c.intro;
  const info = c.terms + " " + c.tickets;
  const steps = { howStep1Title: c.start, howStep2Desc: c.choose, howStep3Desc: c.map };
  return {
    ...m,
    beta: c,
    home: { ...m.home, ...steps, previewDuration: c.tag, faq2A: offer, faq4A: c.account, accountWithoutFilms: c.account },
    about: { ...m.about, ...steps, faq1A: offer, faq2A: c.terms },
    pricing: { ...m.pricing, availability: c.tag, trialAccess: c.intro },
    guideGate: { ...m.guideGate, title: c.tag, trial: c.start, description: c.intro, sales: c.terms },
    routePreview: { ...m.routePreview, unlockDesc: offer },
    walkthrough: { ...m.walkthrough, startBody: c.choose, mapBody: c.map, sample: c.start },
    walk: { ...m.walk, routesIntro: c.choose + " " + c.map, priceNote: info, videoNote: offer },
    login: { ...m.login, subtitle: c.login, registerTitle: c.tag, registerSubtitle: c.register },
    storyPreview: { ...m.storyPreview, price: c.tag + "." },
    paywall: { ...m.paywall, loginDesc: c.login, buyDesc: offer },
    termsPage: { ...m.termsPage, launchNotice: offer + " " + info },
    sample: { ...m.sample, follow: offer },
  };
}
