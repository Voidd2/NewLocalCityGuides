import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { redirect } from "@/i18n/navigation";
import { requireSession } from "@/lib/session-server";
import { readAccountLanguage } from "@/lib/auth-server";
import { HeroSection } from "@/components/home/HeroSection";
import { HomeContent } from "@/components/home/HomeContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { homeFaq } from "@/components/home/home-faq";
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
      mainEntity: homeFaq(lang, t).map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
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
