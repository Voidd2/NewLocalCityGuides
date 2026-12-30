import { getTranslations, setRequestLocale } from "next-intl/server";
import { locations } from "@/data/locations";
import { photography } from "@/data/place-photography";
import { blogPosts } from "@/data/seo-content";
import { publicRoutePreviews } from "@/data/public-route-seo";
import { hasGuideAccess } from "@/lib/guide-access";
import { placePreview } from "@/lib/place-previews";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "walk" });
  return { title: t("photos"), robots: { index: false } };
}

export default async function PhotoSources({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("walk");
  const member = await hasGuideAccess();
  // Keep the source for every public illustration, including the canal in combined ticket cards.
  const covers = new Set([...blogPosts, ...publicRoutePreviews].map((item) => item.image));
  const entries = Object.entries(photography).filter(([id]) => {
    if (member || !/^L\d{3}$/.test(id) || id === "L040" || placePreview(id)) return true;
    const image = locations.find((p) => p.id === id)?.image;
    return !!image && covers.has(image);
  });
  return (
    <section className="walk-wrap guide-page">
      <h1>{t("photos")}</h1>
      <p className="guide-intro">{t("photoNote")}</p>
      <ul className="divide-y divide-warm-200">
        {entries.map(([id, entry]) => (
          <li key={id} className="grid gap-1 py-4 text-sm sm:grid-cols-3">
            <a href={entry.src} className="font-semibold underline underline-offset-4">
              {locations.find((l) => l.id === id)?.name ?? id}
            </a>
            <span>{entry.by}</span>
            {entry.link ? (
              <a href={entry.link} className="underline underline-offset-4">
                {entry.license}
              </a>
            ) : (
              entry.license
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
