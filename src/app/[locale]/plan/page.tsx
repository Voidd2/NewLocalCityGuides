import { ProtectedGuide } from "@/components/guide/ProtectedGuide";
import { GuideGate } from "@/components/guide/GuideGate";
import { setRequestLocale } from "next-intl/server";
import { asLocale, createDynamicMetadata } from "@/lib/seo";
import { WalkPlanner } from "@/components/planner/WalkPlanner";
import { plannerCopy } from "@/components/planner/copy";

type PageProps = { params: Promise<{ locale: string }>; searchParams: Promise<{ start?: string | string[] }> };
export async function generateMetadata({ params }: PageProps) {
  const locale = asLocale((await params).locale);
  const t = plannerCopy[locale];
  return createDynamicMetadata({
    locale,
    title: t.title,
    description: t.intro,
    path: "/plan",
    image: "/images/leiden/koornbrug.webp",
    index: false,
  });
}
export default async function PlannerPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { start } = await searchParams;
  const id = typeof start === "string" && /^[LS]\d{3}$/.test(start) ? start : "L023";
  return (
    <ProtectedGuide fallback={<GuideGate start={id} />}>
      <WalkPlanner key={id} initial={id} />
    </ProtectedGuide>
  );
}
