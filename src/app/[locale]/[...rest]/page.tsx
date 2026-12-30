import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Unknown paths would otherwise skip the locale layout and show the Dutch global 404.
export default function UnknownPage() {
  notFound();
}
