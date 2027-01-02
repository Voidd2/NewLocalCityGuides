import { requestPasswordReset } from "@/lib/password-reset";

export async function POST(request: Request) {
  return requestPasswordReset(request);
}
