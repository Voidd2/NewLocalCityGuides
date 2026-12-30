import { setRequestLocale } from "next-intl/server";
import { MyRoutesList } from "@/components/my-routes/MyRoutesList";
import { ProtectedGuide } from "@/components/guide/ProtectedGuide";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return createPageMetadata(locale, "myRoutes", "/my-routes", { index: false });
}

export default async function MyRoutesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <ProtectedGuide>
        <MyRoutesList />
      </ProtectedGuide>
    </>
  );
}
