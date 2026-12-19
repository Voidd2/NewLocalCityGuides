import { setRequestLocale } from "next-intl/server";
import { OntdekPage } from "@/components/ontdek/OntdekPage";
import { publicEntities, publicEntityPath } from "@/data/public-entities";
import { JsonLd } from "@/components/seo/JsonLd";
import { asLocale, createPageMetadata, localizedUrl } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return createPageMetadata(locale, "discover", "/ontdek");
}

export default async function Ontdek({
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
    name: "Places to visit in Leiden",
    itemListElement: publicEntities.slice(0, 30).map((entity, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": entity.section === "museums" ? "Museum" : entity.section === "attractions" ? "TouristAttraction" : entity.section === "markets" ? "Place" : "LocalBusiness",
        name: entity.name,
        description: entity.intro[safeLocale],
        address: entity.address,
        url: localizedUrl(safeLocale, publicEntityPath(entity)),
      },
    })),
  };

  return <><JsonLd data={structuredData} /><OntdekPage /></>;
}
