import { after } from "next/server";
import { allowRequest, applyAction, newsletterAction } from "@/lib/newsletter";
import { syncMember } from "@/lib/newsletter-provider";
import { mailerLiteConfig, newsletterBody, newsletterContext, unavailable } from "@/lib/newsletter-server";
import { privateJson } from "@/lib/private-response";

// Opening a link never changes a preference. Legacy unsubscribe links continue to work.
export async function POST(request: Request) {
  const body = await newsletterBody(request);
  if (body instanceof Response) return body;
  const parsed = newsletterAction.safeParse(body);
  if (!parsed.success) return privateJson({ error: "invalid_input" }, 400);
  const action = parsed.data;
  try {
    const { db, secret, local } = await newsletterContext(request);
    if ("email" in action) {
      if (action.website) return privateJson({ ok: true });
      if (local && !action.email.endsWith(".invalid")) return privateJson({ error: "local_only" }, 400);
      const client = request.headers.get("cf-connecting-ip") || "unknown";
      if (!await allowRequest(db, secret, "unsubscribe:" + client)) return privateJson({ error: "rate_limit" }, 429);
    }
    const row = await applyAction(db, secret, action);
    if (!row && "token" in action) return privateJson({ error: "expired" }, 410);
    if (row?.sync_action === "remove") {
      const config = mailerLiteConfig();
      if (config) after(async () => { await syncMember(db, row, config); });
    }
    return privateJson({ ok: true });
  } catch { return unavailable(); }
}
