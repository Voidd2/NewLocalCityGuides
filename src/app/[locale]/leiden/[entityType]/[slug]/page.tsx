import { PaywallGuard } from "@/components/auth/PaywallGuard";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { PublicEntityPage } from "@/components/seo/PublicEntityPage";
import { GuideGate } from "@/components/guide/GuideGate";
import { PlaceTeaser } from "@/components/ontdek/PlaceHighlights";
import { getPublicEntity, publicEntities, publicEntityPath } from "@/data/public-entities";
import { asLocale, createDynamicMetadata, createPageMetadata } from "@/lib/seo";
import { hasGuideAccess } from "@/lib/guide-access";
import { publicVisitTips } from "@/data/public-visit-tips";
import { placePreview } from "@/lib/place-previews";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; entityType: string; slug: string }> }) {
  const { locale: localeValue, entityType, slug } = await params;
  const entry = getPublicEntity(entityType, slug);
  const entity = entry?.aliasOf ? publicEntities.find(e=>e.sourceId===entry.aliasOf) : entry;
  if (!entity) return {};
  const locale = asLocale(localeValue);
  const preview = placePreview(entity.sourceId);
  if (!preview) return createPageMetadata(locale, "discover", publicEntityPath(entity), { index: false });
  const title = entity.name.includes("Leiden") ? entity.name
    : entity.sourceId === "S012" ? { nl: "CORPUS bij Leiden bezoeken", en: "Visit CORPUS near Leiden", de: "CORPUS bei Leiden besuchen" }[locale]
    : entity.sourceId === "L041" ? { nl: "Rondvaart in Leiden vanaf de Blauwpoortsbrug", en: "Leiden canal cruise from Blauwpoortsbrug", de: "Grachtenfahrt in Leiden ab Blauwpoortsbrug" }[locale]
    : locale === "de" ? `${entity.name} in Leiden besuchen` : locale === "en" ? `Visit ${entity.name} in Leiden` : `${entity.name} in Leiden bezoeken`;
  return createDynamicMetadata({
    locale,
    title,
    description: preview === "highlight" ? entity.metaDescription[locale] : publicVisitTips[entity.sourceId][locale],
    path: publicEntityPath(entity),
    image: entity.image,
    index: true,
  });
}

export default async function EntityPage({ params }: { params: Promise<{ locale: string; entityType: string; slug: string }> }) {
  const { locale: localeValue, entityType, slug } = await params;
  setRequestLocale(localeValue);
  const entry = getPublicEntity(entityType, slug);
  const entity = entry?.aliasOf ? publicEntities.find(e=>e.sourceId===entry.aliasOf) : entry;
  if (!entity) notFound();
  const locale = asLocale(localeValue);
  if (await hasGuideAccess()) return <PaywallGuard><PublicEntityPage entity={entity} locale={locale} /></PaywallGuard>;
  if (!placePreview(entity.sourceId)) return <GuideGate />;
  return <PlaceTeaser id={entity.sourceId} locale={locale} />;
}
