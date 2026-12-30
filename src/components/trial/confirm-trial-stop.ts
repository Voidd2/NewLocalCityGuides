type Confirmation = { id: string; conflict: boolean } | "session" | "uncertain";

// A lost response can mean the server already saved the visitor's one free stop.
// Check the account once before asking them to retry. Never repeat the POST here.
export async function confirmTrialStop(owner: string, id: string, stops: { id: string }[], signal: AbortSignal): Promise<Confirmation> {
  for (const submit of [true, false]) {
    if (signal.aborted) break;
    const request = new AbortController();
    const cancel = () => request.abort();
    signal.addEventListener("abort", cancel);
    const timeout = setTimeout(cancel, submit ? 12000 : 5000);
    try {
      const response = await fetch("/api/trial", {
        cache: "no-store", signal: request.signal,
        ...(submit && {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ owner, id }),
        }),
      });
      if (response.status === 401 || response.status === 403) return "session";
      if (!response.ok && !(submit && response.status === 409)) continue;
      const data = await response.json();
      if (!submit && data.owner !== owner) return "session";
      if (stops.some(stop => stop.id === data.unlockedId)) {
        return { id: data.unlockedId, conflict: data.unlockedId !== id };
      }
    } catch { /* The read after an interrupted submission can still succeed. */ }
    finally {
      clearTimeout(timeout);
      signal.removeEventListener("abort", cancel);
    }
  }
  return "uncertain";
}
