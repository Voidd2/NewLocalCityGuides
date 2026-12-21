export type GuideFeature = "map" | "plan" | "routes" | "guide";

// Only remap known entry points. Never use a query parameter as a redirect.
export function memberDestination(href: string, paid: boolean): { href: string; feature?: GuideFeature } {
  const path = href.split(/[?#]/, 1)[0];
  if (!paid && (path === "/my-routes" || path.startsWith("/my-routes/") || path === "/routes/custom")) {
    return { href: "/pricing", feature: "routes" };
  }
  switch (path) {
    case "/": return { href: "/dashboard" };
    case "/leiden":
    case "/leiden/things-to-do":
    case "/leiden/places": return { href: "/ontdek" };
    case "/pricing": return paid ? { href: "/account" } : { href: "/pricing", feature: "guide" };
    case "/city-guide-leiden":
    case "/plan": return paid ? { href: path === "/plan" ? href : "/plan" } : { href: "/pricing", feature: "plan" };
    case "/leiden-tours":
    case "/routes": return paid ? { href: "/routes" } : { href: "/pricing", feature: "routes" };
    case "/map": return paid ? { href } : { href: "/pricing", feature: "map" };
    case "/trial": return { href: paid ? "/films" : "/trial" };
    default: return { href };
  }
}
