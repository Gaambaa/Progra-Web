# Slides App

Editor de presentaciones: frontend en React + Vite y backend en Express con Firestore, autenticación con JWT.

## Desarrollo

```bash
cd backend && npm install && npm run dev
pnpm install && pnpm dev
```

El backend necesita `backend/serviceAccountKey.json` (clave de Firebase) y `backend/.env` (ver `backend/.env.example`; `JWT_SECRET` de al menos 32 caracteres, por ejemplo `openssl rand -hex 32`).

## Despliegue con Docker

`docker compose up -d --build` levanta dos contenedores:

- `api`: el backend (`backend/Dockerfile`). Lee `backend/.env` y monta `backend/serviceAccountKey.json` en solo lectura; ninguno de los dos entra en la imagen.
- `web`: compila el frontend y lo sirve con nginx (`Dockerfile`, `nginx.conf`). Reenvía `/api/` al contenedor `api` y devuelve `index.html` en cualquier otra ruta.

Solo `web` se publica, en `127.0.0.1:8096`. El nginx del servidor recibe el dominio y hace de proxy a ese puerto.

`TRUST_CF_HEADER=1` hace que el límite de intentos por IP use la cabecera `CF-Connecting-IP` de Cloudflare. Solo es seguro si el servidor acepta tráfico web únicamente desde Cloudflare (en la VPS lo garantiza ufw); sin Cloudflare, hay que quitarlo.

Para actualizar: copiar el código al servidor y volver a ejecutar `docker compose up -d --build`.

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
