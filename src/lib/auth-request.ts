import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";

const MAX_BODY_LENGTH = 4_096;

export const authHeaders = { "Cache-Control": "private, no-store" };

export function authError(error: string, status: number, headers: Record<string, string> = {}) {
  return Response.json({ error }, { status, headers: { ...authHeaders, ...headers } });
}

/** Browsers always send this header themselves; non-browser clients cannot be used for CSRF. */
function isCrossSite(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  return site === "cross-site" || site === "same-site";
}

async function isRateLimited(request: Request, action: string) {
  const ip = request.headers.get("cf-connecting-ip");
  if (!ip) return false;
  try {
    const { env } = await getCloudflareContext({ async: true });
    if (!env.CWS_AUTH_RATE_LIMIT) return false;
    return !(await env.CWS_AUTH_RATE_LIMIT.limit({ key: `${action}:${ip}` })).success;
  } catch (error) {
    // A limiter outage must not lock every visitor out of their account.
    console.error("Authentication rate limiter failed", error);
    return false;
  }
}

/** Returns the requested string fields, or the response that rejects the request. */
export async function readAuthRequest<Field extends string>(
  request: Request,
  action: string,
  fields: readonly Field[],
): Promise<{ values: Record<Field, string> } | { rejected: Response }> {
  if (isCrossSite(request)) return { rejected: authError("forbidden", 403) };
  if (await isRateLimited(request, action)) return { rejected: authError("rate_limited", 429, { "Retry-After": "60" }) };

  const invalid = { rejected: authError("invalid_input", 400) };
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_LENGTH) return invalid;
  const text = await request.text().catch(() => "");
  if (text.length > MAX_BODY_LENGTH) return invalid;

  let body: unknown;
  try { body = JSON.parse(text); } catch { return invalid; }
  if (typeof body !== "object" || body === null) return invalid;

  const values = {} as Record<Field, string>;
  for (const field of fields) {
    const value = (body as Record<string, unknown>)[field];
    if (typeof value !== "string" || !value) return invalid;
    values[field] = value;
  }
  return { values };
}
