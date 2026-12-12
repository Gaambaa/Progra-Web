import type { AuthSession, User } from '../User';

export interface IAuthService {
  login(email: string, password: string): Promise<AuthSession>;
  register(name: string, email: string, password: string): Promise<AuthSession>;
  // Devuelve null si el token ya no es válido
  me(token: string): Promise<User | null>;
}
