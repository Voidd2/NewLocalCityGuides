// Bind every destination to a reviewed product. Website approval is a separate, per-account decision.
const products = new Map([
  ["t416619", ["getYourGuide", "L010"]],
  ["t856364", ["getYourGuide", "L041"]],
  ["t390018", ["getYourGuide", "kagerplassen"]],
  ["b13768", ["tiqets", "L010"]],
  ["b263387", ["tiqets", "L027"]],
]);
const languages = ["nl", "en", "de"];
function validProduct(link) {
  const match = products.get(link?.product);
  if (!match || match[0] !== link.provider || match[1] !== link.targetId) return false;
  return languages.every((locale) => {
    const path =
      link.provider === "tiqets"
        ? "https://www.tiqets.com/" + locale + "/"
        : "https://www.getyourguide." + { nl: "nl/", de: "com/de-de/", en: "com/" }[locale] + "leiden-l1275/";
    const url = link.urls?.[locale];
    return (
      typeof url === "string" &&
      url.startsWith(path) &&
      /^[a-z0-9-]+\/$/.test(url.slice(path.length)) &&
      url.endsWith("-" + link.product + "/")
    );
  });
}

function dateOk(value) {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}

function accountOk(account, provider) {
  return (
    typeof account?.partnerId === "string" &&
    (provider === "tiqets" ? /^[a-zA-Z0-9_.-]{2,72}$/ : /^[A-Z0-9]{7}$/).test(account.partnerId)
  );
}

export function validateAffiliateConfig(config) {
  if (!Array.isArray(config?.links)) return ["links must be an array."];
  const errors = [];
  if (!["travel_agent", "standard", undefined].includes(config.getYourGuide?.linkMode))
    errors.push("Unknown GetYourGuide link format.");
  for (const name of ["getYourGuide", "tiqets"]) {
    const account = config[name];
    if (
      !account ||
      (account.partnerId !== null && !accountOk(account, name)) ||
      (account.websiteApprovedFor !== null && account.websiteApprovedFor !== account.partnerId)
    )
      errors.push(name + ": check partner ID and website approval.");
  }
  const seen = new Set();
  for (const link of config.links) {
    if (!validProduct(link))
      errors.push(
        "Only an exact activity URL in the right language and place is allowed. Omit partner_id and all query parameters.",
      );
    if (!["draft", "verified", "disabled"].includes(link?.status)) errors.push("Invalid status.");
    if (link?.status === "verified" && !dateOk(link.checkedAt)) errors.push("Verified product needs checkedAt.");
    if (seen.has(link?.product)) errors.push("Duplicate product.");
    seen.add(link?.product);
  }
  return errors;
}

export function resolveProduct(config, product, locale, placement) {
  if (!languages.includes(locale) || !Array.isArray(config?.links)) return null;
  const matches = config.links.filter((item) => item?.product === product);
  if (matches.length !== 1) return null;
  const link = matches[0];
  if (!validProduct(link) || link.status !== "verified" || !dateOk(link.checkedAt)) return null;
  const account = config[link.provider];
  const paid = accountOk(account, link.provider) && account.websiteApprovedFor === account.partnerId;
  const url = new URL(link.urls[locale]);
  const gyg = link.provider === "getYourGuide";
  if (paid) {
    url.searchParams.set(gyg ? "partner_id" : "partner", account.partnerId);
    // Only fixed campaign names, never a URL, coordinate, account or browser identifier.
    if (gyg) {
      // The website link builder adds both flags for a travel-agent account.
      if (account.linkMode === "travel_agent") {
        url.searchParams.set("utm_medium", "travel_agent");
        url.searchParams.set("travel_agent", "1");
      }
      const section = ["tickets", "planner", "route", "place", "story", "map", "sample", "home", "discover", "blog", "dashboard", "calendar"].includes(placement)
        ? placement
        : "tickets";
      url.searchParams.set("cmp", ["cws", section, product, locale].join("_"));
    }
  }
  return { href: url.href, sponsored: paid, provider: gyg ? "GetYourGuide" : "Tiqets" };
}

// Use the provider's single-activity frame. Never pass the current page URL or
// load the partner's site-wide script in the guide's authenticated page.
export function availabilityFrame(config, product, locale) {
  const merchant = resolveProduct(config, product, locale, "calendar");
  if (!merchant?.sponsored || merchant.provider !== "GetYourGuide") return null;
  const campaign = new URL(merchant.href).searchParams;
  const url = new URL("https://widget.getyourguide.com/default/availability.frame");
  url.search = new URLSearchParams({
    tour_id: product.slice(1),
    locale_code: { nl: "nl-NL", en: "en-US", de: "de-DE" }[locale],
    currency: "EUR",
    widget: "availability",
    variant: "vertical",
    partner_id: campaign.get("partner_id"),
    cmp: campaign.get("cmp"),
    website: "https://citywalkstories.com",
  }).toString();
  return url.href;
}
