import { useState } from 'react';
import type { FormEvent } from 'react';

interface LoginViewProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (name: string, email: string, password: string) => Promise<void>;
}

export default function LoginView({ onLogin, onRegister }: LoginViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isRegister) await onRegister(name.trim(), email.trim(), password);
      else await onLogin(email.trim(), password);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No se pudo iniciar sesión.');
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register');
    setError(null);
  };

  return (
    <div className="slides-app slides-auth">
      <form className="slides-auth-card" onSubmit={handleSubmit}>
        <strong className="slides-auth-brand">Slides App</strong>
        <h1>{isRegister ? 'Crear cuenta' : 'Iniciar sesión'}</h1>

        {isRegister && (
          <>
            <label htmlFor="auth-name">Nombre</label>
            <input
              id="auth-name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </>
        )}

        <label htmlFor="auth-email">Correo</label>
        <input
          id="auth-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="auth-password">Contraseña</label>
        <input
          id="auth-password"
          type="password"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          minLength={isRegister ? 8 : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {isRegister && <p className="slides-helper">Mínimo 8 caracteres.</p>}

        {error && <p role="alert" className="slides-error">{error}</p>}

        <button
          type="submit"
          className="slides-btn slides-btn-primary"
          disabled={submitting}
        >
          {isRegister ? 'Crear cuenta' : 'Entrar'}
        </button>

        <button type="button" className="slides-auth-switch" onClick={switchMode}>
          {isRegister ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate'}
        </button>
      </form>
    </div>
  );
}
