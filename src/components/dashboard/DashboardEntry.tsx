"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { LastTicketRoute } from "../activiteiten/JourneyPlanner";
import { useAuth } from "@/lib/auth-context";
import { Dashboard } from "./Dashboard";
import { useLocale } from "next-intl";
import type { Locale } from "../../i18n/config";
import { filmCopy } from "../location/film-copy";

const TrialWalk = dynamic(() => import("../trial/TrialWalk").then(module => module.TrialWalk));
const GuideFilm = dynamic(() => import("../location/GuideFilm").then(module => module.GuideFilm));

export function DashboardEntry() {
  const welcome = useSearchParams().get("welcome") === "1";
  const locale = useLocale() as Locale;
  const { hasGuide } = useAuth();
  if (welcome && !hasGuide) return <TrialWalk />;
  return <Dashboard welcome={welcome && <GuideFilm id="WELCOME" name={filmCopy[locale].welcome} autoStart />}
    recent={<LastTicketRoute />} />;
}
