import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useLocale } from "next-intl";
import type { Locale } from "@/i18n/config";
import { museumImages } from "../../data/museum-intro";
import { MemberLink } from "../guide/MemberNavigation";
import styles from "./DaySuggestions.module.css";

const copy = {
  nl: {
    title: "Ook leuk onderweg",
    note: "Kies zelf waar je pauzeert. Museumbezoek en eten betaal je apart.",
    naturalis: "Kijk eens goed naar de bovenkaak van Trix. Kun jij zien waar deze T. rex ooit gebeten werd?",
    fish: "Proef haring of een portie warme kibbeling bij ons familiebedrijf, in de winkel of op de markt.",
    lakenhal: "Rembrandt was een jaar of achttien toen hij de Brillenverkoper schilderde. Welk van de vijf zintuigen beeldde hij uit?",
    museumLink: "Bezoek en tickets",
    fishLink: "Waar en wanneer?",
  },
  en: {
    title: "Stops along the way",
    note: "Take a break wherever you like. Museum admission and food cost extra.",
    naturalis: "Look closely at the upper jaw of Trix the T. rex. Can you spot where another animal bit her?",
    fish: "Try Dutch herring or kibbeling, crispy bites of fried fish, at our family’s shop or market stall.",
    lakenhal: "Rembrandt was about 18 when he painted The Spectacles Seller. Which of the five senses does it represent?",
    museumLink: "Visit and tickets",
    fishLink: "Locations and hours",
  },
  de: {
    title: "Tipps für unterwegs",
    note: "Mach Pause, wo du möchtest. Museumseintritte und Essen bezahlst du separat.",
    naturalis: "Schau Trix, dem Tyrannosaurus rex, ins Maul. Findest du die Spuren einer alten Bisswunde im Oberkiefer?",
    fish: "Probiere Hering oder Kibbeling, knusprig gebackene Fischstücke, im Laden oder am Marktstand unserer Familie.",
    lakenhal: "Rembrandt war erst etwa 18, als er den Brillenverkäufer malte. Welchen der fünf Sinne stellt das Bild dar?",
    museumLink: "Besuch und Tickets",
    fishLink: "Standorte und Öffnungszeiten",
  },
};

export function DaySuggestions({ compact = false }: { compact?: boolean }) {
  const t = copy[useLocale() as Locale];
  const stops = [
    { title: "Naturalis", image: museumImages.L029!.src, href: "/leiden/museums/naturalis#tickets", text: t.naturalis, action: t.museumLink },
    { title: "Schaap’s Vishandel", image: "/images/spots/schaapsvis-winkel.webp", href: "/leiden/schaapsvishandel", text: t.fish, action: t.fishLink },
    { title: "Museum De Lakenhal", image: museumImages.L024!.src, href: "/leiden/museums/museum-de-lakenhal#tickets", text: t.lakenhal, action: t.museumLink },
  ];
  return (
    <section className={styles.suggestions}>
      <h2>{t.title}</h2>
      <p>{t.note}</p>
      <div className={styles.cards}>
        {stops.map(stop => (
          <MemberLink key={stop.href} href={stop.href} className={styles.card}>
            <div className={styles.photo}>
              <Image src={stop.image} alt="" fill sizes={compact
                ? "(max-width: 485px) 92vw, 240px"
                : "(max-width: 485px) 92vw, (min-width: 1500px) 420px, 30vw"} />
            </div>
            <div className={styles.caption}>
              <h3>{stop.title}</h3>
              <p>{stop.text}</p>
              <span>{stop.action} <ArrowRight size={17} aria-hidden /></span>
            </div>
          </MemberLink>
        ))}
      </div>
    </section>
  );
}
