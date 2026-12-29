import { cookies } from "next/headers";
import { getUserFromSession, SESSION_COOKIE } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

const MAX_BODY_LENGTH = 20_000;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function reply(body: Record<string, unknown>, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  let user = null;
  try {
    user = await getUserFromSession((await cookies()).get(SESSION_COOKIE)?.value);
  } catch (error) {
    console.error("Help request session lookup failed", error);
    return reply({ error: "service_unavailable" }, 503);
  }
  if (!user?.hasPaid) return reply({ error: "access_required" }, 403);

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_LENGTH) return reply({ error: "too_large" }, 413);
  const rawBody = await request.text().catch(() => "");
  if (rawBody.length > MAX_BODY_LENGTH) return reply({ error: "too_large" }, 413);
  let body: Record<string, unknown> | null = null;
  try { body = JSON.parse(rawBody) as Record<string, unknown> | null; } catch { /* rejected as invalid_input below */ }

  const text = (key: string) => (typeof body?.[key] === "string" ? body[key].trim() : "");
  const requestData = {
    name: text("name"),
    email: text("email").toLowerCase(),
    days: text("days"),
    adults: text("adults"),
    children: text("children"),
    groupSize: text("groupSize"),
    interest: text("interest"),
    message: text("message"),
  };
  if (text("website")) return reply({ ok: true });
  if (
    !requestData.name || requestData.name.length > 80 ||
    requestData.email.length > 254 || !emailPattern.test(requestData.email) ||
    !requestData.days || requestData.days.length > 200 ||
    [requestData.adults, requestData.children, requestData.groupSize, requestData.interest].some((value) => value.length > 80) ||
    requestData.message.length > 4_000
  ) return reply({ error: "invalid_input" }, 400);

  const webhookUrl = process.env.HELP_WEBHOOK_URL;
  if (!webhookUrl) return reply({ error: "service_unavailable" }, 503);

  const locale = body?.locale === "en" || body?.locale === "de" ? body.locale : "nl";
  const requestId = crypto.randomUUID();
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.HELP_WEBHOOK_TOKEN ? { Authorization: `Bearer ${process.env.HELP_WEBHOOK_TOKEN}` } : {}),
    },
    body: JSON.stringify({
      type: "personal-help-request",
      requestId,
      submittedAt: new Date().toISOString(),
      locale,
      ...requestData,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(5_000),
  }).catch(() => null);

  if (!response?.ok) {
    console.error("help_webhook_failed", { requestId, status: response?.status ?? "network" });
    return reply({ error: "delivery_failed" }, 502);
  }
  return reply({ ok: true, requestId });
}
