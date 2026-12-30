import { hasGuideAccess } from "@/lib/guide-access";
import { GuideGate } from "@/components/guide/GuideGate";
import { PaywallGuard } from "@/components/auth/PaywallGuard";
import { setRequestLocale } from "next-intl/server";
import { MapPage } from "@/components/map/MapPage";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return createPageMetadata(locale, "map", "/map", { index: false });
}

export default async function Map({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  if (!(await hasGuideAccess())) return <GuideGate />;
  return <PaywallGuard><MapPage /></PaywallGuard>;
}
