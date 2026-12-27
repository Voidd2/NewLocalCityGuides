import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { redirect } from "@/i18n/navigation";
import { requireSession } from "@/lib/session-server";
import { readAccountLanguage } from "@/lib/auth-server";
import { HeroSection } from "@/components/home/HeroSection";
import { HomeContent } from "@/components/home/HomeContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { filmCopy } from "@/components/location/film-copy";
import { isLocationVideoPublished } from "@/data/video-status";
import { asLocale, localizedUrl, SITE_URL } from "@/lib/seo";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await connection();
  const member = await requireSession();
  if (!(member instanceof Response)) {
    return redirect({ href: "/dashboard", locale: await readAccountLanguage(member.id) ?? locale });
  }
  const t = await getTranslations({ locale, namespace: "home" });

  const lang = asLocale(locale);
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "CityWalkStories",
      legalName: "Haascom",
      "@id": SITE_URL + "/#organization",
      url: SITE_URL,
      logo: `${SITE_URL}/brand/citywalkstories-logo.svg`,
      contactPoint: { "@type": "ContactPoint", contactType: "customer support", url: localizedUrl(lang, "/contact") },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "CityWalkStories",
      url: SITE_URL,
      publisher: { "@id": SITE_URL + "/#organization" },
      inLanguage: ["nl", "en", "de"],
    },
    {
      "@context": "https://schema.org",
      "@type": "City",
      name: "Leiden",
      url: localizedUrl(lang, "/leiden"),
      image: `${SITE_URL}/images/leiden/avond.jpg`,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [1, 2, 3, 4].map((number) => ({
        "@type": "Question",
        name: t(`faq${number}Q`),
        acceptedAnswer: { "@type": "Answer", text: number === 2 && isLocationVideoPublished("WELCOME") ? filmCopy[lang].note : t(`faq${number}A`) },
      })),
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <HeroSection />
      <HomeContent />
    </>
  );
}
