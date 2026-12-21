import Image from "next/image";
import { ArrowRight, Landmark, LockKeyhole, Ship, Smile, Umbrella } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { publicEntities, publicEntityPath } from "@/data/public-entities";
import { museumImages, museumIntro } from "@/data/museum-intro";
import { placePreview, previewName } from "@/lib/place-previews";
import { DashboardBack, MemberLink } from "../guide/MemberNavigation";
import { JourneyPlanner } from "../activiteiten/JourneyPlanner";

const labels = {
  nl: {
    title: "Ontdek Leiden", trial: "Mijn proefwandeling", full: "Plan mijn route",
    choose: "Wat wil je van dichtbij zien?", tickets: "Bezoek en tickets", more: "Alle tickets en rondvaarten",
  },
  en: {
    title: "Explore Leiden", trial: "My trial walk", full: "Plan my walk",
    choose: "What would you like to see up close?", tickets: "Visit and tickets", more: "All tickets and canal cruises",
  },
  de: {
    title: "Leiden entdecken", trial: "Mein Probespaziergang", full: "Rundgang planen",
    choose: "Was möchtest du aus der Nähe sehen?", tickets: "Besuch und Tickets", more: "Alle Tickets und Bootsfahrten",
  },
};

// Only send information already available on the public ticket pages to trial members.
export async function TrialExplore({ locale }: { locale: Locale }) {
  const [tickets, children, rain, museums] = {
    nl: ["Tickets", "Met kinderen", "Bij regen", "Musea"],
    en: ["Tickets", "With kids", "Rainy days", "Museums"],
    de: ["Tickets", "Mit Kindern", "Bei Regen", "Museen"],
  }[locale];
  const text = labels[locale];
  const t = await getTranslations({ locale, namespace: "tickets.desc" });
  return (
    <section className="walk-wrap pt-4 pb-14 text-navy-900">
      <DashboardBack />
      <h1 className="mt-5 mb-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{text.title}</h1>
      <nav className="grid grid-cols-2 gap-2 text-center text-sm font-bold [overflow-wrap:anywhere] sm:flex">
        <MemberLink className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-navy-800 px-2 py-2 sm:px-4 text-white" href="/trial">{text.trial}</MemberLink>
        <MemberLink className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-navy-900/20 px-2 py-2 sm:px-4" href="/plan"><LockKeyhole size={15} aria-hidden />{text.full}</MemberLink>
      </nav>
      <nav className="mt-3 grid grid-cols-2 gap-x-3 text-[15px] font-semibold sm:flex sm:gap-x-6">
        {[
          { href: "/activiteiten", title: tickets, Icon: Ship },
          { href: "/blog/leiden-with-children", title: children, Icon: Smile },
          { href: "/blog/leiden-rainy-day", title: rain, Icon: Umbrella },
          { href: "/blog/best-museums-leiden", title: museums, Icon: Landmark },
        ].map(({ href, title, Icon }) => (
          <MemberLink className="inline-flex min-h-11 items-center gap-2 text-left underline underline-offset-4" href={href} key={href}>
            <Icon size={17} aria-hidden />{title}
          </MemberLink>
        ))}
      </nav>
      <h2 className="mt-3 mb-4 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{text.choose}</h2>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {["L029", "L024", "L025", "L026", "L010", "L041"].map(id => {
          const place = publicEntities.find(p => p.sourceId === id);
          if (!place || placePreview(id) !== "ticket") return null;
          const name = id === "L029" ? "Naturalis" : previewName(id, place.name, locale);
          const exhibit = museumImages[id];
          const image = exhibit?.src ?? place.image;
          return (
            <article key={id} className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-navy-800/10 bg-white">
              <MemberLink href={publicEntityPath(place)} className="block grow">
                {image && <div className="relative aspect-[2/1]">
                  <Image src={image} alt={exhibit?.alt[locale] ?? ""} fill loading={id === "L029" ? "eager" : "lazy"} sizes="(min-width:1024px) 30vw, (min-width:768px) 45vw, 94vw" className="object-cover object-[50%_35%]" />
                </div>}
                <div className="px-5 pt-4">
                  <h3 className="font-display text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]">{name}</h3>
                  <p className="mt-2 leading-6 text-slate-700">{museumIntro[id]?.[locale] ?? t(id)}</p>
                </div>
              </MemberLink>
              <div className="flex flex-wrap items-center justify-between gap-x-2 px-5 pt-2 pb-3">
                <MemberLink className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4" href={publicEntityPath(place)}>
                  {text.tickets}<span className="sr-only"> {name}</span>
                </MemberLink>
                <JourneyPlanner id={id} />
              </div>
            </article>
          );
        })}
      </div>
      <MemberLink href="/activiteiten" className="walk-text-link mt-6">{text.more}<ArrowRight size={17} aria-hidden /></MemberLink>
    </section>
  );
}
