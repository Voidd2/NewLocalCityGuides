import { PaywallGuard } from "@/components/auth/PaywallGuard";
import { getLocale } from "next-intl/server";
import { connection } from "next/server";
import { requireSession } from "@/lib/session-server";
import { guideAvailable } from "@/lib/beta";
import { TrialExplore } from "./TrialExplore";
import { asLocale } from "@/lib/seo";
import { discoverPlaces } from "@/lib/discovery";
import { DiscoverBrowser } from "./DiscoverBrowser";
import { PlaceHighlights } from "./PlaceHighlights";

export async function OntdekPage({ map = false }: { map?: boolean }) {
  const locale = asLocale(await getLocale());
  await connection();
  const member = await requireSession();
  if (member instanceof Response) return <PlaceHighlights locale={locale} />;
  if (!guideAvailable(member.hasPaid)) return <TrialExplore locale={locale} />;
  const browser = <DiscoverBrowser map={map} items={discoverPlaces(locale, new Date())} />;
  return map ? browser : <PaywallGuard>{browser}</PaywallGuard>;
}
