"use client";

import { useOffline } from "next/offline";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { X } from "lucide-react";

export function OfflineBanner() {
  return useOffline() ? <ConnectionNotice /> : null;
}

function ConnectionNotice() {
  const [hidden, setHidden] = useState(false);
  const t = useTranslations("offline");

  if (hidden) return null;

  return (
    <div className="fixed inset-x-0 top-[var(--bar,72px)] z-[100] flex items-center justify-center gap-2 bg-[#103530] pl-4 pr-1 text-sm font-semibold text-white shadow-lg">
      <span role="status" className="py-2">{t("message")}</span>
      <button type="button" className="grid size-11 shrink-0 place-items-center" aria-label={t("close")} onClick={() => setHidden(true)}>
        <X aria-hidden size={19} />
      </button>
    </div>
  );
}
