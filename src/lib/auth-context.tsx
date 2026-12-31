"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { setRouteAccount } from "./saved-routes";
import { isLocale, type Locale } from "../i18n/config";

interface User {
  id: string;
  progressEnabled: boolean;
  email: string;
  name: string;
  hasPaid: boolean;
  city: string;
  language: Locale | null;
}

type AuthResult = { user?: User; error?: string; retryAfter?: number };
type SessionState = {
  user: User | null;
  savedLanguage: Locale | null;
  isLoading: boolean;
  isLoggingOut: boolean;
  sessionError: boolean;
  logoutFailed: boolean;
  accountDeleted: boolean;
};

interface AuthContextValue extends SessionState {
  isLoggedIn: boolean;
  hasPaid: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (name: string, email: string, password: string, language: Locale) => Promise<AuthResult>;
  saveLanguage: (language: Locale) => Promise<boolean>;
  logout: () => Promise<AuthResult>;
  changePassword: (password: string, newPassword: string) => Promise<AuthResult>;
  deleteAccount: (password: string) => Promise<AuthResult>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const initialSession: SessionState = {
  user: null, savedLanguage: null, isLoading: true, isLoggingOut: false, sessionError: false, logoutFailed: false,
  accountDeleted: false,
};

function isUser(value: unknown): value is User {
  if (!value || typeof value !== "object") return false;
  const user = value as Partial<User>;
  return typeof user.id === "string" && !!user.id && typeof user.name === "string"
    && typeof user.email === "string" && typeof user.hasPaid === "boolean"
    && typeof user.progressEnabled === "boolean" && typeof user.city === "string"
    && (user.language == null || isLocale(user.language));
}

async function requestSession(path: string, payload?: Record<string, string>) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), payload ? 20_000 : 10_000);
  try {
    const response = await fetch(path, {
      method: payload ? "POST" : "GET",
      cache: "no-store",
      credentials: "same-origin",
      keepalive: path === "/api/session/language",
      signal: controller.signal,
      ...(payload && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }),
    });
    const data: unknown = await response.json();
    if (!data || typeof data !== "object") throw new Error("invalid_response");
    return { ok: response.ok, data: data as Record<string, unknown> };
  } finally {
    clearTimeout(timeout);
  }
}

// Every account-specific key on this device ends in the account ID. Without this,
// a deleted account would leave its walks and favourites behind on the phone.
function forgetAccount(owner: string) {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.endsWith(":" + owner)) localStorage.removeItem(key);
    }
    for (const key of Object.keys(sessionStorage)) {
      if (sessionStorage.getItem(key)?.includes(owner)) sessionStorage.removeItem(key);
    }
  } catch { /* Storage is optional. */ }
}

// A refresh can only replace an account if no newer request has started.
// Mutations own the session until their response arrives, even after a focus change.
export function createSessionClient(update: (patch: Partial<SessionState>) => void, refreshGuide?: () => void) {
  let version = 0;
  let guideOwner: string | null | undefined;
  let writing = false;
  let queued = false;
  let channel: BroadcastChannel | null = null;
  let activeUser: User | null = null;
  let savedLanguage: Locale | null = null;
  let languageChoice: { owner: string; language: Locale } | null = null;
  let languageQueue = Promise.resolve(false);
  let languageRevision = 0;

  function apply(user: User | null) {
    const sameAccount = !!user && user.id === activeUser?.id;
    if (user?.id !== languageChoice?.owner) languageChoice = null;
    // A temporary preference read failure must not undo the current account's
    // last confirmed choice. Never carry it over to another account.
    savedLanguage = user?.language ?? (sameAccount ? savedLanguage : null);
    activeUser = user && { ...user, language: languageChoice?.language ?? savedLanguage };
    const owner = user ? (user.hasPaid ? "guide:" : "trial:") + user.id : null;
    const changed = (guideOwner !== undefined || writing) && guideOwner !== owner;
    guideOwner = owner;
    setRouteAccount(user?.hasPaid ? { owner: user.id, sync: user.progressEnabled } : null);
    // Login/logout use Route Handlers, so Next doesn't invalidate the current
    // Server Component payload for us. Refresh before the login redirect.
    if (changed) refreshGuide?.();
    update({ user: activeUser, savedLanguage, isLoading: false, sessionError: false, ...(!sameAccount && { logoutFailed: false }), ...(user && { accountDeleted: false }) });
  }

  // Apply the choice immediately to all players. Queue writes so a slow request
  // cannot overwrite a later choice. A failed write is local to this session.
  function saveLanguage(owner: string | undefined, language: Locale): Promise<boolean> {
    if (!owner || activeUser?.id !== owner || writing || !isLocale(language)) return Promise.resolve(false);
    const choice = { owner, language };
    languageChoice = choice;
    activeUser = { ...activeUser, language };
    update({ user: activeUser });
    languageQueue = languageQueue.then(async () => {
      if (activeUser?.id !== owner || writing) return false;
      try {
        const { ok, data } = await requestSession("/api/session/language", choice);
        if (data.error === "account_changed" || data.error === "login_required") await refreshSession();
        if (!ok || data.owner !== owner || data.language !== language || activeUser?.id !== owner) return false;
        savedLanguage = language;
        languageRevision++;
        update({ savedLanguage });
        if (choice === languageChoice) {
          languageChoice = null;
          try { channel?.postMessage("refresh"); } catch { /* Refresh on tab focus instead. */ }
        }
        return true;
      } catch {
        return false;
      }
    });
    return languageQueue;
  }

  async function refreshSession() {
    if (writing) return;
    const current = ++version;
    const atRead = languageRevision;
    try {
      const { ok, data } = await requestSession("/api/session/status");
      if (current !== version) return;
      if (!ok || (data.user !== null && !isUser(data.user))) throw new Error("invalid_status");
      const { user } = data;
      apply(user && user.id === activeUser?.id && atRead !== languageRevision
        ? { ...user, language: savedLanguage } : user);
    } catch {
      if (current === version) update({ isLoading: false, sessionError: true });
    }
  }

  async function mutate(path: string, payload: Record<string, string>, ending?: "logout" | "delete"): Promise<AuthResult> {
    const signingOut = ending === "logout";
    if (writing) return { error: "busy" };
    writing = true;
    const current = ++version;
    update({ isLoggingOut: signingOut, logoutFailed: false });
    try {
      const { ok, data } = await requestSession(path, payload);
      if (current !== version) return { error: "cancelled" };
      if (!ok) {
        if (signingOut) update({ logoutFailed: true });
        return {
          error: typeof data.error === "string" ? data.error : "request_failed",
          retryAfter: typeof data.retryAfter === "number" ? data.retryAfter : undefined,
        };
      }
      let user: User | null = null;
      if (ending) {
        if (data.ok !== true) throw new Error("unconfirmed_" + ending);
      } else {
        if (!isUser(data.user)) throw new Error("invalid_user");
        user = data.user;
      }
      if (signingOut) {
        try { sessionStorage.removeItem("cws:last-ticket"); } catch { /* Storage is optional. */ }
      }
      if (ending === "delete") update({ accountDeleted: true });
      apply(user);
      if (ending === "delete") forgetAccount(payload.owner);
      try { channel?.postMessage("refresh"); } catch { /* Refresh on tab focus instead. */ }
      return user ? { user } : {};
    } catch {
      if (current === version && signingOut) update({ logoutFailed: true });
      return { error: "request_failed" };
    } finally {
      if (current === version) {
        writing = false;
        update({ isLoading: false, isLoggingOut: false });
        if (queued) {
          queued = false;
          void refreshSession();
        }
      }
    }
  }

  function connect() {
    if (typeof BroadcastChannel !== "undefined") {
      try {
        channel = new BroadcastChannel("cws-session");
        channel.onmessage = () => {
          if (writing) queued = true;
          else void refreshSession();
        };
      } catch { /* Some mobile privacy modes only support focus events. */ }
    }
    // Mobile browsers can resume from Maps or a locked screen without firing focus.
    // Coalesce the events when the browser signals a single return in several ways.
    let wakeTimer: ReturnType<typeof setTimeout> | undefined;
    const wake = () => {
      if (writing || wakeTimer !== undefined) return;
      wakeTimer = setTimeout(() => {
        wakeTimer = undefined;
        void refreshSession();
      }, 0);
    };
    const resume = (event: PageTransitionEvent) => { if (event.persisted) wake(); };
    const visible = () => { if (document.visibilityState === "visible") wake(); };
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", visible);
    window.addEventListener("online", wake);
    window.addEventListener("focus", wake);
    window.addEventListener("pageshow", resume);
    void refreshSession();
    return () => {
      version++;
      writing = queued = false;
      channel?.close();
      channel = null;
      clearTimeout(wakeTimer);
      if (typeof document !== "undefined") document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("online", wake);
      window.removeEventListener("focus", wake);
      window.removeEventListener("pageshow", resume);
    };
  }

  return {
    connect,
    refreshSession,
    login: (email: string, password: string) => mutate("/api/session/login", { email, password }),
    register: (name: string, email: string, password: string, language: Locale) =>
      mutate("/api/session/register", { name, email, password, language }),
    saveLanguage,
    logout: () => mutate("/api/session/logout", {}, "logout"),
    changePassword: (owner: string, password: string, newPassword: string) =>
      mutate("/api/session/password", { owner, password, newPassword }),
    deleteAccount: (owner: string, password: string) =>
      mutate("/api/session/delete", { owner, password }, "delete"),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState(initialSession);
  const [client] = useState(() => createSessionClient(
    (patch) => setSession((state) => ({ ...state, ...patch })),
    () => router.refresh(),
  ));
  useEffect(() => client.connect(), [client]);

  return (
    <AuthContext.Provider value={{
      ...session, isLoggedIn: !!session.user, hasPaid: !session.sessionError && session.user?.hasPaid === true,
      login: client.login, register: client.register, logout: client.logout, refreshSession: client.refreshSession,
      changePassword: (password, newPassword) => client.changePassword(session.user?.id ?? "", password, newPassword),
      deleteAccount: password => client.deleteAccount(session.user?.id ?? "", password),
      saveLanguage: language => client.saveLanguage(session.user?.id, language),
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// Next can hydrate the navigation after the status request has already resolved.
// Each streamed boundary must initially match its own anonymous HTML, then read
// the current account. The provider continues to handle all session updates.
const subscribeHydration = () => () => {};
const clientSnapshot = () => false;
const serverSnapshot = () => true;

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  const hydrating = useSyncExternalStore(subscribeHydration, clientSnapshot, serverSnapshot);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  if (hydrating && !ctx.isLoading) return { ...ctx, ...initialSession, isLoggedIn: false, hasPaid: false };
  return ctx;
}

export const authFeedback = {
  nl: {
    show: "Wachtwoord tonen", hide: "Wachtwoord verbergen", passwordHint: "Gebruik minimaal 10 tekens.",
    retry: "Opnieuw proberen", signingOut: "Uitloggen…",
    sessionError: "We kunnen je aanmelding nu niet controleren. Controleer je verbinding en probeer het opnieuw.",
    logoutError: "Uitloggen is niet bevestigd. Controleer je verbinding en probeer opnieuw uit te loggen.",
    network: "Geen bevestiging ontvangen. Controleer je verbinding en probeer het opnieuw.",
    unavailable: "Aanmelden is tijdelijk niet beschikbaar. Probeer het over een paar minuten opnieuw.",
    limited: "Te veel pogingen. Probeer het over enkele minuten opnieuw.",
  },
  en: {
    show: "Show password", hide: "Hide password", passwordHint: "Use at least 10 characters.",
    retry: "Try again", signingOut: "Signing out…",
    sessionError: "We can’t check your sign-in status. Check your connection and try again.",
    logoutError: "We couldn’t confirm sign-out. Check your connection and try signing out again.",
    network: "No confirmation received. Check your connection and try again.",
    unavailable: "Sign-in is temporarily unavailable. Please try again in a few minutes.",
    limited: "Too many attempts. Please try again in a few minutes.",
  },
  de: {
    show: "Passwort anzeigen", hide: "Passwort verbergen", passwordHint: "Verwende mindestens 10 Zeichen.",
    retry: "Erneut versuchen", signingOut: "Abmeldung läuft…",
    sessionError: "Wir können deine Anmeldung gerade nicht prüfen. Überprüfe deine Verbindung und versuche es erneut.",
    logoutError: "Die Abmeldung wurde nicht bestätigt. Überprüfe deine Verbindung und melde dich erneut ab.",
    network: "Keine Bestätigung erhalten. Überprüfe deine Verbindung und versuche es erneut.",
    unavailable: "Die Anmeldung ist vorübergehend nicht verfügbar. Versuche es in einigen Minuten erneut.",
    limited: "Zu viele Versuche. Bitte versuche es in einigen Minuten erneut.",
  },
} as const;

export function SessionNotice({ locale, retryLogout = false }: { locale: Locale; retryLogout?: boolean }) {
  const { sessionError, logoutFailed, refreshSession, logout } = useAuth();
  const [checking, setChecking] = useState(false);
  const copy = authFeedback[locale];
  if (!sessionError && !logoutFailed) return null;
  return (
    <div role="alert" className="mx-auto my-4 max-w-xl rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-navy-900">
      {logoutFailed ? copy.logoutError : copy.sessionError}
      {(logoutFailed ? retryLogout : sessionError) && (
        <button type="button" className="block min-h-11 font-semibold underline underline-offset-4 disabled:opacity-50"
          disabled={checking} onClick={async () => {
            setChecking(true);
            try {
              if (logoutFailed) await logout();
              else await refreshSession();
            } finally { setChecking(false); }
          }}>
          {copy.retry}
        </button>
      )}
    </div>
  );
}
