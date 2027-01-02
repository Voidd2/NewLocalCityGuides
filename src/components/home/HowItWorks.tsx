"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { trialEntry } from "../guide/trial-entry";
import styles from "./HowItWorks.module.css";

const screens = ["start", "map", "story"] as const;

export function HowItWorks() {
  const locale = useLocale();
  const t = useTranslations("walkthrough");
  const home = useTranslations("home");
  const labels = useTranslations();
  const trial = trialEntry(false);
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<{ id: number; x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const current = screens[index];
  const count = t("step", { number: index + 1, count: screens.length });
  const title = t(`${current}Title`);
  const src = (screen: (typeof screens)[number]) => `/images/how/${locale}-${screen}.webp?v=leiden-first-stop`;
  const move = (offset: number) => setIndex((n) => (n + offset + screens.length) % screens.length);

  function keyDown(event: KeyboardEvent) {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      move(event.key === "ArrowRight" ? 1 : -1);
    }
  }

  const drag = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!event.isPrimary || event.button !== 0) return;
      swiped.current = false;
      origin.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      const start = origin.current;
      if (!start || start.id !== event.pointerId) return;
      origin.current = null;
      const dx = event.clientX - start.x;
      if (Math.abs(dx) > 40 && Math.abs(dx) > 1.4 * Math.abs(event.clientY - start.y)) {
        swiped.current = true;
        move(dx < 0 ? 1 : -1);
      }
    },
    onPointerCancel() { origin.current = null; },
  };

  function arrow(forward: boolean) {
    const Icon = forward ? ArrowRight : ArrowLeft;
    return (
      <button
        type="button"
        className={styles.arrow}
        aria-label={t(forward ? "next" : "previous")}
        onClick={() => move(forward ? 1 : -1)}
      >
        <Icon size={21} />
      </button>
    );
  }

  return (
    <section id="how" className={styles.how} aria-labelledby="how-title" onKeyDown={keyDown}>
      <div className={styles.heading}>
        <h2 id="how-title">{home("howItWorks")}</h2>
        <p>{t("intro")}</p>
      </div>
      <div className={styles.scene}>
        <button
          type="button"
          className={styles.photo}
          aria-label={t("enlarge") + " · " + title}
          aria-haspopup="dialog"
          {...drag}
          onClick={(event) => {
            if (event.detail === 0 || !swiped.current) dialog.current?.showModal();
          }}
        >
          <Image src="/images/how/leiden.webp" width={1254} height={1254} alt="" draggable={false} unoptimized />
          <span className={styles.screen}>
            <Image alt="" src={src(current)} width={780} height={1688}
              data-active="true" unoptimized draggable={false} />
          </span>
          <span className={styles.expand}><Expand size={18} /></span>
        </button>
        <div className={styles.arrows}>
          {arrow(false)}
          {arrow(true)}
        </div>
      </div>
      <div className={styles.details}>
        <div className={styles.pages}>
          {screens.map((screen, i) => (
            <button type="button" key={screen} aria-pressed={i === index}
              aria-label={t(`${screen}Title`)} onClick={() => setIndex(i)} />
          ))}
        </div>
        <div className={styles.steps}>
          {screens.map((screen, i) => (
            <button
              type="button"
              key={screen}
              className={styles.step}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              <span className={styles.number} aria-hidden="true">{i + 1}</span>
              <span>
                <strong>{t(`${screen}Title`)}</strong>
                <span>{t(`${screen}Body`)}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="sr-only" aria-live="polite" aria-atomic="true">{count}. {title}. {t(`${current}Body`)}</div>
        <Link className={"walk-button " + styles.try} href={trial.href}>
          {labels(trial.label)} <ArrowRight size={18} />
        </Link>
      </div>
      <dialog ref={dialog} className={styles.dialog} aria-label={t("enlarge")}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className={styles.preview}>
          <div className={styles.dialogHead}>
            <strong aria-live="polite">{title}</strong>
            <button type="button" aria-label={t("close")} onClick={() => dialog.current?.close()}><X size={23} /></button>
          </div>
          <div className={styles.large} {...drag}>
            <Image src={src(current)} alt={t(`${current}Alt`)} width={780} height={1688} unoptimized draggable={false} />
          </div>
          <div className={styles.dialogNav}>
            {arrow(false)}
            <span>{count}</span>
            {arrow(true)}
          </div>
        </div>
      </dialog>
    </section>
  );
}
