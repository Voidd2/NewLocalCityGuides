"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CalendarDays, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "../../i18n/config";
import { calendarFor, type TicketOffer } from "../../data/affiliate-offers";
import { BookingLink } from "./BookingLink";
import styles from "./Availability.module.css";

export function Availability({ offer, title }: { offer: TicketOffer; title: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("tickets.calendar");
  const [open, setOpen] = useState(false);
  const src = calendarFor(offer, locale);
  if (!src) return null;

  return (
    <>
      <button type="button" className={styles.toggle} aria-haspopup="dialog"
        data-calendar={offer.product} aria-label={t("dates") + " · " + title} onClick={() => setOpen(true)}>
        <CalendarDays size={17} aria-hidden />{t("dates")}
      </button>
      {open && <CalendarDialog key={src} src={src} title={title} offer={offer} close={() => setOpen(false)} />}
    </>
  );
}

function CalendarDialog({ src, title, offer, close }: {
  src: string; title: string; offer: TicketOffer; close: () => void;
}) {
  const t = useTranslations("tickets");
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [consent, setConsent] = useState(false);
  const [height, setHeight] = useState<number>();
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const node = dialog.current!;
    // The provider reports a new height when the visitor opens the date picker.
    function resize(event: MessageEvent) {
      if (event.origin !== "https://widget.getyourguide.com" || !frame.current
        || event.source !== frame.current.contentWindow || event.data?.channel !== "GYG") return;
      const size = event.data.height;
      // The first update can describe just the cover before the date controls render.
      if (Number.isFinite(size) && size > 0) setHeight(Math.min(1250, Math.max(610, Math.ceil(size) + 4)));
    }
    window.addEventListener("message", resize);
    node.showModal();
    return () => {
      window.removeEventListener("message", resize);
      node.close();
    };
  }, []);

  useEffect(() => {
    if (!consent || height) return;
    const timer = window.setTimeout(() => setUnavailable(true), 12000);
    return () => window.clearTimeout(timer);
  }, [consent, height]);

  return (
    <dialog ref={dialog} className={styles.dialog} aria-label={t("calendar.dates") + " · " + title}
      onClose={event => { if (!event.currentTarget.open) close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div>
        <div className={styles.head}>
          <strong>{title}</strong>
          <button type="button" aria-label={t("calendar.close")} onClick={close}><X size={21} aria-hidden /></button>
        </div>
        {unavailable ? (
          <div className={styles.prompt} role="status">{t("calendar.unavailable")}</div>
        ) : consent ? (
          <iframe ref={frame} style={{ height: height ?? 140 }} title={t("calendar.dates") + " · " + title}
            className={styles.frame} src={src} referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms" />
        ) : (
          <div className={styles.prompt}>
            <p>{t("calendar.explain")}</p>
            <p>{t("calendar.privacy")}</p>
            <button type="button" onClick={() => setConsent(true)}>
              <CalendarDays size={18} aria-hidden />{t("calendar.load")}
            </button>
          </div>
        )}
        <div className={styles.footer}>
          <small>{t("disclose")}</small>
          <BookingLink place={offer.place} href={offer.href} target="_blank" rel="sponsored noopener noreferrer">
            {t("partnerCta")} <ArrowUpRight size={17} aria-hidden />
          </BookingLink>
        </div>
      </div>
    </dialog>
  );
}
