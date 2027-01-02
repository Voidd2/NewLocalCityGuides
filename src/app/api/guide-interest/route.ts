import { z } from "zod";
import { database } from "@/lib/auth-server";
import { privateJson, readPrivateJson } from "@/lib/private-response";
import { requireSession } from "@/lib/session-server";
import { locales } from "../../../i18n/config";
import { formatGuidePrice } from "../../../lib/product";
import { guideAvailable } from "../../../lib/beta";

export const dynamic = "force-dynamic";

const withdraw = z.strictObject({ owner: z.string().min(1) });
const subscribe = withdraw.extend({ locale: z.enum(locales), notify: z.literal(true) });
// The daily contact cleanup in worker.mjs starts at 89 days.
const lifetime = 84 * 86_400_000;
const requestId = (owner: string) => `guide-interest:${owner}`;

export async function GET() {
  const member = await requireSession();
  if (member instanceof Response) return member;
  try {
    const db = await database();
    const found = await db.prepare("SELECT 1 FROM contact_messages WHERE id = ? AND received_at > ?")
      .bind(requestId(member.id), Date.now() - lifetime).first();
    return privateJson({ owner: member.id, notify: !!found });
  } catch {
    return privateJson({ error: "unavailable" }, 503);
  }
}

async function update(request: Request, notify: boolean) {
  const body = await readPrivateJson(request, 512);
  if (body instanceof Response) return body;
  const member = await requireSession();
  if (member instanceof Response) return member;
  const parsed = (notify ? subscribe : withdraw).safeParse(body);
  if (!parsed.success) return privateJson({ error: "invalid_input" }, 400);
  if (parsed.data.owner !== member.id) return privateJson({ error: "account_changed" }, 403);
  if (notify && guideAvailable(member.hasPaid)) return privateJson({ error: "already_active" }, 403);

  const id = requestId(member.id);
  try {
    const db = await database();
    if ("locale" in parsed.data) {
      // Only a one-off contact request. Retries cannot extend its lifetime.
      const message = `Mail mij één keer als de verkoop van de Leidse stadsgids voor ${formatGuidePrice("nl")} per persoon binnen 12 weken start. Geen nieuwsbrief.`;
      const now = Date.now();
      await db.prepare(`INSERT INTO contact_messages(id,email,locale,message,received_at) VALUES (?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET email=excluded.email, locale=excluded.locale,
          message=excluded.message, received_at=excluded.received_at WHERE received_at <= ?`)
        .bind(id, member.email, parsed.data.locale, message, now, now - lifetime).run();
    } else {
      await db.prepare("DELETE FROM contact_messages WHERE id = ?").bind(id).run();
    }
    return privateJson({ owner: member.id, notify });
  } catch {
    return privateJson({ error: "unavailable" }, 503);
  }
}

export function POST(request: Request) {
  return update(request, true);
}

export function DELETE(request: Request) {
  return update(request, false);
}
