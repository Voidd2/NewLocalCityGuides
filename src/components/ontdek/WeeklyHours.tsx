import { useLocale, useTranslations } from "next-intl";

export function WeeklyHours({ hours }: { hours?: string[] }) {
  const t = useTranslations("walk");
  const locale = useLocale();
  if (hours?.length !== 7) return null;
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "Europe/Amsterdam" });

  return (
    <details className="my-3 border-y border-navy-900/15 py-1">
      <summary className="cursor-pointer py-3 font-semibold">{t("hours")}</summary>
      <dl className="space-y-2 pb-3 text-sm">
        {hours.map((value, index) => (
          <div className="flex flex-wrap justify-between gap-2" key={index}>
            <dt>{weekday.format(Date.UTC(2024, 0, 1 + index, 12))}</dt>
            <dd className="tabular-nums">{value === "Gesloten" ? t("closed") : value.replace("-", "–")}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
