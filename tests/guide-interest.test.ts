import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DELETE, GET, POST } from "../src/app/api/guide-interest/route";
import { formatGuidePrice } from "../src/lib/product";
import { privateJson } from "../src/lib/private-response";

const mocks = vi.hoisted(() => ({ requireSession: vi.fn(), database: vi.fn() }));
vi.mock("@/lib/session-server", () => ({ requireSession: mocks.requireSession }));
vi.mock("@/lib/auth-server", () => ({ database: mocks.database }));
vi.mock("@/lib/private-response", () => import("../src/lib/private-response"));

const user = { id: "walker", email: "walker@example.invalid", hasPaid: false };
const choice = { owner: user.id, locale: "en", notify: true };
const owner = { owner: user.id };
const origin = "https://local.test";
function request(data: unknown, method = "POST", from = origin) {
  return new Request(origin + "/api/guide-interest", {
    method, headers: { "content-type": "application/json", origin: from }, body: JSON.stringify(data),
  });
}

describe("one-off guide launch notification", () => {
  let db: DatabaseSync;
  beforeEach(() => {
    db = new DatabaseSync(":memory:");
    db.exec(readFileSync("scripts/contact.sql", "utf8"));
    mocks.requireSession.mockResolvedValue(user);
    mocks.database.mockResolvedValue({
      prepare(sql: string) {
        const statement = db.prepare(sql);
        return {
          bind(...args: (number | string)[]) {
            return { run: () => statement.run(...args), first: () => statement.get(...args) ?? null };
          },
        };
      },
    });
  });
  afterEach(() => { db.close(); vi.useRealTimers(); vi.clearAllMocks(); });

  it("uses only the account email and saves a single private, reversible request", async () => {
    expect(await (await GET()).json()).toEqual({ ...owner, notify: false });
    for (const locale of ["en", "nl"]) {
      const response = await POST(request({ ...choice, locale }));
      expect(response.headers.get("cache-control")).toBe("private, no-store");
      expect(await response.json()).toEqual({ ...owner, notify: true });
    }
    expect(db.prepare("SELECT * FROM contact_messages").all()).toEqual([{
      id: "guide-interest:walker", email: user.email, locale: "en", received_at: expect.any(Number),
      message: expect.stringContaining(formatGuidePrice("nl")),
    }]);
    mocks.requireSession.mockResolvedValue({ ...user, id: "other", email: "other@example.invalid" });
    expect(await (await GET()).json()).toEqual({ owner: "other", notify: false });
    expect((await DELETE(request(owner, "DELETE"))).status).toBe(403);
    expect((await POST(request(choice))).status).toBe(403);
    mocks.requireSession.mockResolvedValue(user);
    expect(await (await GET()).json()).toEqual({ ...owner, notify: true });
    for (let i = 0; i < 2; i++) {
      expect(await (await DELETE(request(owner, "DELETE"))).json()).toEqual({ ...owner, notify: false });
    }
    expect(db.prepare("SELECT * FROM contact_messages").all()).toEqual([]);
  });

  it("expires with contact retention and only renews on a new explicit request", async () => {
    vi.useFakeTimers();
    const now = Date.now();
    await POST(request(choice));
    vi.setSystemTime(now + 83 * 86_400_000);
    await POST(request(choice));
    vi.setSystemTime(now + 84 * 86_400_000);
    expect(await (await GET()).json()).toEqual({ ...owner, notify: false });
    await POST(request({ ...choice, locale: "de" }));
    expect(await (await GET()).json()).toEqual({ ...owner, notify: true });
    expect(db.prepare("SELECT locale FROM contact_messages").all()).toEqual([{ locale: "de" }]);
  });

  it("requires a session, an explicit choice and a trial account", async () => {
    for (const body of [owner, { ...choice, notify: false }, { ...choice, notify: 1 },
      { ...choice, email: user.email }, { ...choice, locale: "fr" }, { ...choice, price: 1 }]) {
      expect((await POST(request(body))).status).toBe(400);
    }
    expect((await POST(request(choice, "POST", "https://other.test"))).status).toBe(403);
    expect((await DELETE(request(owner, "DELETE", "https://other.test"))).status).toBe(403);
    mocks.requireSession.mockResolvedValue({ ...user, hasPaid: true });
    expect((await POST(request(choice))).status).toBe(403);
    mocks.requireSession.mockResolvedValue(privateJson({ error: "login_required" }, 401));
    expect((await POST(request(choice))).status).toBe(401);
    expect((await DELETE(request(owner, "DELETE"))).status).toBe(401);
    expect((await GET()).status).toBe(401);
    expect(mocks.database).not.toHaveBeenCalled();
  });

  it("never confirms a change if storage fails", async () => {
    mocks.database.mockRejectedValue(new Error("offline"));
    expect((await GET()).status).toBe(503);
    expect((await POST(request(choice))).status).toBe(503);
    expect((await DELETE(request(owner, "DELETE"))).status).toBe(503);
  });
});
