import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import photoSizes from "./src/data/photo-sizes.json";

if (process.env.NODE_ENV === "development") {
  // OpenNext reads this when the first server handler requests its bindings.
  process.env.NEXT_DEV_WRANGLER_ENV ??= "local";
}

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  devIndicators: false,
  experimental: {
    globalNotFound: true,
    useOffline: true,
  },
  images: {
    ...photoSizes,
    loader: "custom",
    loaderFile: "./src/lib/photo-loader.ts",
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "base-uri 'self'; frame-ancestors 'none'; form-action 'self'; object-src 'none'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
