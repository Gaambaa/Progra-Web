import { renderHook, act, waitFor } from '@testing-library/react';
import { useAuthController } from '../controllers/useAuthController';
import type { IAuthService } from '../models/ports/IAuthService';
import type { AuthSession, User } from '../models/User';

const user: User = { id: 'ana@test.com', email: 'ana@test.com', name: 'Ana' };
const session: AuthSession = { token: 'token-valido', user };

// Servicio falso: implementa la misma interfaz que HttpAuthService
function fakeAuthService(validToken = 'token-valido'): IAuthService {
  return {
    login: jest.fn(async (email: string, password: string) => {
      if (password !== 'clave-segura') throw new Error('Correo o contraseña incorrectos');
      return { token: validToken, user: { ...user, email } };
    }),
    register: jest.fn(async () => session),
    me: jest.fn(async (token: string) => (token === validToken ? user : null)),
  };
}

beforeEach(() => localStorage.clear());

describe('useAuthController', () => {
  test('login guarda la sesión y logout la borra', async () => {
    const { result } = renderHook(() => useAuthController(fakeAuthService()));
    expect(result.current.session).toBeNull();

    await act(() => result.current.login('ana@test.com', 'clave-segura'));
    expect(result.current.session?.token).toBe('token-valido');
    expect(localStorage.getItem('slides-session')).not.toBeNull();

    act(() => result.current.logout());
    expect(result.current.session).toBeNull();
    expect(localStorage.getItem('slides-session')).toBeNull();
  });

  test('un login fallido no crea sesión', async () => {
    const { result } = renderHook(() => useAuthController(fakeAuthService()));

    await expect(
      act(() => result.current.login('ana@test.com', 'incorrecta')),
    ).rejects.toThrow('Correo o contraseña incorrectos');
    expect(result.current.session).toBeNull();
  });

  test('recupera la sesión guardada si el token sigue siendo válido', async () => {
    localStorage.setItem('slides-session', JSON.stringify(session));
    const service = fakeAuthService();
    const { result } = renderHook(() => useAuthController(service));

    expect(result.current.session?.user.name).toBe('Ana');
    await waitFor(() => expect(service.me).toHaveBeenCalledWith('token-valido'));
    expect(result.current.session).not.toBeNull();
  });

  test('cierra la sesión guardada si el token ya no es válido', async () => {
    localStorage.setItem('slides-session', JSON.stringify({ ...session, token: 'vencido' }));
    const { result } = renderHook(() => useAuthController(fakeAuthService()));

    await waitFor(() => expect(result.current.session).toBeNull());
  });
});
