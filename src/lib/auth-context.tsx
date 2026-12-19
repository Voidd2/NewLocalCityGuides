"use client";

import { createContext, useContext, useEffect, useState, useCallback, useRef, type ReactNode } from "react";
import { setRouteAccount } from "./saved-routes";

interface User {
  id: string;
  progressEnabled: boolean;
  email: string;
  name: string;
  hasPaid: boolean;
  city: string;
}

interface AuthContextValue {
  user: User | null;
  isLoggedIn: boolean;
  hasPaid: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ user?: User; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ user?: User; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const generation = useRef(0);
  const channel = useRef<BroadcastChannel | null>(null);
  const applyUser = useCallback((current: User | null) => {
    setRouteAccount(current?.hasPaid ? { owner: current.id, sync: current.progressEnabled } : null);
    setUser(current);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadSession() {
      const request = ++generation.current;
      try {
        const response = await fetch("/api/auth/status", { cache: "no-store", credentials: "same-origin", signal: AbortSignal.timeout(10000) });
        const status = response.ok ? await response.json() as { user?: User | null } : null;
        if (active && request === generation.current) applyUser(status?.user ?? null);
      } catch {
        if (active && request === generation.current) applyUser(null);
      }
    }
    if (typeof BroadcastChannel !== "undefined") {
      channel.current = new BroadcastChannel("cws-session");
      channel.current.onmessage = loadSession;
    }
    window.addEventListener("online", loadSession);
    window.addEventListener("focus", loadSession);
    void loadSession();
    return () => {
      active = false;
      channel.current?.close();
      window.removeEventListener("online", loadSession);
      window.removeEventListener("focus", loadSession);
    };
  }, [applyUser]);

  const authenticate = useCallback(async (path: string, payload: Record<string, string>) => {
    try {
      const response = await fetch(path, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({})) as { user?: User; error?: string };
      if (!response.ok || !result.user) return { error: result.error ?? "request_failed" };
      generation.current++;
      applyUser(result.user);
      channel.current?.postMessage("refresh");
      return { user: result.user };
    } catch {
      return { error: "request_failed" };
    }
  }, [applyUser]);

  const login = useCallback((email: string, password: string) => authenticate("/api/auth/login", { email, password }), [authenticate]);
  const register = useCallback((name: string, email: string, password: string) => authenticate("/api/auth/register", { name, email, password }), [authenticate]);

  const logout = useCallback(() => {
    generation.current++;
    applyUser(null);
    void fetch("/api/auth/logout", { method: "POST", credentials: "same-origin", keepalive: true })
      .then(() => channel.current?.postMessage("refresh")).catch(() => {});
  }, [applyUser]);

  return (
    <AuthContext.Provider value={{
      user,
      isLoggedIn: !!user,
      hasPaid: user?.hasPaid ?? false,
      isLoading,
      login,
      register,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
