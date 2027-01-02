import { getTranslations, setRequestLocale } from "next-intl/server";
import { PasswordReset } from "@/components/dashboard/PasswordReset";
import { asLocale } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = asLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "passwordReset" });
  return { title: t("title"), robots: { index: false, follow: false }, referrer: "no-referrer" as const };
}

export default async function PasswordResetPage({ params }: Props) {
  setRequestLocale((await params).locale);
  return <PasswordReset />;
}
