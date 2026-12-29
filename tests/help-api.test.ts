import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ user: null as { hasPaid: boolean } | null, sessionFails: false }));

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => ({ value: "token" }) }) }));
vi.mock("@/lib/auth-server", () => ({
  SESSION_COOKIE: "cws_session",
  getUserFromSession: async () => {
    if (state.sessionFails) throw new Error("auth_database_unavailable");
    return state.user;
  },
}));

import { POST } from "../src/app/api/help/route";

const valid = {
  name: "Visitor", email: "Visitor@Example.test", days: "15-17 October", adults: "2", children: "0",
  groupSize: "2", interest: "musea", message: "", website: "", locale: "de",
};
const send = (body: unknown) => POST(new Request("https://example.test/api/help", {
  method: "POST", body: typeof body === "string" ? body : JSON.stringify(body),
}));
const webhook = vi.fn<typeof fetch>();

beforeEach(() => {
  state.user = { hasPaid: true };
  state.sessionFails = false;
  webhook.mockReset().mockResolvedValue(new Response(null, { status: 200 }));
  vi.stubGlobal("fetch", webhook);
  vi.stubEnv("HELP_WEBHOOK_URL", "https://inbox.example.test/help");
  vi.stubEnv("HELP_WEBHOOK_TOKEN", "secret");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe("personal help requests", () => {
  it("delivers a paying visitor's request to the private inbox", async () => {
    expect((await send(valid)).status).toBe(200);
    const [url, init] = webhook.mock.calls[0];
    expect(url).toBe("https://inbox.example.test/help");
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer secret");
    expect(JSON.parse(String(init?.body))).toMatchObject({ type: "personal-help-request", email: "visitor@example.test", days: "15-17 October", locale: "de" });
  });

  it("never reports success when the request was not delivered", async () => {
    webhook.mockResolvedValueOnce(new Response(null, { status: 500 }));
    expect((await send(valid)).status).toBe(502);
    webhook.mockRejectedValueOnce(new Error("offline"));
    expect((await send(valid)).status).toBe(502);
    vi.stubEnv("HELP_WEBHOOK_URL", "");
    expect((await send(valid)).status).toBe(503);
  });

  it("requires a paid session", async () => {
    state.user = null;
    expect((await send(valid)).status).toBe(403);
    state.user = { hasPaid: false };
    expect((await send(valid)).status).toBe(403);
    state.sessionFails = true;
    expect((await send(valid)).status).toBe(503);
    expect(webhook).not.toHaveBeenCalled();
  });

  it("rejects malformed, incomplete and oversized input", async () => {
    for (const body of ["{", "null", "[]", { ...valid, name: " " }, { ...valid, email: "nope" }, { ...valid, days: 5 }, { ...valid, message: "x".repeat(4_001) }]) {
      expect((await send(body)).status).toBe(400);
    }
    expect((await send({ ...valid, message: "x".repeat(20_001) })).status).toBe(413);
    expect(webhook).not.toHaveBeenCalled();
  });

  it("silently drops submissions that fill the hidden field", async () => {
    expect((await send({ ...valid, website: "https://spam.test" })).status).toBe(200);
    expect(webhook).not.toHaveBeenCalled();
  });
});
