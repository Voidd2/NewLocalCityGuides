import { applyAction, newsletterAction } from "@/lib/newsletter";
import { syncMember } from "@/lib/newsletter-provider";
import { mailerLiteConfig, newsletterBody, newsletterContext, unavailable } from "@/lib/newsletter-server";
import { privateJson } from "@/lib/private-response";

// Never act on a GET. Email scanners may visit links automatically.
export async function POST(request: Request) {
  const body = await newsletterBody(request);
  if (body instanceof Response) return body;
  const parsed = newsletterAction.safeParse(body);
  if (!parsed.success) return privateJson({ error: "invalid_input" }, 400);
  try {
    const { db } = await newsletterContext(request);
    const row = await applyAction(db, parsed.data);
    if (!row) return privateJson({ error: "expired" }, 410);
    const synced = await syncMember(db, row, mailerLiteConfig());
    return privateJson({ ok: true, pending: !synced }, synced ? 200 : 202);
  } catch { return unavailable(); }
}
