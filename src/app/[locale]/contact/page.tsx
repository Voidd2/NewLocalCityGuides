import { setRequestLocale } from "next-intl/server";
import { ContactForm } from "@/components/contact/ContactForm";
import type { Locale } from "@/i18n/config";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return {
    title: locale === "de" ? "Kontakt" : "Contact",
    robots: { index: false, follow: false },
    referrer: "no-referrer" as const,
  };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ContactForm locale={locale} />;
}
