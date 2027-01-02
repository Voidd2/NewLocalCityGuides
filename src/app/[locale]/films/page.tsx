import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { asLocale, createDynamicMetadata } from "@/lib/seo";
import { requireSession } from "@/lib/session-server";
import { guideAvailable } from "@/lib/beta";
import { locations } from "@/data/locations";
import { canWatchFilm, isLocationVideoPublished } from "@/data/video-status";
import { FilmLibrary } from "@/components/location/FilmLibrary";
import { PaywallGuard } from "@/components/auth/PaywallGuard";
import { DashboardBack } from "@/components/guide/MemberNavigation";
import { filmCopy } from "@/components/location/film-copy";
import { guideCopy } from "@/components/location/guide-copy";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ film?: string | string[] }> };

export async function generateMetadata({ params }: Props) {
  const locale = asLocale((await params).locale);
  const t = filmCopy[locale];
  return createDynamicMetadata({ locale, title: t.title, description: t.note, path: "/films", index: false });
}

export default async function FilmsPage({ params, searchParams }: Props) {
  const locale = asLocale((await params).locale);
  setRequestLocale(locale);
  if (!isLocationVideoPublished("WELCOME")) notFound();
  const { film } = await searchParams;
  const id = typeof film === "string" && isLocationVideoPublished(film) ? film : "WELCOME";
  const member = await requireSession();
  if (member instanceof Response) {
    if (member.status === 401) {
      const next = id === "WELCOME" ? "/films" : "/films?film=" + id;
      return redirect({ href: { pathname: "/login", query: { next } }, locale });
    }
    return <p className="walk-wrap py-12" role="alert">{guideCopy[locale].service}</p>;
  }
  const hasGuide = guideAvailable(member.hasPaid);
  if (!hasGuide) return redirect({ href: "/trial", locale });
  // Alphabetical browsing without sending guide content or the paid circuit.
  const films = locations.filter(place => isLocationVideoPublished(place.id) && canWatchFilm(place.id, hasGuide))
    .map(({ id, name, image }) => ({
      id,
      name: id === "L009" ? "Van der Werffpark" : name,
      thumbnail: image ?? "/images/leiden/koornbrug.webp",
    }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
  films.unshift({ id: "WELCOME", name: filmCopy[locale].welcome, thumbnail: "/images/leiden/herfst.jpg" });
  return <PaywallGuard>
    <div className="walk-wrap pt-4"><DashboardBack /></div>
    <FilmLibrary films={films} initial={id} key={id} />
  </PaywallGuard>;
}
