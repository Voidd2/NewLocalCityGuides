"use client";

import { useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, KeyRound, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import styles from "./Account.module.css";

const known = ["invalid_credentials", "invalid_password", "too_many_attempts", "request_failed", "account_changed", "login_required"] as const;

export function AccountSettings() {
  const t = useTranslations("accountSettings");
  const { user, hasPaid, changePassword, deleteAccount, refreshSession } = useAuth();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ form: "password" | "delete"; text: string } | null>(null);
  const [changed, setChanged] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>, form: "password" | "delete") {
    event.preventDefault();
    if (pending.current) return;
    const element = event.currentTarget;
    const data = new FormData(element);
    const password = String(data.get("password") ?? "");
    pending.current = true;
    setBusy(true);
    setError(null);
    setChanged(false);
    try {
      const result = form === "password"
        ? await changePassword(password, String(data.get("newPassword") ?? "")) : await deleteAccount(password);
      if (result.error) {
        const code = known.find(item => item === result.error) ?? "unavailable";
        setError({ form, text: t(`errors.${code}`) });
        // Another tab may have ended or replaced this session.
        if (code === "account_changed" || code === "login_required") await refreshSession();
      } else if (form === "password") {
        element.reset();
        setChanged(true);
      }
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  const alert = (form: "password" | "delete") => error?.form === form && <p role="alert">{error.text}</p>;
  // Password managers need the account name to update the right entry.
  const username = <input type="email" name="username" autoComplete="username" value={user?.email ?? ""} readOnly hidden />;

  return (
    <div className={styles.settings}>
      <details>
        <summary><KeyRound size={20} aria-hidden /> {t("passwordTitle")} <ChevronDown size={18} aria-hidden /></summary>
        <form method="post" onSubmit={event => submit(event, "password")} aria-busy={busy}>
          <p>{t("passwordText")}</p>
          {username}
          <label htmlFor="current-password">{t("currentPassword")}</label>
          <input id="current-password" name="password" type="password" autoComplete="current-password" maxLength={1024} readOnly={busy} required />
          <label htmlFor="new-password">{t("newPassword")}</label>
          <input id="new-password" name="newPassword" type="password" autoComplete="new-password" minLength={10} maxLength={1024}
            aria-describedby="new-password-hint" readOnly={busy} required />
          <small id="new-password-hint">{t("passwordHint")}</small>
          {alert("password")}
          {changed && <p role="status">{t("passwordChanged")}</p>}
          <button type="submit" className="walk-button" disabled={busy}>{busy ? t("busy") : t("passwordButton")}</button>
        </form>
      </details>
      <details>
        <summary><Trash2 size={20} aria-hidden /> {t("deleteTitle")} <ChevronDown size={18} aria-hidden /></summary>
        <form method="post" onSubmit={event => submit(event, "delete")} aria-busy={busy}>
          <p>{t("deleteText")}</p>
          {hasPaid && <p><strong>{t("deletePaid")}</strong></p>}
          <p>{t("deleteNewsletter")}</p>
          {username}
          <label htmlFor="delete-password">{t("confirmPassword")}</label>
          <input id="delete-password" name="password" type="password" autoComplete="current-password" maxLength={1024} readOnly={busy} required />
          {alert("delete")}
          <button type="submit" className={styles.danger} disabled={busy}>{busy ? t("busy") : t("deleteButton")}</button>
        </form>
      </details>
    </div>
  );
}
