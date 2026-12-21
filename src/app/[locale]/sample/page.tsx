import { getTranslations, setRequestLocale } from "next-intl/server";
import { getLocationById } from "@/data/locations";
import { SampleStop } from "@/components/location/SampleStop";
import { comparisonFor } from "@/components/location/display-media";
import { asLocale, createDynamicMetadata } from "@/lib/seo";
import { sampleWalk } from "@/lib/sample-walk";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "sample" });
  return createDynamicMetadata({
    locale,
    title: {
      nl: "De Burcht in Leiden – lees over gravin Ada",
      en: "De Burcht in Leiden – read about Countess Ada",
      de: "Die Burcht in Leiden – eine Geschichte über Gräfin Ada",
    }[asLocale(locale)],
    description: t("description"),
    path: "/sample",
    image: getLocationById("L001")?.image,
    index: true,
  });
}

export default async function SamplePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const stops = sampleWalk.map(stop => {
    const { name, id, image, coords } = getLocationById(stop.id)!;
    return { name, id, image, coords, comparison: comparisonFor(id) };
  });
  return <SampleStop stops={stops} />;
}
