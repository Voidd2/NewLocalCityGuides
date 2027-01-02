import { getTranslations, setRequestLocale } from "next-intl/server";
import { createPageMetadata } from "@/lib/seo";
import { newsletterCopy } from "@/lib/newsletter-copy";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";

const feedback = {
  nl: "Tijdens de bèta kun je vrijwillig een beoordeling of opmerking geven. We bewaren die in Cloudflare D1 met de taal, het scherm, eventueel de film en het tijdstip, maximaal 90 dagen. De reactie bevat geen apart veld voor je naam, accountnummer, e-mailadres of locatie. Zet die gegevens ook niet in je tekst. Alleen op jouw verzoek gebruiken we het adres van je account voor één feedbackmail tijdens de bèta, binnen 12 weken. Daarvoor bewaren we apart je accountnummer, taal, verzoekdatum, vervaldatum en eventuele verzenddatum. Trek je verzoek in via Mijn account. Je nieuwsbriefkeuze staat hier los van.",
  en: "During beta you can leave an optional rating or comment. We keep it in Cloudflare D1 for up to 90 days with the language, screen, film if applicable and time. There is no separate field for your name, account number, email or location. Please leave them out of your comment. Only if you ask, we use your account email for one feedback invitation during beta within 12 weeks. We separately store your account ID, language, request and expiry dates and any sending date. Withdraw your request in My account. Your newsletter choice is separate.",
  de: "In der Betaphase kannst du freiwillig eine Bewertung oder einen Kommentar abgeben. Wir speichern sie mit Sprache, Ansicht, gegebenenfalls Film und Zeitpunkt höchstens 90 Tage in Cloudflare D1. Für Namen, Kontonummer, E-Mail und Standort gibt es dabei keine eigenen Felder. Bitte gib diese Daten auch im Kommentar nicht an. Nur auf Wunsch schicken wir dir innerhalb von 12 Wochen während der Betaphase einmalig eine Feedbackanfrage an deine Konto-Adresse. Dafür speichern wir separat Konto-ID, Sprache, Anfrage- und Ablaufdatum sowie gegebenenfalls das Versanddatum. Unter Mein Konto kannst du den Wunsch zurückziehen. Deine Newsletter-Auswahl bleibt davon unabhängig.",
};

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
            <li id="feedback">{feedback[locale as Locale]}</li>
            <li>{t("storedContact")}</li>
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
            <Link className="underline underline-offset-4" href="/contact">{newsletter.help}</Link>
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
            <Link href="/contact" className="underline underline-offset-4">{t("form")}</Link>.
          </p>

          <p className="text-xs text-gray-400 mt-8">{t("updated")}</p>
        </div>
      </div>
    </>
  );
}
