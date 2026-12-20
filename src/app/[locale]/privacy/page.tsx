import { getTranslations, setRequestLocale } from "next-intl/server";
import { createPageMetadata } from "@/lib/seo";
import { newsletterCopy } from "@/lib/newsletter-copy";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return createPageMetadata(locale, "privacy", "/privacy", { index: false });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacyPage");
  const tickets = await getTranslations("tickets");
  const newsletter = newsletterCopy[locale as Locale];

  return (
    <>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-navy-800 mb-6">{t("title")}</h1>

        <div className="prose prose-sm max-w-none text-gray-700 space-y-4">
          <p>{t("intro")}</p>

          <h2 className="text-lg font-bold text-navy-800 mt-6">{t("controllerTitle")}</h2>
          <p>{t("controllerText")}</p>

          <h2 className="text-lg font-bold text-navy-800 mt-6">{t("storedTitle")}</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>{t("storedAccount")}</li>
            <li>{t("storedRoutes")}</li>
            <li>{t("storedConsent")}</li>
          </ul>

          <h2 className="text-lg font-bold text-navy-800 mt-6">{t("locationTitle")}</h2>
          <p>{t("locationText")}</p>

          <h2 className="text-lg font-bold text-navy-800 mt-6">{t("offlineTitle")}</h2>
          <p>{t("offlineText")}</p>

          <h2 className="text-lg font-bold text-navy-800 mt-6">{t("servicesTitle")}</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>{t("servicesMap")}</li>
            <li>{t("servicesGoogle")}</li>
            <li>{newsletter.services}</li>
            <li>{t("servicesReviews")}</li>
            <li>{tickets("privacy")}</li>
          </ul>

          <h2 className="text-lg font-bold text-navy-800 mt-6">{t("groundsTitle")}</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>{t("groundsEssential")}</li>
            <li>{t("groundsConsent")}</li>
            <li>{t("groundsContract")}</li>
          </ul>

          <h2 id="newsletter" className="text-lg font-bold text-navy-800 mt-6">{newsletter.label}</h2>
          <p>{newsletter.data}</p>
          <p>{newsletter.abuse}</p>
          <p>{newsletter.details}{" "}
            <Link href="/privacy/newsletter" className="underline underline-offset-4">{newsletter.unsubscribe}</Link>{" · "}
            <a className="underline underline-offset-4" href="mailto:privacy@citywalkstories.com?subject=CityWalkStories%20newsletter">
              {newsletter.help}
            </a>
          </p>
          <h2 className="text-lg font-bold text-navy-800 mt-6">{t("retentionTitle")}</h2>
          <p>{newsletter.retention}</p>
          <p>{newsletter.other}</p>

          <h2 className="text-lg font-bold text-navy-800 mt-6">{t("rightsTitle")}</h2>
          <p>{t("rightsText")}</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>{t("rightsAccess")}</li>
            <li>{t("rightsDelete")}</li>
            <li>{t("rightsObject")}</li>
          </ul>
          <p>{t("complaintText")}</p>

          <h2 className="text-lg font-bold text-navy-800 mt-6">{t("cookiesTitle")}</h2>
          <p>{t("cookiesText")}</p>

          <h2 className="text-lg font-bold text-navy-800 mt-6">{t("contactTitle")}</h2>
          <p>
            {t("contactText")}{" "}
            <a href="mailto:privacy@citywalkstories.com" className="text-orange-600 underline underline-offset-4 hover:text-orange-700">
              privacy@citywalkstories.com
            </a>
          </p>

          <p className="text-xs text-gray-400 mt-8">{t("updated")}</p>
        </div>
      </div>
    </>
  );
}
