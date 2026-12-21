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
      nl: "De Burcht in Leiden – probeer de eerste halte gratis",
      en: "Try the first stop at De Burcht in Leiden for free",
      de: "Erste Station gratis – die Burcht in Leiden",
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
