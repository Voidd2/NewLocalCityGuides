import type { Metadata } from "next";
import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { MemberTrail } from "@/components/guide/MemberNavigation";
import { blogPosts } from "@/data/seo-content";
import { asLocale, createDynamicMetadata } from "@/lib/seo";

const copy = {
  nl: { title: "Leiden blog: routes, tips en lokale verhalen", description: "Praktische artikelen over Leiden, stadswandelingen, marktdagen, musea en lokale plekken.", eyebrow: "Plan je bezoek", intro: "Kies een museum, vind de marktdagen of plan een wandeling met de kinderen. Neem de tijd voor een pauze aan de gracht.", read: "Lees artikel", min: "minuten lezen" },
  en: { title: "Leiden blog: routes, tips and local stories", description: "Practical articles about Leiden, walking tours, market days, museums and local places.", eyebrow: "Plan your visit", intro: "Choose a museum, check market days or plan a walk with the kids. Leave time for a break by the canal.", read: "Read article", min: "minute read" },
  de: { title: "Leiden Blog: Routen, Tipps und lokale Geschichten", description: "Praktische Artikel über Leiden, Stadtrundgänge, Markttage, Museen und lokale Orte.", eyebrow: "Besuch planen", intro: "Wähle ein Museum, prüfe die Markttage oder plane einen Spaziergang mit Kindern. Lass dir Zeit für eine Pause an der Gracht.", read: "Artikel lesen", min: "Minuten Lesezeit" },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: value } = await params;
  const locale = asLocale(value);
  return createDynamicMetadata({ locale, title: copy[locale].title, description: copy[locale].description, path: "/blog", index: true });
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  const locale = asLocale(value);
  setRequestLocale(locale);
  const t = copy[locale];
  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy-900 px-4 py-16 text-white md:py-24">
        <Image src="/images/locations/10022-koornbrug-leiden.jpg" alt="Koornbrug, Leiden" fill preload sizes="100vw" className="-z-20 object-cover" /><div className="absolute inset-0 -z-10 bg-navy-900/85" />
        <div className="mx-auto max-w-7xl animate-fade-in-up">
          <div className="mb-4 [&_.walk-text-link]:text-white!"><MemberTrail>
          <Link href="/leiden" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-white underline underline-offset-4">
            ← {{ nl: "Stadswandeling door Leiden", en: "Leiden walking tour", de: "Rundgang durch Leiden" }[locale]}
          </Link>
          </MemberTrail></div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-orange-400">{t.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight [overflow-wrap:anywhere] md:text-6xl">{t.title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/70 md:text-lg">{t.intro}</p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 py-14 md:py-20">
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {blogPosts.map((post) => (
            <article key={post.slug} className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-gray-100 transition hover:-translate-y-1 hover:shadow-xl">
              <Link href={`/blog/${post.slug}`} className="block">
                <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                  <Image src={post.thumbnail ?? post.image} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between gap-3 text-xs font-semibold text-orange-600"><span>{post.category[locale]}</span><span className="text-gray-400">{post.readingMinutes} {t.min}</span></div>
                  <h2 className="mt-3 text-xl font-extrabold leading-snug text-navy-800">{post.title[locale]}</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{post.excerpt[locale]}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-orange-600">{t.read}<span aria-hidden="true">→</span></span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
