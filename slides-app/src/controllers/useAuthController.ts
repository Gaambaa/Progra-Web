import { useCallback, useEffect, useState } from 'react';
import type { AuthSession } from '../models/User';
import type { IAuthService } from '../models/ports/IAuthService';

const STORAGE_KEY = 'slides-session';

function loadSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export function useAuthController(authService: IAuthService) {
  // La sesión se guarda en localStorage para no pedir login al recargar
  const [session, setSession] = useState<AuthSession | null>(loadSession);

  const saveSession = (next: AuthSession) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSession(next);
  };

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }, []);

  // Comprueba que el token guardado siga siendo válido.
  // Si el servidor no responde, se conserva la sesión.
  const token = session?.token;
  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    authService
      .me(token)
      .then((user) => {
        if (!cancelled && user === null) logout();
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [authService, token, logout]);

  const login = async (email: string, password: string) => {
    saveSession(await authService.login(email, password));
  };

  const register = async (name: string, email: string, password: string) => {
    saveSession(await authService.register(name, email, password));
  };

  return { session, login, register, logout };
}
