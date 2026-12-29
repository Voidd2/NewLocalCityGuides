import { setRequestLocale } from "next-intl/server";
import { CustomRouteBuilder } from "@/components/custom-route/CustomRouteBuilder";
import { ProtectedGuide } from "@/components/guide/ProtectedGuide";
import { createPageMetadata } from "@/lib/seo";
import { locations } from "@/data/locations";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return createPageMetadata(locale, "customRoute", "/routes/custom", { index: false });
}

export default async function CustomRoutePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ stops?: string | string[]; name?: string | string[] }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);
  const knownIds = new Set(locations.map((location) => location.id));
  // The catalogue bounds the route. Keep every distinct valid stop sent by the builder.
  const initialStops = [...new Set((typeof query.stops === "string" ? query.stops : "")
    .split(",").filter((id) => knownIds.has(id)))];
  // Match the editor and guideProgress limit without splitting a final emoji.
  const initialName = (typeof query.name === "string" ? query.name : "")
    .trim().slice(0, 160).replace(/[\uD800-\uDBFF]$/, "").trimEnd();

  return (
    <>
      <ProtectedGuide>
        <CustomRouteBuilder key={JSON.stringify([initialStops, initialName])} initialStops={initialStops} initialName={initialName} />
      </ProtectedGuide>
    </>
  );
}
