import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CityWalkStories Leiden",
    short_name: "CityWalkStories",
    description: "Wandelroutes, lokale verhalen en GPS-ontdekking in Leiden.",
    start_url: "/nl",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#FAF9F5",
    theme_color: "#123630",
    categories: ["travel", "navigation", "education"],
    icons: [
      { src: "/brand/app-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/app-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/app-icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
