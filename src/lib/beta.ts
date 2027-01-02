// One build setting for the public copy and server-side access decision.
// The flag is not an entitlement. The caller must first verify the session.
export const betaEnabled = process.env.NEXT_PUBLIC_CWS_BETA === "1";

export function guideAvailable(hasPaid: boolean, beta = betaEnabled): boolean {
  return hasPaid === true || beta === true;
}

// Only accept temporary access from the session response. A stale public
// bundle with the flag enabled cannot promote a trial session on its own.
export function sessionGuide(user: { hasPaid: boolean; betaAccess?: boolean } | null) {
  return !!user && guideAvailable(user.hasPaid, user.betaAccess === true);
}
