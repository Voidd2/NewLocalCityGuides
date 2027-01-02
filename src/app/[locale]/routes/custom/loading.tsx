import { RoutesSkeleton } from "@/components/ui/PageSkeletons";

// Only the custom builder needs a loading boundary. Keep public routes
// readable in the first HTML response, before any client scripts run.
export default function Loading() {
  return <RoutesSkeleton />;
}
