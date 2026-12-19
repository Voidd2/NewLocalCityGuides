import { authenticate } from "@/lib/session-server";

export async function POST(request: Request) {
  return authenticate(request, "register");
}
