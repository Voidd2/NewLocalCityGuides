import { leidenHub, leidenTrial } from "@/data/city-pages";
import { PaywallGuard } from "@/components/auth/PaywallGuard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { publicEntities, publicEntityPath, type PublicEntitySection } from "@/data/public-entities";
import { asLocale, createDynamicMetadata, localizedUrl } from "@/lib/seo";
import type { Locale } from "@/i18n/config";
import { JsonLd } from "@/components/seo/JsonLd";
import { hasGuideAccess } from "@/lib/guide-access";
import { placePreview, previewName } from "@/lib/place-previews";
import { VisitButton } from "@/components/activiteiten/VisitActions";

const copy = {
  nl: {
    title: "Bezienswaardigheden en musea in Leiden",
    description: "Kies een plek in Leiden voor je dagje uit. Lees over De Burcht of vergelijk een museumbezoek, de Hortus en een rondvaart.",
    eyebrow: "Ontdek Leiden per plek",
    intro: "Plan je bezoek met de verhalen en praktische informatie bij elke plek.",
    sections: {
      museums: "Musea",
      attractions: "Historische plekken",
      markets: "Markten",
      local: "Lokale favorieten",
    },
    read: "Bekijk deze plek",
  },
  en: {
    title: "Leiden attractions and museums to visit",
    description: "Choose what to see in Leiden. Read about De Burcht or plan a museum visit, a trip to the botanical garden or a canal cruise.",
    eyebrow: "Explore Leiden place by place",
    intro: "Plan your visit with stories and practical details for each place.",
    sections: {
      museums: "Museums",
      attractions: "Historic places",
      markets: "Markets",
      local: "Local favourites",
    },
    read: "View this place",
  },
  de: {
    title: "Sehenswürdigkeiten und Museen in Leiden",
    description: "Finde ein Ausflugsziel in Leiden. Lies die Geschichte der Burcht oder plane einen Museumsbesuch, den Hortus oder eine Grachtenfahrt.",
    eyebrow: "Leiden Ort für Ort entdecken",
    intro: "Plane deinen Besuch mit Geschichten und praktischen Tipps zu jedem Ort.",
    sections: { museums: "Museen", attractions: "Historische Orte", markets: "Märkte", local: "Lokale Favoriten" },
    read: "Diesen Ort ansehen",
  },
} satisfies Record<
  Locale,
  {
    title: string;
    description: string;
    eyebrow: string;
    intro: string;
    sections: Record<PublicEntitySection, string>;
    read: string;
  }
>;

const sections: PublicEntitySection[] = ["attractions", "museums", "markets", "local"];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeValue } = await params;
  const locale = asLocale(localeValue);
  return createDynamicMetadata({ locale, ...copy[locale], path: "/leiden/places", index: true });
}

export default async function LeidenPlacesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeValue } = await params;
  setRequestLocale(localeValue);
  const locale = asLocale(localeValue);
  const text = copy[locale];
  if (!(await hasGuideAccess())) {
    const t = await getTranslations({ locale });
    // Only public summaries and ticket descriptions, never the paid directory or walk order.
    const entries = publicEntities.filter((e) => !e.aliasOf && !e.seasonal && placePreview(e.sourceId));
    const groups = [
      { title: { nl: "Verhaal uit de stad", en: "A story from the city", de: "Eine Stadtgeschichte" }[locale],
        places: entries.filter((e) => placePreview(e.sourceId) === "highlight") },
      { title: { nl: "Musea en tuinen", en: "Museums and gardens", de: "Museen und Gärten" }[locale],
        places: entries.filter((e) => e.section === "museums" && placePreview(e.sourceId) === "ticket") },
      { title: { nl: "Monumenten en rondvaarten", en: "Historic sights and canal cruises", de: "Baudenkmäler und Grachtenfahrten" }[locale],
        places: entries.filter((e) => e.section !== "museums" && placePreview(e.sourceId) === "ticket") },
    ];
    return (
      <div className="walk-wrap pt-5 pb-14 md:py-12">
        <Breadcrumbs locale={locale} items={[{ label: "Leiden", href: "/leiden" }, { label: text.title }]} />
        <JsonLd data={{
          "@context": "https://schema.org", "@type": "ItemList",
          name: text.title, url: localizedUrl(locale, "/leiden/places"),
          itemListElement: groups.flatMap((group) => group.places).map((e, i) => ({
            "@type": "ListItem", position: i + 1,
            name: previewName(e.sourceId, e.name, locale), url: localizedUrl(locale, publicEntityPath(e)),
          })),
        }} />
        <header className="mt-8 max-w-4xl">
          <h1 className="story-heading" style={{ fontSize: "clamp(1.625rem, 8.6vw, 4.5rem)" }}>{text.title}</h1>
          <p className="guide-intro">{text.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link className="walk-button" href="/trial">{leidenTrial.start[locale]} →</Link>
            <Link className="walk-text-link whitespace-normal!" href="/blog/best-museums-leiden">
              {locale === "nl" ? "Vergelijk de musea" : locale === "de" ? "Museen vergleichen" : "Compare museums"} →
            </Link>
          </div>
          <p className="mt-2 text-sm text-navy-700">{leidenHub.trialHint[locale]}</p>
        </header>
        {groups.map(({ title, places }) => (
          <section className="mt-10" key={title}>
            <h2 className="font-display text-3xl text-navy-800">{title}</h2>
            <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {places.map((e) => (
                <li key={e.key} className="flex flex-col gap-4 rounded-2xl border border-navy-800/15 bg-white p-5 hover:border-orange-600">
                  <Link href={publicEntityPath(e)} prefetch={false}
                    className="block grow">
                    <h3 className="flex items-start justify-between gap-3 font-display text-2xl leading-tight">
                      {previewName(e.sourceId, e.name, locale)} <span aria-hidden="true">→</span>
                    </h3>
                    <p className="mt-2 leading-6 text-slate-600">
                      {placePreview(e.sourceId) === "highlight" ? e.intro[locale] : t("tickets.desc." + e.sourceId)}
                    </p>
                  </Link>
                  {placePreview(e.sourceId) === "ticket" && (
                    <VisitButton id={e.sourceId} placement="discover" href={publicEntityPath(e)} name={previewName(e.sourceId, e.name, locale)} locale={locale} />
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
        <nav aria-label={t("tickets.title")} className="mt-8 flex flex-wrap gap-5">
          <Link href="/activiteiten" className="walk-text-link whitespace-normal!">{t("tickets.title")} →</Link>
          <Link href="/activiteiten/hulp" className="walk-text-link whitespace-normal!">{t("tickets.help")} →</Link>
        </nav>
      </div>
    );
  }
  const directory = publicEntities.filter((entity) => !entity.aliasOf && !entity.seasonal);

  return (
    <PaywallGuard>
      <header className="walk-wrap guide-page !pb-0">
        <div className="max-w-5xl">
          <Breadcrumbs
            locale={locale}
            className="text-navy-800"
            items={[{ label: "Leiden", href: "/leiden" }, { label: text.title }]}
          />
          <p className="walk-label mt-9">{text.eyebrow}</p>
          <h1 className="story-heading max-w-4xl">{text.title}</h1>
          <p className="guide-intro">{text.intro}</p>
        </div>
      </header>

      <div className="walk-wrap space-y-16 pb-16">
        {sections.map((section) => {
          const entities = directory.filter((entity) => entity.section === section);
          if (entities.length === 0) return null;
          return (
            <section key={section}>
              <div className="flex items-end justify-between gap-4 border-b border-gray-200 pb-4">
                <h2 className="font-display text-3xl text-navy-800 md:text-4xl">{text.sections[section]}</h2>
                <span className="text-sm font-semibold text-gray-600">{entities.length}</span>
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {entities.map((entity) => (
                  <Link
                    key={entity.key}
                    href={publicEntityPath(entity)}
                    className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-lg"
                  >
                    <div className="p-5">
                      <h3 className="text-lg font-bold text-navy-800">{entity.name}</h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-500">{entity.intro[locale]}</p>
                      <span className="mt-4 inline-flex text-sm font-bold text-orange-600">
                        {text.read}{" "}
                        <span className="ml-1" aria-hidden="true">
                          →
                        </span>
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </PaywallGuard>
  );
}
