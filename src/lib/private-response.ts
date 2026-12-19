export const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Cross-Origin-Resource-Policy": "same-origin",
};

export function privateJson(body: unknown, status = 200) {
  return Response.json(body, { status, headers: privateHeaders });
}

export function sameOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  const origin = request.headers.get("origin");
  if (site && site !== "same-origin") return false;
  if (!origin) return true;
  try {
    const url = new URL(request.url);
    return origin === url.protocol + "//" + (request.headers.get("host") ?? url.host);
  } catch {
    return false;
  }
}

export function validCredentials(value: unknown, mode: "login" | "register") {
  if (!value || typeof value !== "object") return null;
  const { email, password, name } = value as Record<string, unknown>;
  if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return null;
  if (typeof password !== "string" || !password || password.length > 1024) return null;
  if (mode === "register" && (typeof name !== "string" || name.trim().length < 2 || name.length > 100 || password.length < 10)) return null;
  return { email: email.trim().toLowerCase(), password, name: typeof name === "string" ? name.trim() : "" };
}
