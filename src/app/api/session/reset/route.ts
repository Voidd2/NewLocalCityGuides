import { completePasswordReset } from "@/lib/password-reset";

export async function POST(request: Request) {
  return completePasswordReset(request);
}
