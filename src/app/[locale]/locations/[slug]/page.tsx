import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { locations } from "@/data/locations";
import { getLocationStory } from "@/data/stories";
import { getPublicEntityForLocation, publicEntityPath } from "@/data/public-entities";
import { LocationExperience } from "@/components/location/LocationExperience";
import { PaywallGuard } from "@/components/auth/PaywallGuard";
import { asLocale, createDynamicMetadata } from "@/lib/seo";
import { LocationSkeleton } from "@/components/ui/PageSkeletons";

export function generateStaticParams() {
  return locations.map((loc) => ({ slug: loc.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const location = locations.find((item) => item.slug === slug);
  if (!location) return {};
  return createDynamicMetadata({
    locale,
    title: location.name,
    description: getPublicEntityForLocation(location)?.metaDescription[asLocale(locale)] ?? location.name,
    path: `/locations/${location.slug}`,
    image: location.image,
    index: false,
  });
}

export default async function LocationPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const location = locations.find((l) => l.slug === slug);
  if (!location) notFound();
  const place = getPublicEntityForLocation(location);
  const language = asLocale(locale);

  return (
    <PaywallGuard>
      <Suspense fallback={<LocationSkeleton />}>
        <LocationExperience
          key={location.id + language}
          location={location}
          intro={location.shortDescriptionLocalized[language]}
          details={place ? publicEntityPath(place) : "/map"}
          hasStory={Boolean(getLocationStory(location.id)?.readingText[language])}
        />
      </Suspense>
    </PaywallGuard>
  );
}
