import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import { requireGuideAccess } from "./session-server";

/** Recheck the current D1 session and guide grant on every page request. */
export const hasGuideAccess = cache(async function hasGuideAccess(): Promise<boolean> {
  // Keep the prerender boundary outside the API guard's error handler.
  await connection();
  return (await requireGuideAccess()) === null;
});
