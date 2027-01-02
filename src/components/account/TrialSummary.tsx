"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CheckCircle, MapPin, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";
import { Link } from "@/i18n/navigation";
import { isLocationVideoPublished } from "@/data/video-status";
import { useAuth } from "@/lib/auth-context";
import { loadDestination } from "../trial/trial-destination";
import { accountCopy } from "./copy";
import styles from "./Account.module.css";

type TrialStatus =
  | { kind: "unknown" | "changed" | "available" }
  | { kind: "pending"; name: string }
  | { kind: "saved"; name: string; id: string };

// A temporary destination is never a grant. An inconclusive response must never
// invite the user to choose a second stop.
export async function readTrialStatus(owner: string, signal: AbortSignal): Promise<TrialStatus> {
  try {
    const response = await fetch("/api/trial", { cache: "no-store", signal });
    if (response.status === 401 || response.status === 403) return { kind: "changed" };
    if (!response.ok) return { kind: "unknown" };
    const result = await response.json();
    if (!result || typeof result.owner !== "string") return { kind: "unknown" };
    if (result.owner !== owner) return { kind: "changed" };
    const { unlockedId, stops } = result;
    if (!Array.isArray(stops) || !stops.length) return { kind: "unknown" };
    if (unlockedId === null) {
      const destination = typeof window !== "undefined" && !signal.aborted && loadDestination(window, owner, stops);
      const name = destination && stops.find((stop) => stop?.id === destination)?.name;
      return typeof name === "string" && name.trim()
        ? { kind: "pending", name: name.trim() }
        : { kind: "available" };
    }
    if (typeof unlockedId !== "string" || !/^L\d{3}$/.test(unlockedId) || !isLocationVideoPublished(unlockedId)) {
      return { kind: "unknown" };
    }
    const name = stops.find((stop) => stop?.id === unlockedId)?.name;
    return typeof name === "string" && name.trim()
      ? { kind: "saved", name: name.trim(), id: unlockedId }
      : { kind: "unknown" };
  } catch {
    return { kind: "unknown" };
  }
}

export function TrialSummary({ compact = false }: { compact?: boolean }) {
  const { user, hasGuide, isLoggedIn, refreshSession } = useAuth();
  const owner = isLoggedIn && !hasGuide && isLocationVideoPublished("WELCOME") ? user?.id : undefined;
  const [result, setResult] = useState<{ owner: string; status: TrialStatus }>();

  useEffect(() => {
    if (!owner) return;
    let active: AbortController | undefined;
    const update = () => {
      active?.abort();
      const request = new AbortController();
      active = request;
      const { signal } = request;
      const timeout = setTimeout(() => request.abort(), 8000);
      void readTrialStatus(owner, signal).then((status) => {
        clearTimeout(timeout);
        if (signal.aborted) return;
        setResult({ owner, status });
        if (status.kind === "changed") void refreshSession();
      });
    };
    update();
    window.addEventListener("focus", update);
    window.addEventListener("online", update);
    return () => {
      active?.abort();
      window.removeEventListener("focus", update);
      window.removeEventListener("online", update);
    };
  }, [owner, refreshSession]);

  const status: TrialStatus = result && result.owner === owner ? result.status : { kind: "unknown" };
  return <>
    {!compact && status.kind === "saved" && (
      <Image src={`/api/premium/media/${status.id}/poster.webp`} unoptimized fill alt="" loading="eager" />
    )}
    <TrialInfo compact={compact} status={status} />
  </>;
}

export function TrialInfo({ status, compact }: { status: TrialStatus; compact: boolean }) {
  const t = useTranslations();
  const copy = accountCopy[useLocale() as Locale];
  const saved = status.kind === "saved" ? status.name : null;
  const pending = status.kind === "pending" ? status.name : null;
  const description = saved ? copy.rewatch : pending ? copy.pending(t("walk.here"))
    : status.kind === "available" && !compact ? copy.intro(t("walk.here")) : copy.films;
  return (
    <div className={compact ? styles.access : undefined}>
      {!compact && <span><MapPin size={16} aria-hidden /> {saved ? copy.saved : pending ? copy.onTheWay : "Leiden"}</span>}
      <h2>
        {compact && <CheckCircle size={19} aria-hidden />}
        {saved && compact ? `${copy.saved} · ${saved}` : saved ?? pending ?? copy.trial}
      </h2>
      <p>{description}</p>
      <Link className={compact ? styles.trialLink : "walk-button"} href="/trial">
        {pending ? <MapPin size={17} aria-hidden /> : <Play size={16} fill="currentColor" aria-hidden />}
        {saved ? copy.replay(saved) : pending ? copy.continue : copy.open}
      </Link>
    </div>
  );
}
