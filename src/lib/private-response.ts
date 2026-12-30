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

// Check the stream itself: Content-Length can be missing or reflect compressed data.
export async function readPrivateJson(request: Request, maxBytes = 8192): Promise<unknown> {
  const limit = Math.min(8192, maxBytes);
  if (!sameOrigin(request)) return privateJson({ error: "forbidden" }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return privateJson({ error: "invalid_input" }, 415);
  }
  if (Number(request.headers.get("content-length")) > limit) return privateJson({ error: "invalid_input" }, 413);
  if (!request.body || request.bodyUsed || request.body.locked) return privateJson({ error: "invalid_input" }, 400);
  const reader = request.body.getReader();
  const buffer = new Uint8Array(limit);
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.byteLength > limit) {
        void reader.cancel().catch(() => {});
        return privateJson({ error: "invalid_input" }, 413);
      }
      buffer.set(value, length);
      length += value.byteLength;
    }
    const text = new TextDecoder("utf-8", { fatal: true }).decode(buffer.subarray(0, length));
    return JSON.parse(text) as unknown;
  } catch {
    return privateJson({ error: "invalid_input" }, 400);
  } finally {
    reader.releaseLock();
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
