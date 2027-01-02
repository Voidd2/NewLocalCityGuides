"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, BookOpen, Plus } from "lucide-react";
import { MemberLink as Link } from "../guide/MemberNavigation";
import { useAuth } from "@/lib/auth-context";
import { RoutePickerModal } from "@/components/routes/RoutePickerModal";

export function EntityMemberPanel({
  id,
  name,
  href,
  canAdd,
}: {
  id: string;
  name: string;
  href: string;
  canAdd: boolean;
}) {
  const t = useTranslations();
  const { hasGuide } = useAuth();
  const [picker, setPicker] = useState(false);
  const [notice, setNotice] = useState("");
  if (!hasGuide)
    return (
      <Link className="walk-text-link" href="/pricing">
        {t("walk.unlock")}
        <ArrowRight size={17} />
      </Link>
    );
  return (
    <>
      <div className="walk-actions">
        <Link href={id.startsWith("L") ? href + "?view=story" : href} className="walk-button">
          <BookOpen size={18} />
          {t(id.startsWith("L") ? "entityPage.readFullStory" : "map.viewLocalSpot")}
        </Link>
        {canAdd && (
          <button onClick={() => setPicker(true)} className="walk-text-link">
            <Plus size={16} />
            {t("map.addToRoute")}
          </button>
        )}
      </div>
      {notice && <p role="status">{notice}</p>}
      {picker && (
        <RoutePickerModal placeId={id} placeName={name} onClose={() => setPicker(false)} onResult={setNotice} />
      )}
    </>
  );
}
