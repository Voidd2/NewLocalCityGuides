import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { DashboardEntry } from "@/components/dashboard/DashboardEntry";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return createPageMetadata(locale, "dashboard", "/dashboard", { index: false });
}

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <Suspense><DashboardEntry /></Suspense>;
}
