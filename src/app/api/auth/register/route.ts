import { cookies } from "next/headers";
import { authError, authHeaders, readAuthRequest } from "@/lib/auth-request";
import { createSession, createUser, sessionCookie } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const input = await readAuthRequest(request, "register", ["email", "password", "name"]);
  if ("rejected" in input) return input.rejected;
  try {
    const user = await createUser(input.values);
    const token = await createSession(user.id);
    (await cookies()).set(sessionCookie(token));
    return Response.json({ user: { email: user.email, name: user.name, hasPaid: user.hasPaid, city: "leiden" } }, { status: 201, headers: authHeaders });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "email_exists") return authError(message, 409);
    if (message === "invalid_input") return authError(message, 400);
    console.error("Registration request failed", error);
    return authError("service_unavailable", 503);
  }
}
