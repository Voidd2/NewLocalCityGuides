import { setRequestLocale } from "next-intl/server";
import { asLocale, createDynamicMetadata } from "@/lib/seo";
import { TrialWalk } from "@/components/trial/TrialWalk";
import { trialCopy } from "@/components/trial/copy";
import { filmCopy } from "@/components/location/film-copy";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) {
  const locale = asLocale((await params).locale);
  return createDynamicMetadata({ locale, title: trialCopy[locale].title, description: filmCopy[locale].note, path: "/trial", index: false });
}

export default async function TrialPage({ params }: Props) {
  const locale = asLocale((await params).locale);
  setRequestLocale(locale);
  return <TrialWalk />;
}
