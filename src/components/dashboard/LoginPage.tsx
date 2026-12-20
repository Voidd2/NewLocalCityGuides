"use client";

import Image from "next/image";
import { Eye, EyeOff } from "lucide-react";
import { Wordmark } from "@/components/brand/Wordmark";
import type { Locale } from "@/i18n/config";
import { Link, useRouter } from "@/i18n/navigation";
import { useState, useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { authFeedback, SessionNotice, useAuth } from "@/lib/auth-context";
import { loginDestination } from "@/lib/login-destination";

export function LoginPage() {
  const router = useRouter();
  const { login, register, isLoggedIn, isLoading } = useAuth();
  const t = useTranslations("login");
  const locale = useLocale() as Locale;
  const copy = authFeedback[locale];
  const pending = useRef(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isLoggedIn) router.replace(loginDestination(new URLSearchParams(window.location.search).get("next")));
  }, [isLoggedIn, router]);
  if (isLoggedIn) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pending.current || isLoading) return;
    pending.current = true;
    // Read the submitted DOM values, including changes made by mobile autofill.
    const form = new FormData(e.currentTarget as HTMLFormElement);
    const email = String(form.get("email") ?? "").trim();
    const name = String(form.get("name") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setError("");
    setVisible(false);
    setIsSubmitting(true);
    try {
      const result = mode === "login" ? await login(email, password) : await register(name, email, password);
      if (!result.user) setError(result.error === "email_exists" ? t("emailExists")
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
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 md:grid-cols-2 md:items-center md:py-16">
      <aside className="relative hidden min-h-[610px] overflow-hidden rounded-[2rem] bg-navy-900 md:block">
        <Image src="/images/locations/10022-koornbrug-leiden.jpg" alt="Koornbrug, Leiden" fill sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-9 text-white"><p className="text-xs uppercase tracking-widest text-orange-300">CityWalkStories · Leiden</p><h2 className="mt-3 text-4xl font-bold leading-tight">{t("brandIntro")}</h2><p className="mt-5 text-sm text-white/70">Koornbrug · Leiden</p></div>
      </aside>
      <div className="mx-auto w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mb-6 flex justify-center"><Wordmark /></div>
          <h1 className="font-display text-4xl text-navy-800">{mode === "login" ? t("title") : t("registerTitle")}</h1>
          <p className="text-sm text-gray-500 mt-1">{mode === "login" ? t("subtitle") : t("registerSubtitle")}</p>
        </div>

        <SessionNotice locale={locale} />
        <form method="post" onSubmit={handleSubmit} aria-busy={isSubmitting} className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 mb-4">
          {error && (
            <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3 mb-4">
              {error}
            </div>
          )}

          {mode === "register" && (
            <div className="mb-4">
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

          <div className="mb-6">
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

          <button
            type="submit"
            disabled={isSubmitting || isLoading}
            className="w-full bg-navy-900 hover:bg-navy-700 disabled:opacity-60 text-white font-semibold py-3 rounded-full transition-colors text-sm"
          >
            {isSubmitting || isLoading ? t("pleaseWait") : mode === "login" ? t("loginButton") : t("registerButton")}
          </button>
        </form>

        <button type="button" disabled={isSubmitting} onClick={() => { setMode(mode === "login" ? "register" : "login"); setVisible(false); setError(""); }} className="mb-2 block min-h-11 w-full text-center text-sm font-semibold text-navy-800 underline underline-offset-4 disabled:opacity-60">
          {mode === "login" ? t("createAccount") : t("backToLogin")}
        </button>

        <Link href="/routes" className="mb-6 block text-center text-sm font-semibold text-navy-800 underline underline-offset-4">{t("viewRoutes")}</Link>
      </div>
    </div>
  );
}
