"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";

const known = ["invalid_link", "invalid_password", "invalid_input", "too_many_attempts", "request_failed"] as const;
type ErrorCode = (typeof known)[number] | "unavailable";

function subscribeHash(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}

async function send(path: string, payload: Record<string, string>): Promise<ErrorCode | null> {
  try {
    const response = await fetch("/api/session/reset" + path, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload), signal: AbortSignal.timeout(20_000),
    });
    if (response.ok) return null;
    const { error } = await response.json();
    return known.find(code => code === error) ?? "unavailable";
  } catch {
    return "request_failed";
  }
}

const field = "mb-4 w-full rounded-lg border border-gray-300 px-4 py-2.5 text-base outline-none focus:border-orange-600 focus:ring-1 focus:ring-orange-500";
const label = "mb-1 block text-sm font-medium text-navy-800";

export function PasswordReset() {
  const t = useTranslations("passwordReset");
  const email = useTranslations("login")("email");
  const locale = useLocale();
  const { refreshSession } = useAuth();
  const fragment = useSyncExternalStore(subscribeHash, () => location.hash, () => "");
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [usedLink, setUsedLink] = useState("");
  const [error, setError] = useState<ErrorCode | null>(null);
  const [finished, setFinished] = useState<"sent" | "done" | null>(null);
  const token = fragment !== usedLink ? /^#token=([A-Za-z0-9_-]{43})$/.exec(fragment)?.[1] : undefined;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const data = new FormData(event.currentTarget);
    pending.current = true;
    setBusy(true);
    setError(null);
    const failure = token
      ? await send("", { token, password: String(data.get("password") ?? "") })
      : await send("/request", { email: String(data.get("email") ?? "").trim(), locale });
    if (token && (!failure || failure === "invalid_link")) {
      // A spent link must not reappear after a reload or in the browser history.
      setUsedLink(fragment);
      window.history.replaceState(null, "", window.location.pathname);
    }
    setError(failure);
    if (!failure) setFinished(token ? "done" : "sent");
    pending.current = false;
    setBusy(false);
    // This browser may have been signed in to the account as well.
    if (token && !failure) await refreshSession();
  }

  const heading = finished === "done" ? "doneTitle" : finished === "sent" ? "sentTitle" : token ? "newTitle" : "title";
  const intro = finished ?? (token ? "newIntro" : "intro");

  return (
    <section className="mx-auto w-full max-w-md px-4 py-10 md:py-16">
      <div className="mb-5 text-center">
        <h1 className="font-display text-3xl text-navy-800 sm:text-4xl">{t(heading)}</h1>
        <p role={finished ? "status" : undefined} className="mt-3 leading-relaxed text-gray-600">{t(intro)}</p>
      </div>
      {!finished && (
        <form key={token ? "password" : "email"} method="post" onSubmit={submit} aria-busy={busy} className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          {error && (
            <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {t(`errors.${error}`)}
              {error === "unavailable" && <> <Link href="/contact" className="font-semibold underline">{t("contact")}</Link></>}
            </div>
          )}
          {token ? <>
            <label htmlFor="reset-password" className={label}>{t("newPassword")}</label>
            <input id="reset-password" name="password" type="password" autoComplete="new-password" minLength={10} maxLength={1024}
              aria-describedby="reset-hint" readOnly={busy} required className={field} />
            <p id="reset-hint" className="-mt-3 mb-4 text-sm text-gray-600">{t("hint")}</p>
          </> : <>
            <label htmlFor="reset-email" className={label}>{email}</label>
            <input id="reset-email" name="email" type="email" autoComplete="username" autoCapitalize="none" autoCorrect="off"
              spellCheck={false} maxLength={254} readOnly={busy} required className={field} />
          </>}
          <button type="submit" disabled={busy} className="min-h-11 w-full rounded-full bg-navy-900 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-700 disabled:opacity-60">
            {busy ? t("busy") : t(token ? "save" : "send")}
          </button>
        </form>
      )}
      <Link href="/login" className="mt-3 flex min-h-11 items-center justify-center text-sm font-semibold text-navy-800 underline underline-offset-4">{t("login")}</Link>
    </section>
  );
}
