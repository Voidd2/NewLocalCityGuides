import { PaywallGuard } from "@/components/auth/PaywallGuard";
import { getLocale } from "next-intl/server";
import { hasGuideAccess } from "@/lib/guide-access";
import { asLocale } from "@/lib/seo";
import { discoverPlaces } from "@/lib/discovery";
import { DiscoverBrowser } from "./DiscoverBrowser";
import { PlaceHighlights } from "./PlaceHighlights";

export async function OntdekPage({ map = false }: { map?: boolean }) {
  const locale = asLocale(await getLocale());
  if (!(await hasGuideAccess())) return <PlaceHighlights locale={locale} />;
  const browser = <DiscoverBrowser map={map} items={discoverPlaces(locale, new Date())} />;
  return map ? browser : <PaywallGuard>{browser}</PaywallGuard>;
}
