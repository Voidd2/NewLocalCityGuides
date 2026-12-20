import { setRequestLocale } from "next-intl/server";
import { NewsletterManage } from "@/components/newsletter/NewsletterManage";
import { newsletterCopy } from "@/lib/newsletter-copy";
import type { Locale } from "@/i18n/config";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return { title: newsletterCopy[locale]?.stopTitle, robots: { index: false, follow: false }, referrer: "no-referrer" as const };
}

export default async function NewsletterPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <NewsletterManage />;
}
