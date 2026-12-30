"use client";

import { useSyncExternalStore, type ComponentProps } from "react";
import { useAuth } from "@/lib/auth-context";

// Scope the last destination to this tab and account, never store GPS or payment details.
const storage = "cws:last-ticket";
function remember(id: string, owner = "") {
  try {
    if (id) sessionStorage.setItem(storage, JSON.stringify({ id, owner }));
    else sessionStorage.removeItem(storage);
    window.dispatchEvent(new Event(storage));
  } catch { /* The route is still available on the ticket itself. */ }
}
function read(owner: string): string | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storage) ?? "null");
    return saved?.owner === owner && typeof saved.id === "string" ? saved.id : null;
  } catch { return null; }
}
function subscribe(change: () => void) {
  window.addEventListener(storage, change);
  return () => window.removeEventListener(storage, change);
}
export function BookingLink({ place, ...props }: ComponentProps<"a"> & { place: string }) {
  const { user, isLoading } = useAuth();
  return <a {...props} onClick={() => { if (!isLoading) remember(place, user?.id); }} />;
}
export function useLastTicketPlace() {
  const { user, isLoading } = useAuth();
  const id = useSyncExternalStore(subscribe, () => isLoading ? null : read(user?.id ?? ""), () => null);
  return { id, clear: () => remember("") };
}
