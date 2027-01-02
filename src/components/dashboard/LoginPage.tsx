"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { isLocale, locales, type Locale } from "../../i18n/config";
import { Link } from "@/i18n/navigation";
import { Suspense, useState, useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { authFeedback, SessionNotice, useAuth } from "@/lib/auth-context";
import { loginDestination } from "@/lib/login-destination";
import { newsletterCopy } from "@/lib/newsletter-copy";
import { registerNewsletter } from "./registration-newsletter";
import { isLocationVideoPublished } from "@/data/video-status";
import { betaEnabled } from "../../lib/beta";

const signupCopy = {
  nl: {
    title: "Probeer de wandeling",
    intro: "Met je account bekijk je gratis de welkomstfilm en één halte in Leiden. Zoek de dichtstbijzijnde halte of kies er zelf een. De overige haltes horen bij de betaalde gids.",
    start: "Account aanmaken en starten",
    language: "Taal van je gids en ondertitels",
    choose: "Kies je taal",
    ready: "Je account is klaar",
    unconfirmed: "We konden je aanmelding voor de nieuwsbrief niet bevestigen. Je kunt het later opnieuw proberen.",
    next: "Ga verder",
  },
  en: {
    title: "Try the walk",
    intro: "Your account includes the welcome film and one free stop in Leiden. Find the nearest stop or choose one yourself. The remaining stops are part of the paid guide.",
    start: "Create account and start",
    language: "Guide and subtitle language",
    choose: "Choose your language",
    ready: "Your account is ready",
    unconfirmed: "We couldn’t confirm your newsletter signup. You can try again later.",
    next: "Continue",
  },
  de: {
    title: "Probiere den Rundgang aus",
    intro: "Mit deinem Konto sind der Willkommensfilm und eine Station in Leiden kostenlos. Finde die nächste Station oder wähle selbst eine aus. Der restliche Stadtführer ist kostenpflichtig.",
    start: "Konto erstellen und starten",
    language: "Sprache für Stadtführer und Untertitel",
    choose: "Sprache wählen",
    ready: "Dein Konto ist bereit",
    unconfirmed: "Wir konnten deine Newsletter-Anmeldung nicht bestätigen. Du kannst es später erneut versuchen.",
    next: "Weiter",
  },
};

export function LoginPage() {
  const t = useTranslations("login");
  return (
    <Suspense fallback={<p role="status" className="p-10 text-center">{t("pleaseWait")}</p>}>
      <LoginByDestination />
    </Suspense>
  );
}

function LoginByDestination() {
  const params = useSearchParams();
  const destination = loginDestination(params.get("next"));
  return <LoginForm key={destination} destination={destination} feedback={betaEnabled && params.get("feedback") === "1"} />;
}

function LoginForm({ destination, feedback }: { destination: string; feedback: boolean }) {
  const { login, register, isLoggedIn, isLoading, user } = useAuth();
  const t = useTranslations("login");
  const locale = useLocale() as Locale;
  const copy = authFeedback[locale];
  const signup = signupCopy[locale];
  const newsletter = newsletterCopy[locale];
  const trial = destination === "/trial";
  const pending = useRef(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<"login" | "register">(trial ? "register" : "login");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newsletterUnconfirmed, setNewsletterUnconfirmed] = useState(false);
  const [newTrial, setNewTrial] = useState(false);
  const landing = newTrial ? "/dashboard?welcome=1" : feedback ? "/dashboard#feedback" : "/dashboard";
  const landingLanguage = user?.language ?? locale;

  useEffect(() => {
    if (!isLoggedIn || isSubmitting || newsletterUnconfirmed) return;
    // Drop any anonymous router cache and never return to a marketing page after sign-in.
    window.location.replace(`/${landingLanguage}${landing}`);
  }, [isLoggedIn, isSubmitting, landingLanguage, newsletterUnconfirmed, landing]);

  if (isLoggedIn) {
    if (!newsletterUnconfirmed) return <p role="status" className="p-10 text-center">{t("pleaseWait")}</p>;
    return (
      <div className="mx-auto max-w-md px-5 py-12 text-center text-navy-900">
        <h1 className="font-display text-3xl">{signup.ready}</h1>
        <p role="status" className="mt-4">{signup.unconfirmed}</p>
        <Link href={landing} locale={landingLanguage} prefetch={false} className="mt-6 block rounded-full bg-navy-900 px-6 py-3 font-semibold text-white">{signup.next}</Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pending.current || isLoading) return;
    // Read the submitted DOM values, including changes made by mobile autofill.
    const form = new FormData(e.currentTarget as HTMLFormElement);
    const language = mode === "register" ? form.get("language") : locale;
    if (!isLocale(language)) {
      setError(signup.choose);
      return;
    }
    pending.current = true;
    const email = String(form.get("email") ?? "").trim();
    const name = String(form.get("name") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setError("");
    setNewsletterUnconfirmed(false);
    setVisible(false);
    setIsSubmitting(true);
    try {
      const result = mode === "login" ? await login(email, password) : await register(name, email, password, language);
      if (result.user) {
        setNewTrial(mode === "register" && isLocationVideoPublished("WELCOME"));
        const status = await registerNewsletter(mode, result.user.id, form.has("consent"), result.user.language ?? locale);
        setNewsletterUnconfirmed(status === "unconfirmed");
      } else setError(result.error === "email_exists" ? t("emailExists")
        : result.error === "invalid_language" ? signup.choose
        : result.error === "invalid_input" ? t(mode === "register" ? "registerInvalid" : "errorMessage")
        : result.error === "invalid_credentials" ? t("errorMessage")
        : result.error === "too_many_attempts" ? copy.limited
        : result.error === "request_failed" ? copy.network : copy.unavailable);
    } finally {
      pending.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-4 md:grid-cols-2 md:items-center md:px-5 md:py-12">
      <aside className="relative hidden min-h-[610px] overflow-hidden rounded-[2rem] bg-navy-900 md:block">
        <Image src="/images/locations/10022-koornbrug-leiden.jpg" alt="Koornbrug, Leiden" loading="eager" fill sizes="(min-width:768px) 50vw, 1px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-9 text-white"><p className="text-xs uppercase tracking-widest text-orange-300">CityWalkStories · Leiden</p><h2 className="mt-3 text-4xl font-bold leading-tight">{t("brandIntro")}</h2><p className="mt-5 text-sm text-white/70">Koornbrug · Leiden</p></div>
      </aside>
      <div className="mx-auto w-full max-w-md">
        <div className="mb-2 text-center">
          <h1 className="font-display text-3xl text-navy-800 sm:text-4xl">{mode === "login" ? t("title") : trial && !betaEnabled ? signup.title : t("registerTitle")}</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">{trial && !betaEnabled ? signup.intro : mode === "login" ? t("subtitle") : t("registerSubtitle")}</p>
          <button type="button" disabled={isSubmitting} onClick={() => { setMode(mode === "login" ? "register" : "login"); setVisible(false); setError(""); }} className="min-h-11 w-full text-sm font-semibold text-navy-800 underline underline-offset-4 disabled:opacity-60">
            {mode === "login" ? t("createAccount") : t("backToLogin")}
          </button>
        </div>

        <SessionNotice locale={locale} />
        <form method="post" onSubmit={handleSubmit} aria-busy={isSubmitting} className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 mb-4 max-sm:[&_.mb-4]:mb-2">
          {error && (
            <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3 mb-4">
              {error}
            </div>
          )}

          {mode === "register" && (
            <div className="mb-4">
              <label htmlFor="language" className="mb-1 block text-sm font-medium text-navy-800">{signup.language}</label>
              <select id="language" name="language" required defaultValue="" disabled={isSubmitting}
                className="mb-4 min-h-11 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-base text-navy-900 focus:border-orange-500 focus:ring-1 focus:ring-orange-500">
                <option value="" disabled>{signup.choose}</option>
                {locales.map(lang => <option key={lang} value={lang} lang={lang}>
                  {{ nl: "Nederlands", en: "English", de: "Deutsch" }[lang]}
                </option>)}
              </select>
              <label htmlFor="name" className="block text-sm font-medium text-navy-800 mb-1">{t("name")}</label>
              <input id="name" name="name" autoComplete="name" readOnly={isSubmitting} minLength={2} maxLength={100} required className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-base focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none" />
            </div>
          )}

          <div className="mb-4">
            <label htmlFor="email" className="block text-sm font-medium text-navy-800 mb-1">
              {t("email")}
            </label>
            <input
              id="email"
              name="email"
              autoComplete="username"
              type="email"
              inputMode="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={254}
              readOnly={isSubmitting}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-base focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
              placeholder={t("emailPlaceholder")}
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="block text-sm font-medium text-navy-800 mb-1">
              {t("password")}
            </label>
            <div className="relative">
              <input
                key={mode}
                id="password"
                name="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                type={visible ? "text" : "password"}
                readOnly={isSubmitting}
                className="w-full pl-4 pr-14 py-2.5 rounded-lg border border-gray-300 text-base focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
                placeholder={t("passwordPlaceholder")}
                minLength={mode === "register" ? 10 : undefined}
                maxLength={1024}
                aria-describedby={mode === "register" ? "password-hint" : undefined}
                required
              />
              <button type="button" disabled={isSubmitting} aria-controls="password"
                aria-label={visible ? copy.hide : copy.show} title={visible ? copy.hide : copy.show}
                onClick={() => setVisible((shown) => !shown)}
                className="absolute inset-y-0 right-0 grid min-h-11 w-12 place-items-center rounded-lg text-navy-800 focus-visible:outline-2">
                {visible ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
              </button>
            </div>
            {mode === "register" && <p id="password-hint" className="mt-1 text-sm text-gray-600">{copy.passwordHint}</p>}
          </div>

          {mode === "register" && (
            <div className="mb-4 text-sm text-navy-900">
              <label className="flex min-h-11 cursor-pointer items-start gap-3">
                <input type="checkbox" name="consent" autoComplete="off" disabled={isSubmitting} className="mt-0.5 size-5 shrink-0 accent-navy-900" />
                <span>{newsletter.consent}</span>
              </label>
              <div className="ml-8 flex gap-4 text-xs underline-offset-4">
                <Link href="/privacy#newsletter" className="py-2 underline">{newsletter.privacy}</Link>
                <Link href="/privacy/newsletter" className="py-2 underline">{newsletter.unsubscribe}</Link>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || isLoading}
            className="w-full bg-navy-900 hover:bg-navy-700 disabled:opacity-60 text-white font-semibold py-3 rounded-full transition-colors text-sm"
          >
            {isSubmitting || isLoading ? t("pleaseWait") : mode === "login" ? t("loginButton") : trial ? signup.start : t("registerButton")}
          </button>
        </form>

        <Link href="/routes" className="mb-6 block text-center text-sm font-semibold text-navy-800 underline underline-offset-4">{t("viewRoutes")}</Link>
      </div>
    </div>
  );
}
