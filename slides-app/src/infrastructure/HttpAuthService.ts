import type { AuthSession, User } from '../models/User';
import type { IAuthService } from '../models/ports/IAuthService';

export class HttpAuthService implements IAuthService {

    private readonly apiUrl = '/api/auth';

    async login(email: string, password: string): Promise<AuthSession> {
        return this.post('/login', { email, password });
    }

    async register(name: string, email: string, password: string): Promise<AuthSession> {
        return this.post('/register', { name, email, password });
    }

    async me(token: string): Promise<User | null> {
        const response = await fetch(`${this.apiUrl}/me`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (response.status === 401) {
            return null;
        }

        if (!response.ok) {
            throw new Error('No se pudo verificar la sesión');
        }

        return response.json();
    }

    // Envía el formulario y usa el mensaje de error del backend si lo hay
    private async post(path: string, body: object): Promise<AuthSession> {
        const response = await fetch(`${this.apiUrl}${path}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error(data?.error ?? 'No se pudo conectar con el servidor');
        }

        return data;
    }
}
