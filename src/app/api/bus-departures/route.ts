import { busDepartures } from "@/lib/bus-feed";

export function GET(request: Request) {
  return busDepartures(request);
}
