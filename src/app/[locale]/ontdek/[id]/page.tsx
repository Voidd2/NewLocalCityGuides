import { PaywallGuard } from "@/components/auth/PaywallGuard";
import { setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { formatEventDates, localSpots, SPOT_CATEGORIES } from "@/data/local-spots";
import { SpotDetail } from "@/components/ontdek/SpotDetail";
import { GuideGate } from "@/components/guide/GuideGate";
import { hasGuideAccess } from "@/lib/guide-access";
import { asLocale, createPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  return createPageMetadata(locale, "discover", `/ontdek/${id}`, { index: false });
}

export default async function SpotPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const language = asLocale(locale);
  if (!(await hasGuideAccess())) {
    if (["S030", "S031", "S032"].includes(id)) redirect(`/${language}/leiden/schaapsvishandel`);
    return <GuideGate />;
  }
  const spot = localSpots.find((s) => s.id === id);
  if (!spot) notFound();

  const category = SPOT_CATEGORIES.find((c) => c.key === spot.category)?.label[language] ?? spot.category;
  return <PaywallGuard><SpotDetail spot={spot} catLabel={category} eventDateLabel={spot.eventDates && formatEventDates(spot.eventDates, language)} /></PaywallGuard>;
}
