import { type ReactNode, Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { locales } from "@/i18n/config";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/source-serif-4/wght-italic.css";
import "../globals.css";
import "../walk.css";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { AuthProvider } from "@/lib/auth-context";
import { Footer } from "@/components/layout/Footer";
import { createPageMetadata, SITE_URL } from "@/lib/seo";
import { OfflineBanner } from "@/components/pwa/OfflineBanner";
import { ServiceWorkerRegistrar } from "@/components/pwa/ServiceWorkerRegistrar";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#123630",
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const base = createPageMetadata(locale, "home");
  return {
    ...base,
    metadataBase: new URL(SITE_URL),
    verification: process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : undefined,
    title: {
      default: `${String(base.title)} | CityWalkStories`,
      template: "%s | CityWalkStories",
    },
    applicationName: "CityWalkStories",
    creator: "CityWalkStories",
    publisher: "CityWalkStories",
    keywords: [
      "Leiden",
      "city guide Leiden",
      "self-guided tour Leiden",
      "stadstour Leiden",
      "Stadtführung Leiden",
      "walking route Leiden",
      "Leiden museums",
      "Leiden hidden gems",
    ],
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as typeof routing.locales[number])) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <head>
        <link rel="alternate" type="application/rss+xml" title="CityWalkStories Blog" href="/feed.xml" />
      </head>
      <body className="flex min-h-screen flex-col bg-navy-900 pb-16 md:pb-0">
        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
            <ServiceWorkerRegistrar />
            <OfflineBanner />
            <Suspense><Header /></Suspense>
            <main className="site-content flex-1 bg-warm-50" id="main">{children}</main>
            <Footer />
            <BottomNav />
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
