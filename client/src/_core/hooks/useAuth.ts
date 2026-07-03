/**
 * useAuth - versão simplificada para ambiente local sem OAuth externo.
 * O usuário "Admin Local" é criado automaticamente via /api/oauth/dev-login.
 * Em produção, substituir pela integração OAuth real.
 */
import { useCallback, useEffect, useMemo, useState } from "react";

type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  openId: string;
};

type UseAuthOptions = {
  redirectOnUnauthenticated?: boolean;
  redirectPath?: string;
};

// Estado global simples para evitar múltiplas requisições
let cachedUser: AuthUser | null | undefined = undefined;
let listeners: Array<() => void> = [];

async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await fetch("/api/trpc/auth.me?batch=1&input=%7B%220%22%3A%7B%22json%22%3Anull%7D%7D", {
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = await res.json();
    const user = data?.[0]?.result?.data?.json;
    if (!user) return null;
    return user as AuthUser;
  } catch {
    return null;
  }
}

function notifyListeners() {
  listeners.forEach(fn => fn());
}

export function useAuth(options?: UseAuthOptions) {
  const { redirectOnUnauthenticated = false, redirectPath = "/api/oauth/dev-login" } =
    options ?? {};

  const [, forceUpdate] = useState(0);
  const [loading, setLoading] = useState(cachedUser === undefined);

  useEffect(() => {
    const listener = () => forceUpdate(n => n + 1);
    listeners.push(listener);

    // Se ainda não buscou, busca agora
    if (cachedUser === undefined) {
      setLoading(true);
      fetchCurrentUser().then(user => {
        cachedUser = user;
        setLoading(false);
        notifyListeners();
      });
    }

    return () => {
      listeners = listeners.filter(l => l !== listener);
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/trpc/auth.logout", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ "0": { json: null } }),
      });
    } catch {
      // ignore
    }
    cachedUser = null;
    notifyListeners();
    window.location.href = "/";
  }, []);

  const state = useMemo(() => ({
    user: cachedUser ?? null,
    loading,
    error: null,
    isAuthenticated: Boolean(cachedUser),
  }), [loading]);

  useEffect(() => {
    if (!redirectOnUnauthenticated) return;
    if (loading) return;
    if (state.user) return;
    if (typeof window === "undefined") return;
    window.location.href = redirectPath;
  }, [redirectOnUnauthenticated, redirectPath, loading, state.user]);

  return {
    ...state,
    refresh: () => {
      cachedUser = undefined;
      fetchCurrentUser().then(user => {
        cachedUser = user;
        notifyListeners();
      });
    },
    logout,
  };
}
