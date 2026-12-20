"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Check, Eye, Heart, History, Layers, RotateCcw, X } from "lucide-react";
import { locations, getLocationById } from "@/data/locations";
import { useWalkProfile, type WalkProfile } from "@/lib/use-walk-profile";
import type { Preference } from "@/lib/walk-preferences";
import type { Locale } from "@/i18n/config";
import styles from "./personal.module.css";

const labels = {
  nl: {
    start: "Swipe je route",
    title: "Wat wil je zien?",
    hint: "Veeg links om over te slaan of rechts voor meer van dit soort plekken.",
    yes: "Leuk",
    no: "Liever niet",
    seen: "Gezien",
    undo: "Terug",
    close: "Sluiten",
    finish: "Bekijk mijn route",
    ready: "Je voorkeuren zijn bewaard",
    empty: "Je hebt alle plekken bekeken. Je kunt je keuzes hieronder aanpassen.",
    edit: "Mijn keuzes",
    clear: "Weer voorstellen",
    history: "Al gezien",
    none: "Hier komen je keuzes en bezochte plekken.",
    take: "Neem keuzes van dit apparaat over",
    saved: "Op dit apparaat",
    sync: "Bij je account",
    waiting: "Op dit apparaat bewaard. Synchronisatie volgt.",
    reset: "Wis mijn keuzes",
    confirm: "Alle voorkeuren en bezochte plekken voor de planner wissen?",
    left: "Links",
    right: "Rechts",
    show: "Als gezien markeren",
  },
  en: {
    start: "Swipe to plan",
    title: "What catches your eye?",
    hint: "Swipe left to pass or right for more places like this.",
    yes: "Like",
    no: "Pass",
    seen: "Seen",
    undo: "Undo",
    close: "Close",
    finish: "See my walk",
    ready: "Your choices are saved",
    empty: "You’ve rated every place. You can edit your choices below.",
    edit: "My choices",
    clear: "Suggest again",
    history: "Already seen",
    none: "Your choices and visited places will appear here.",
    take: "Import choices from this device",
    saved: "On this device",
    sync: "In your account",
    waiting: "Saved here. Sync pending.",
    reset: "Clear my choices",
    confirm: "Clear all preferences and visits for the planner?",
    left: "Left",
    right: "Right",
    show: "Mark as seen",
  },
  de: {
    start: "Route per Wischen",
    title: "Was gefällt dir?",
    hint: "Nach links zum Auslassen, nach rechts für mehr solche Orte.",
    yes: "Gefällt mir",
    no: "Auslassen",
    seen: "Gesehen",
    undo: "Zurück",
    close: "Schließen",
    finish: "Zur Route",
    ready: "Deine Auswahl ist gespeichert",
    empty: "Du hast alle Orte bewertet. Hier kannst du deine Auswahl ändern.",
    edit: "Meine Auswahl",
    clear: "Wieder vorschlagen",
    history: "Schon gesehen",
    none: "Deine Auswahl und besuchten Orte erscheinen hier.",
    take: "Auswahl von diesem Gerät übernehmen",
    saved: "Auf diesem Gerät",
    sync: "In deinem Konto",
    waiting: "Lokal gespeichert. Abgleich steht aus.",
    reset: "Auswahl löschen",
    confirm: "Alle Vorlieben und Besuche im Planer löschen?",
    left: "Links",
    right: "Rechts",
    show: "Als gesehen markieren",
  },
};
const first = [
  "L001",
  "L010",
  "L015",
  "L023",
  "L031",
  "L003",
  "L036",
  "L025",
  "L019",
  "L013",
  "L039",
  "L018",
  "L024",
  "L035",
  "L006",
];
const deck = [...new Set([...first, ...locations.map((l) => l.id)])];
export function SeenButton({ id, locale }: { id: string; locale: Locale }) {
  const profile = useWalkProfile();
  const t = labels[locale];
  if (!getLocationById(id)) return null;
  const seen = profile.preferences[id] === "seen";
  return (
    <button
      type="button"
      className={styles.mark}
      aria-pressed={seen}
      disabled={profile.isLoading}
      onClick={() => profile.choose(id, seen ? "neutral" : "seen")}
    >
      {seen ? <Check size={17} /> : <Eye size={17} />}
      {seen ? t.seen : t.show}
    </button>
  );
}
export function SwipePicker({ profile, locale }: { profile: WalkProfile; locale: Locale }) {
  const t = labels[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"deck" | "list">("deck");
  const [batch, setBatch] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  const [offset, setOffset] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const place = getLocationById(batch[step]);
  const edited = locations.filter((p) => profile.preferences[p.id] && profile.preferences[p.id] !== "neutral");
  const hasVoted = edited.length > 0;
  useEffect(() => () => clearTimeout(timer.current), []);
  function show(type: "deck" | "list") {
    const choices = deck
      .filter((id) => !profile.preferences[id] || profile.preferences[id] === "neutral")
      .slice(0, 8);
    setBatch(choices);
    setStep(0);
    setMode(choices.length ? type : "list");
    setLeaving(false);
    setOffset(0);
    drag.current = null;
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }
  function vote(value: Preference) {
    if (!place || leaving) return;
    profile.choose(place.id, value);
    setOffset(value === "liked" ? 520 : value === "passed" ? -520 : 0);
    setLeaving(true);
    timer.current = setTimeout(
      () => {
        setStep((i) => i + 1);
        setOffset(0);
        setLeaving(false);
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 170,
    );
  }
  function undo() {
    if (!step || leaving) return;
    profile.choose(batch[step - 1], "neutral");
    setStep(step - 1);
  }
  function finish() {
    dialog.current?.close();
    requestAnimationFrame(() => document.getElementById("route-preview")?.scrollIntoView({ block: "start" }));
  }
  return (
    <>
      <div className={styles.triggers}>
        <button type="button" onClick={() => show("deck")} disabled={profile.isLoading}>
          <Layers size={18} />
          {t.start}
        </button>
        <button type="button" onClick={() => show("list")} disabled={profile.isLoading}>
          <History size={17} />
          {t.edit}
          {hasVoted ? " · " + edited.length : ""}
        </button>
      </div>
      {profile.seen.length > 0 && (
        <div className={styles.summary}>
          <Check size={15} />
          {t.history} · {profile.seen.length} / {locations.length}
        </div>
      )}
      {profile.importable > 0 && (
        <button type="button" className={styles.mark} disabled={profile.isLoading} onClick={profile.takeOver}>
          {t.take} ({profile.importable})
        </button>
      )}
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="preference-heading"
        onClose={() => {
          clearTimeout(timer.current);
          drag.current = null;
        }}
        onKeyDown={(e) => {
          if (mode === "deck" && place && (e.key === "ArrowLeft" || e.key === "ArrowRight") && !e.repeat) {
            e.preventDefault();
            vote(e.key === "ArrowLeft" ? "passed" : "liked");
          }
        }}
      >
        <div className={styles.bar}>
          <small>
            LEIDEN　/　{mode === "deck" ? Math.min(step + 1, batch.length) + " · " + batch.length : t.edit}
          </small>
          <button type="button" aria-label={t.close} onClick={() => dialog.current?.close()}>
            <X size={21} />
          </button>
        </div>
        <h2 id="preference-heading">{mode === "list" ? t.edit : place ? t.title : t.ready}</h2>
        {mode === "deck" && place ? (
          <>
            <p>{t.hint}</p>
            <div className={styles.stage}>
              <div
                key={place.id}
                className={styles.card}
                data-card={place.id}
                aria-live="polite"
                style={{
                  transform: "translateX(" + offset + "px) rotate(" + offset / 26 + "deg)",
                  transition: offset && !leaving ? "none" : "transform .17s ease-out,opacity .16s",
                  opacity: leaving ? 0 : 1,
                }}
                onPointerDown={(e) => {
                  if (leaving || !e.isPrimary || e.button !== 0) return;
                  drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (drag.current?.id === e.pointerId) setOffset(e.clientX - drag.current.x);
                }}
                onPointerCancel={() => {
                  drag.current = null;
                  setOffset(0);
                }}
                onPointerUp={(e) => {
                  const origin = drag.current;
                  if (!origin || origin.id !== e.pointerId) return;
                  drag.current = null;
                  const dx = e.clientX - origin.x;
                  if (
                    Math.abs(dx) > Math.max(58, e.currentTarget.clientWidth * 0.19) &&
                    Math.abs(dx) > Math.abs(e.clientY - origin.y)
                  )
                    vote(dx > 0 ? "liked" : "passed");
                  else setOffset(0);
                }}
              >
                {place.image && (
                  <Image fill sizes="420px" unoptimized draggable={false} src={place.image} alt="" />
                )}
                <div>
                  <h3>{place.name}</h3>
                  <p>{place.shortDescriptionLocalized[locale]}</p>
                </div>
                {Math.abs(offset) > 32 && (
                  <strong className={offset > 0 ? styles.like : styles.pass}>{offset > 0 ? t.yes : t.no}</strong>
                )}
              </div>
            </div>
            <div className={styles.votes}>
              <button type="button" onClick={() => vote("passed")} disabled={leaving}>
                <X size={19} />
                {t.no}
              </button>
              <button type="button" onClick={() => vote("liked")} disabled={leaving}>
                <Heart size={19} />
                {t.yes}
              </button>
            </div>
            <div className={styles.undo}>
              <button type="button" disabled={!step || leaving} onClick={undo}>
                <RotateCcw size={15} />
                {t.undo}
              </button>
              <button type="button" disabled={leaving} onClick={() => vote("seen")}>
                <Eye size={17} />
                {t.history}
              </button>
            </div>
          </>
        ) : mode === "list" ? (
          <>
            <p>
              {!batch.length
                ? t.empty
                : hasVoted
                  ? profile.unsynced
                    ? t.waiting
                    : profile.remote
                      ? t.sync
                      : t.saved
                  : t.none}
            </p>
            {edited.map((p) => (
              <div className={styles.row} key={p.id}>
                <div>
                  {p.name}
                  <small>
                    {profile.preferences[p.id] === "seen"
                      ? t.seen
                      : profile.preferences[p.id] === "liked"
                        ? t.yes
                        : t.no}
                  </small>
                </div>
                <button
                  type="button"
                  aria-label={t.clear + " · " + p.name}
                  onClick={() => profile.choose(p.id, "neutral")}
                >
                  <RotateCcw size={15} /> {t.clear}
                </button>
              </div>
            ))}
            {hasVoted && (
              <button
                className={styles.mark}
                type="button"
                onClick={() => {
                  if (window.confirm(t.confirm))
                    profile.apply(Object.fromEntries(edited.map((p) => [p.id, "neutral"])));
                }}
              >
                {t.reset}
              </button>
            )}
          </>
        ) : (
          <>
            <p>
              {profile.liked.length} × {t.yes} · {profile.passed.length} × {t.no} · {profile.seen.length} ×{" "}
              {t.seen}
            </p>
            <button type="button" disabled={!step} className={styles.mark} onClick={undo}>
              {t.undo}
            </button>
          </>
        )}
        <button type="button" className={styles.finish} onClick={finish}>
          {t.finish}
          <ArrowRight size={17} />
        </button>
      </dialog>
    </>
  );
}
