import { setRequestLocale } from "next-intl/server";
import { OntdekPage } from "@/components/ontdek/OntdekPage";
import { asLocale, createDynamicMetadata } from "@/lib/seo";
import { highlightCopy } from "@/lib/place-previews";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = asLocale((await params).locale);
  const { title, description } = highlightCopy[locale];
  return createDynamicMetadata({ locale, title, description, path: "/ontdek", index: true });
}

export default async function Ontdek({ params }: Props) {
  setRequestLocale((await params).locale);
  return <OntdekPage />;
}
