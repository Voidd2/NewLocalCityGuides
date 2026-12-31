import { manageAccount } from "@/lib/session-server";

export async function POST(request: Request) {
  return manageAccount(request, "password");
}
