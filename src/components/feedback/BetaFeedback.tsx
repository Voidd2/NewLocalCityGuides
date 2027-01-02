"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CheckCircle, ChevronDown, MessageCircle, Star } from "lucide-react";
import { useLocale } from "next-intl";
import type { Locale } from "@/i18n/config";
import { useAuth } from "@/lib/auth-context";
import { betaEnabled } from "../../lib/beta";
import styles from "./BetaFeedback.module.css";

type Props = {
  context: "dashboard" | "account" | "film" | "walk";
  filmId?: string;
  locale?: Locale;
};

const copy = {
  nl: {
    title: "Help de gids verbeteren", film: "Wat vond je van deze film?", walk: "Hoe was je wandeling?",
    score: "Hoe was je ervaring?", scale: ["Heel slecht", "Matig", "Redelijk", "Goed", "Uitstekend"],
    prompt: "Wat werkte goed of wat miste je?", hint: "Geef een score of schrijf een korte reactie zonder persoonsgegevens.",
    send: "Stuur feedback", saving: "Bezig met opslaan…", saved: "Bedankt! Je feedback is ontvangen.",
    invite: "Mail me één keer om naar mijn ervaring met de bèta te vragen.",
    note: "Binnen 12 weken, zolang de bèta loopt. Je kunt dit verzoek in Mijn account intrekken.",
    requested: "Je verzoek is opgeslagen. Vink uit om het in te trekken.", cancelled: "Je verzoek is ingetrokken.",
    checking: "Je mailvoorkeur wordt opgehaald…", sent: "De uitnodiging is al verstuurd.", retry: "Opnieuw controleren",
    error: "Het opslaan is niet bevestigd. Controleer je verbinding en probeer het opnieuw.",
    unavailable: "Je mailvoorkeur kon niet worden gecontroleerd.", limit: "Probeer het over 10 minuten opnieuw.",
  },
  en: {
    title: "Help improve the guide", film: "What did you think of this film?", walk: "How was your walk?",
    score: "How was your experience?", scale: ["Very poor", "Poor", "Fair", "Good", "Excellent"],
    prompt: "What worked well or could be better?", hint: "Rate your experience or leave a short comment without personal details.",
    send: "Send feedback", saving: "Saving…", saved: "Thank you! We received your feedback.",
    invite: "Email me once to ask about my experience with the beta.",
    note: "Within 12 weeks, while the beta is running. You can cancel this request in My account.",
    requested: "Request saved. Uncheck the box to cancel.", cancelled: "Your request was cancelled.",
    checking: "Checking your email preference…", sent: "We’ve already sent the invitation.", retry: "Check again",
    error: "We couldn’t confirm the save. Check your connection and try again.",
    unavailable: "We couldn’t check your email preference.", limit: "Please try again in 10 minutes.",
  },
  de: {
    title: "Hilf uns, den Stadtführer zu verbessern", film: "Wie hat dir dieser Film gefallen?", walk: "Wie war dein Rundgang?",
    score: "Wie war deine Erfahrung?", scale: ["Sehr schlecht", "Schlecht", "Mittelmäßig", "Gut", "Ausgezeichnet"],
    prompt: "Was hat dir gefallen? Was hat dir gefehlt?", hint: "Vergib Sterne oder schreib einen kurzen Kommentar ohne persönliche Daten.",
    send: "Feedback senden", saving: "Wird gespeichert…", saved: "Vielen Dank! Dein Feedback ist angekommen.",
    invite: "Fragt mich einmal per E-Mail nach meinen Erfahrungen mit der Beta.",
    note: "Innerhalb von 12 Wochen, solange die Beta läuft. Du kannst die Anfrage unter „Mein Konto“ zurückziehen.",
    requested: "Anfrage gespeichert. Entferne das Häkchen, um sie zurückzuziehen.", cancelled: "Deine Anfrage wurde zurückgezogen.",
    checking: "Deine E-Mail-Einstellung wird geprüft…", sent: "Die Einladung wurde bereits verschickt.", retry: "Erneut prüfen",
    error: "Das Speichern wurde nicht bestätigt. Prüfe deine Verbindung und versuche es erneut.",
    unavailable: "Deine E-Mail-Einstellung konnte nicht geprüft werden.", limit: "Versuche es in 10 Minuten erneut.",
  },
};

type PanelProps = Props & { owner: string; locale: Locale };
type MailStatus = "off" | "requested" | "sent";

async function request(method: "GET" | "POST" | "PUT" | "DELETE", owner: string, data = {}, signal?: AbortSignal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, 12000);
  signal?.addEventListener("abort", abort);
  try {
    const response = await fetch("/api/beta/feedback", {
      method, signal: controller.signal, credentials: "same-origin", cache: "no-store",
      ...(method !== "GET" && {
        headers: { "Content-Type": "application/json" }, body: JSON.stringify({ owner, ...data }),
      }),
    });
    if (!response.ok) throw new Error(String(response.status));
    const result = await response.json();
    if (result.owner !== owner) throw new Error();
    return result;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}

function Invite({ owner, locale }: Pick<PanelProps, "owner" | "locale">) {
  const text = copy[locale];
  const [status, setStatus] = useState<MailStatus | "loading" | "saving" | "failed" | "cancelled" | "limited">("loading");
  const [check, setCheck] = useState(0);
  const note = useId();
  useEffect(() => {
    const controller = new AbortController();
    request("GET", owner, {}, controller.signal).then(result => {
      if (!controller.signal.aborted) setStatus(["off", "requested", "sent"].includes(result.invitation) ? result.invitation : "failed");
    }).catch(() => { if (!controller.signal.aborted) setStatus("failed"); });
    return () => controller.abort();
  }, [owner, check]);

  async function change(checked: boolean) {
    setStatus("saving");
    try {
      const { invitation } = checked
        ? await request("PUT", owner, { locale, invite: true })
        : await request("DELETE", owner);
      if (invitation === "off" && !checked) setStatus("cancelled");
      else if (invitation === "sent" || invitation === "requested") setStatus(invitation);
      else setStatus("failed");
    } catch (error) {
      setStatus(error instanceof Error && error.message === "429" ? "limited" : "failed");
    }
  }

  return <div className={styles.invite} aria-live="polite">
    {status === "loading" ? <span>{text.checking}</span>
      : status === "saving" ? <span>{text.saving}</span>
      : status === "sent" ? <span>{text.sent}</span>
      : status === "failed" || status === "limited" ? <>
        <span>{status === "limited" ? text.limit : text.unavailable}</span>{" "}
        <button type="button" className={styles.retry} onClick={() => { setStatus("loading"); setCheck(n => n + 1); }}>
          {text.retry}
        </button>
      </> : <>
        <label>
          <input type="checkbox" checked={status === "requested"} onChange={event => change(event.target.checked)}
            aria-describedby={note} />
          {text.invite}
        </label>
        <div id={note}>{status === "requested" ? text.requested : status === "cancelled" ? text.cancelled : text.note}</div>
      </>}
  </div>;
}

function Review({ owner, locale, context, filmId }: PanelProps) {
  const text = copy[locale];
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"ready" | "saving" | "saved" | "error" | "limit">("ready");
  const hint = useId();
  const draftId = useRef<string | null>(null);

  function edit() {
    draftId.current = null;
    setStatus("ready");
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (status === "saving" || (!score && !message.trim())) return;
    setStatus("saving");
    try {
      draftId.current ??= crypto.randomUUID();
      const result = await request("POST", owner, {
        id: draftId.current, context, filmId, locale, score: score || undefined, message: message.trim() || undefined,
      });
      if (result.ok !== true) throw new Error();
      setStatus("saved");
      setMessage("");
    } catch (error) {
      setStatus(error instanceof Error && error.message === "429" ? "limit" : "error");
    }
  }

  if (status === "saved") return <div className={styles.thanks} role="status"><CheckCircle size={18} aria-hidden />{text.saved}</div>;
  return <form className={styles.review} onSubmit={submit}>
    <div id={hint} className={styles.hint}>{text.hint}</div>
    <fieldset disabled={status === "saving"}>
      <legend>{text.score}</legend>
      <div className={styles.stars}>
        {text.scale.map((label, index) => <button key={index} type="button"
          aria-label={`${index + 1}/5 · ${label}`} aria-pressed={score === index + 1}
          onClick={() => { edit(); setScore(score === index + 1 ? 0 : index + 1); }}>
          <Star aria-hidden size={23} fill={index < score ? "currentColor" : "none"} />
        </button>)}
      </div>
      <label>{text.prompt}
        <textarea value={message} maxLength={1000} rows={3} aria-describedby={hint}
          onChange={event => { edit(); setMessage(event.target.value); }} />
      </label>
      <button type="submit" className={styles.send} disabled={!score && !message.trim()}>
        {status === "saving" ? text.saving : text.send}
      </button>
    </fieldset>
    {(status === "error" || status === "limit") && <span role="alert">{text[status]}</span>}
  </form>;
}

function Panel(props: PanelProps) {
  const [open, setOpen] = useState(false);
  const [visited, setVisited] = useState(false);
  const panel = useId();
  const { context, locale } = props;
  const text = copy[locale];
  // The account shell mounts only once the session check has completed.
  // At that point the browser may have already tried to follow the fragment.
  useEffect(() => {
    if (context !== "dashboard") return;
    let frame = 0;
    function followLink() {
      if (window.location.hash !== "#feedback") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setVisited(true);
        setOpen(true);
        document.getElementById("feedback")?.scrollIntoView({ block: "start" });
      });
    }
    followLink();
    window.addEventListener("hashchange", followLink);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", followLink);
    };
  }, [context]);
  return <div className={styles.panel} lang={locale}>
    <button type="button" className={styles.trigger} aria-expanded={open} aria-controls={panel}
      onClick={() => { setOpen(!open); setVisited(true); }}>
      <MessageCircle size={19} aria-hidden />
      <span>{context === "film" ? text.film : context === "walk" ? text.walk : text.title}</span>
      <ChevronDown size={18} aria-hidden />
    </button>
    <div id={panel} hidden={!open}>
      {visited && <Review {...props} />}
      {open && context !== "film" && <Invite owner={props.owner} locale={locale} />}
    </div>
  </div>;
}

function MemberPanel(props: Props) {
  const { user, isLoading, isLoggedIn, sessionError, isLoggingOut, logoutFailed } = useAuth();
  const locale = useLocale() as Locale;
  if (!isLoggedIn || !user || sessionError || isLoading || isLoggingOut || logoutFailed) return null;
  return <Panel key={[user.id, props.context, props.filmId].join(":")} {...props} owner={user.id} locale={props.locale ?? locale} />;
}

export function BetaFeedback(props: Props) {
  return betaEnabled ? <MemberPanel {...props} /> : null;
}
