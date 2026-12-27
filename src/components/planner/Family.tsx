import type { Locale } from "@/i18n/config";
import { Star, Search } from "lucide-react";
import { useGuideData } from "@/components/guide/GuideData";

const more = [
  [
    "Kijk goed rond. Wat is hier volgens jou het oudste voorwerp?",
    "Look around. What do you think is the oldest thing here?",
    "Schau dich um. Was ist wohl am ältesten?",
  ],
  [
    "Sluit even je ogen als je veilig stilstaat. Welke twee geluiden hoor je?",
    "Stand still somewhere safe and listen. Which two sounds can you hear?",
    "Bleib an einem sicheren Ort stehen. Welche zwei Geräusche hörst du?",
  ],
  [
    "Wijs een detail aan dat iemand die haast heeft zou missen.",
    "Point out one detail someone in a hurry might miss.",
    "Zeig ein Detail, das man in Eile übersehen könnte.",
  ],
  [
    "Stel je voor dat je honderd jaar terug in de tijd gaat. Wat zou hier anders zijn?",
    "Travel back a hundred years in your mind. What would be different here?",
    "Reise in Gedanken hundert Jahre zurück. Was wäre hier anders?",
  ],
];
export const familyText = {
  nl: {
    mode: "Met kinderen",
    find: "Speuropdracht",
    star: "Gevonden",
    earned: "Ster verdiend",
    oneStar: "ster",
    stars: "sterren",
    pace: "Rustig tempo met vijf minuten per verhaal en speuropdrachten.",
    done: "Gezien",
    none: "Je hebt alle plekken bekeken of overgeslagen. Pas ‘Mijn keuzes’ aan om nog een wandeling te maken.",
    skipStart: "Je startpunt telt alleen mee als vertrekplek.",
    flex: "Hele route",
    time: "Wandelduur",
    taste: "Proef onderweg",
    cheese: "Voeg een kaasstop toe",
    hours: "Geen passende pauze tijdens deze wandeling",
    closed: "De pauze past niet meer binnen de openingstijden. Sla deze stop gerust over.",
  },
  en: {
    mode: "With kids",
    find: "Spot it",
    star: "Found it",
    earned: "Star earned",
    oneStar: "star",
    stars: "stars",
    pace: "Easy pace with five minutes per story and things to spot.",
    done: "Seen",
    none: "You’ve seen or passed on every place. Edit ‘My choices’ to plan another walk.",
    skipStart: "Your chosen place is only used as a departure point.",
    flex: "Full walk",
    time: "Walk length",
    taste: "Taste Leiden",
    cheese: "Add a cheese stop",
    hours: "No stop fits this walk",
    closed: "There isn’t enough time before closing. Feel free to skip this stop.",
  },
  de: {
    mode: "Mit Kindern",
    find: "Suchaufgabe",
    star: "Gefunden",
    earned: "Stern verdient",
    oneStar: "Stern",
    stars: "Sterne",
    pace: "Gemütliches Tempo mit fünf Minuten pro Geschichte und Suchaufgaben.",
    done: "Gesehen",
    none: "Alle Orte sind gesehen oder ausgelassen. Bearbeite „Meine Auswahl“ für eine weitere Route.",
    skipStart: "Der gewählte Ort dient nur als Ausgangspunkt.",
    flex: "Ganze Route",
    time: "Dauer",
    taste: "Leiden probieren",
    cheese: "Käsepause hinzufügen",
    hours: "Keine passende Pause auf dieser Route",
    closed: "Bis zum Ladenschluss bleibt zu wenig Zeit. Du kannst diese Station überspringen.",
  },
};
export function Challenge({
  id,
  locale,
  count,
  earned,
  award,
  custom,
}: {
  id: string;
  locale: Locale;
  count: number;
  earned: boolean;
  award: () => void;
  custom?: string;
}) {
  const { clues } = useGuideData();
  const t = familyText[locale];
  const options = clues[id] ?? more[Number(id.slice(1)) % more.length];
  const task = custom ?? options?.[{ nl: 0, en: 1, de: 2 }[locale]];
  return (
    <section className="my-4 rounded-2xl bg-[#f7ead4] p-4 text-sm">
      <h2 className="flex items-center gap-2 font-sans font-bold">
        <Search size={16} />
        {t.find}
        <span className="ml-auto flex items-center gap-1">
          <Star size={16} fill="#ffc652" />
          {count}
        </span>
      </h2>
      <p className="mt-2 leading-6">{task}</p>
      <button
        type="button"
        disabled={earned}
        className="mt-2 flex min-h-11 items-center gap-2 rounded-full bg-white px-4 font-bold"
        onClick={award}
      >
        <Star size={17} fill={earned ? "#ffc652" : "none"} />
        {earned ? t.earned : t.star}
      </button>
    </section>
  );
}
