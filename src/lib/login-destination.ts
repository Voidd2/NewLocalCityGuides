// Only allow internal guide pages. The localized router adds the current language.
export function loginDestination(next: string | null): string {
  const fallback = "/dashboard";
  if (!next || next.length > 256) return fallback;
  const target = next.replace(/^\/(nl|en|de)\//, "/");
  if (target === "/trial") return target;
  if (/^\/films(?:\?film=(?:WELCOME|L\d{3}))?$/.test(target)) return target;
  if (/^\/plan(?:\?start=[LS]\d{3})?$/.test(target)) return target;
  if (/^\/(?:map|ontdek|leiden|routes|locations|my-routes)(?:\/[a-zA-Z0-9_-]+)*$/.test(target)) return target;
  return fallback;
}
