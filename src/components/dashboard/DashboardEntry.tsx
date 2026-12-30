"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { LastTicketRoute } from "../activiteiten/JourneyPlanner";
import { useAuth } from "@/lib/auth-context";
import { Dashboard } from "./Dashboard";

const TrialWalk = dynamic(() => import("../trial/TrialWalk").then(module => module.TrialWalk));

export function DashboardEntry() {
  const welcome = useSearchParams().get("welcome") === "1";
  const { hasPaid } = useAuth();
  if (welcome && !hasPaid) return <TrialWalk />;
  return <Dashboard recent={<LastTicketRoute />} />;
}
