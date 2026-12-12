import { useMemo } from 'react';
import { HttpAuthService } from '../infrastructure/HttpAuthService';
import { useAuthController } from '../controllers/useAuthController';
import LoginView from './containers/LoginView';
import App from './App';
import './slides.css';

// Decide qué mostrar según haya sesión: login o la app de presentaciones
export default function Root() {
  const authService = useMemo(() => new HttpAuthService(), []);
  const { session, login, register, logout } = useAuthController(authService);

  if (!session) {
    return <LoginView onLogin={login} onRegister={register} />;
  }

  // key: al cambiar de usuario se reinicia todo el estado de la app
  return (
    <App
      key={session.user.id}
      token={session.token}
      user={session.user}
      onLogout={logout}
    />
  );
}
