import { setRequestLocale } from "next-intl/server";
import { ActiviteitenPage } from "@/components/activiteiten/ActiviteitenPage";
import { asLocale, createPageMetadata } from "@/lib/seo";
import { catalogueOrder, ticketFor } from "@/data/affiliate-offers";
import { TicketCard } from "@/components/activiteiten/TicketShelf";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return createPageMetadata(locale, "activities", "/activiteiten", { image: "/images/leiden/koornbrug.webp" });
}

export default async function Activiteiten({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const offers = catalogueOrder.flatMap((id, index) => {
    const offer = ticketFor(id, asLocale(locale), "tickets");
    return offer ? [{ id: offer.id, kind: offer.kind, card: <TicketCard heading="h2" key={id} offer={offer} eager={index === 0} /> }] : [];
  });
  return <ActiviteitenPage offers={offers} />;
}
