import { PaywallGuard } from "@/components/auth/PaywallGuard";
import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getLocationBySlug } from "@/data/locations";
import { getLocationStory } from "@/data/stories";
import { getPublicEntityForLocation, publicEntityPath } from "@/data/public-entities";
import { LocationExperience } from "@/components/location/LocationExperience";
import { comparisonFor, playerFor } from "@/components/location/display-media";
import { GuideGate } from "@/components/guide/GuideGate";
import { hasGuideAccess } from "@/lib/guide-access";
import { asLocale, createPageMetadata } from "@/lib/seo";
import { LocationSkeleton } from "@/components/ui/PageSkeletons";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  return createPageMetadata(locale, "discover", `/locations/${slug}`, { index: false });
}

export default async function LocationPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  if (!(await hasGuideAccess())) return <GuideGate />;
  const location = getLocationBySlug(slug);
  if (!location) notFound();
  const place = getPublicEntityForLocation(location);
  const language = asLocale(locale);

  const { id, name, image, coords, audioGuide } = location;
  return (
    <PaywallGuard>
      <Suspense fallback={<LocationSkeleton />}>
        <LocationExperience
          key={id + language}
          location={{ id, name, image, coords, audioGuide, player: playerFor(id), comparison: comparisonFor(id) }}
          intro={location.shortDescriptionLocalized[language]}
          details={place ? publicEntityPath(place) : "/map"}
          hasStory={Boolean(getLocationStory(id)?.readingText[language])}
        />
      </Suspense>
    </PaywallGuard>
  );
}
