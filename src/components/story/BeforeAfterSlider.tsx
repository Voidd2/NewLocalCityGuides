"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronsLeftRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { StoryMediaSide } from "@/data/story-media";
import styles from "./BeforeAfterSlider.module.css";

export function BeforeAfterSlider({
  current,
  historical,
  locale,
  isAiImpression = false,
}: {
  current: StoryMediaSide;
  historical: StoryMediaSide;
  locale: "nl" | "en" | "de";
  isAiImpression?: boolean;
}) {
  const t = useTranslations("compare");
  const [position, setPosition] = useState(50);
  if (!current.src || !historical.src) return null;
  const bridge =
    historical.src === "/images/leiden/koornbrug-archief.webp" && current.src === "/images/leiden/koornbrug.webp";
  const old = t(bridge ? "around" : "past");
  const recent = bridge ? "2024" : t("present");
  return (
    <figure lang={locale} className={styles.figure}>
      <div className={styles.frame} data-bridge={bridge}>
        <div className={styles.modern}>
          <Image
            src={current.src}
            alt={bridge ? t("modernAlt") : current.alt}
            fill
            sizes={bridge ? "(max-width: 700px) 185vw, 1440px" : "(max-width: 700px) 94vw, 740px"}
          />
        </div>
        <div className={styles.overlay} style={{ clipPath: "inset(0 " + (100 - position) + "% 0 0)" }}>
          <div className={styles.period}>
            <Image
              src={historical.src}
              alt={bridge ? t("oldAlt") : historical.alt}
              fill
              sizes="(max-width: 700px) 94vw, 740px"
            />
          </div>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={position}
          onChange={(event) => setPosition(Number(event.currentTarget.value))}
          aria-label={t("label")}
          aria-valuetext={t("amount", { percent: position, year: old })}
        />
        <div
          aria-hidden="true"
          className={styles.line}
          style={{ left: position + "%", visibility: position === 0 || position === 100 ? "hidden" : "visible" }}
        >
          <span>
            <ChevronsLeftRight size={23} />
          </span>
        </div>
        <button
          type="button"
          className={styles.left}
          aria-pressed={position === 100}
          onClick={() => setPosition(position === 100 ? 50 : 100)}
        >
          {old}
        </button>
        <button
          type="button"
          className={styles.right}
          aria-pressed={position === 0}
          onClick={() => setPosition(position === 0 ? 50 : 0)}
        >
          {recent}
        </button>
      </div>
      <figcaption>
        {t("hint")}
        {isAiImpression && " · " + t("ai")}
      </figcaption>
    </figure>
  );
}
