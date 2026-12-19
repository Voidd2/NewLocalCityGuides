import { setRequestLocale } from "next-intl/server";
import { RoutesOverview } from "@/components/routes/RoutesOverview";
import { publicRoutePreviews } from "@/data/public-route-seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { asLocale, createPageMetadata, localizedUrl } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return createPageMetadata(locale, "routes", "/routes", { image: "/images/leiden/haven.jpg" });
}

export default async function RoutesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const safeLocale = asLocale(locale);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Leiden routes",
    itemListElement: publicRoutePreviews.map((route, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "TouristTrip",
        name: route.copy[safeLocale].title,
        description: route.copy[safeLocale].metaDescription,
        touristType: route.type === "walking" ? "Walking tour" : "Cycling tour",
        url: localizedUrl(safeLocale, "/routes/" + route.slug),
      },
    })),
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <RoutesOverview />
    </>
  );
}
