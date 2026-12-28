import { cookies } from "next/headers";
import { authError, authHeaders, readAuthRequest } from "@/lib/auth-request";
import { createSession, sessionCookie, verifyCredentials } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const input = await readAuthRequest(request, "login", ["email", "password"]);
  if ("rejected" in input) return input.rejected;
  try {
    const user = await verifyCredentials(input.values.email, input.values.password);
    if (!user) return authError("invalid_credentials", 401);
    const token = await createSession(user.id);
    (await cookies()).set(sessionCookie(token));
    return Response.json({ user: { email: user.email, name: user.name, hasPaid: user.hasPaid, city: "leiden" } }, { headers: authHeaders });
  } catch (error) {
    console.error("Authentication request failed", error);
    return authError("service_unavailable", 503);
  }
}
