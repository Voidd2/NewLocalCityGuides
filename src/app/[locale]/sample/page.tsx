import { getTranslations, setRequestLocale } from "next-intl/server";
import { getLocationById } from "@/data/locations";
import { SampleStop } from "@/components/location/SampleStop";
import { createDynamicMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "sample" });
  return createDynamicMetadata({
    locale,
    title: t("title"),
    description: t("intro"),
    path: "/sample",
    image: getLocationById("L001")?.image,
    index: true,
  });
}

export default async function SamplePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const stop = getLocationById("L001")!;
  return <SampleStop stop={{ name: stop.name, id: stop.id, image: stop.image, coords: stop.coords }} />;
}
