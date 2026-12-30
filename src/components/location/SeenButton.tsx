"use client";

import { Check, Eye } from "lucide-react";
import { useWalkProfile } from "@/lib/use-walk-profile";
import type { Locale } from "@/i18n/config";
import styles from "@/components/planner/personal.module.css";

const labels = {
  nl: ["Als gezien markeren", "Gezien"],
  en: ["Mark as seen", "Seen"],
  de: ["Als gesehen markieren", "Gesehen"],
};

// Sample readers can remember a visit without downloading the swipe deck.
export function SeenButton({ id, locale }: { id: string; locale: Locale }) {
  const profile = useWalkProfile();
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
      {labels[locale][seen ? 1 : 0]}
    </button>
  );
}
