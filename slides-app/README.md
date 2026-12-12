# Slides App

## Integrantes

| Integrante | GitHub |
|---|---|
| Franco Prieto Ayala | [Gaambaa](https://github.com/Gaambaa) |
| Fabricio Cordova Caceres | [FabriCordovaCaceres](https://github.com/FabriCordovaCaceres) |

Editor de presentaciones: frontend en React + Vite y backend en Express con Firestore, autenticación con JWT.

**Deploy:** <https://slides.gamby.tech>

<details>
<summary><strong>Instalación local</strong></summary>

### Requisitos

- [Node.js](https://nodejs.org) 22 o superior
- [pnpm](https://pnpm.io) 12: `npm install -g pnpm`
- Un proyecto de Firebase con Firestore activado

### 1. Clonar el repositorio

```bash
git clone https://github.com/Gaambaa/Progra-Web.git
cd Progra-Web/slides-app
```

### 2. Configurar el backend

1. En la consola de Firebase, abre ⚙️ Configuración del proyecto → **Cuentas de servicio** → **Generar nueva clave privada**.
2. Guarda el archivo descargado como `backend/serviceAccountKey.json`.
3. Crea `backend/.env` con un secreto aleatorio para firmar los tokens (las variables están en `backend/.env.example`):

   ```bash
   printf 'JWT_SECRET=%s\nJWT_EXPIRES_IN=8h\n' "$(openssl rand -hex 32)" > backend/.env
   ```

`serviceAccountKey.json` y `.env` están en `.gitignore`: nunca los subas al repositorio.

### 3. Levantar la aplicación

Usa dos terminales, ambas dentro de `slides-app/`.

Backend (API en `http://127.0.0.1:3001`):

```bash
cd backend
npm install
npm run dev
```

Frontend (Vite en `http://localhost:5173`):

```bash
pnpm install
pnpm dev
```

Abre <http://localhost:5173>, crea una cuenta y empieza a crear presentaciones. Vite reenvía las peticiones a `/api` al backend, así que no hace falta configurar CORS.

### Comandos útiles

| Comando | Qué hace |
|---|---|
| `pnpm test` | Ejecuta los tests (Jest) |
| `pnpm lint` | Revisa el código con ESLint |
| `pnpm build` | Compila el frontend para producción en `dist/` |

### Despliegue con Docker

Sirve tanto para correr la aplicación en tu propia máquina Linux como en un servidor. Necesitas [Docker](https://docs.docker.com/engine/install/) con el plugin Compose.

1. Haz los pasos 1 y 2 de arriba (clonar el repositorio y crear `backend/serviceAccountKey.json` y `backend/.env`). No hace falta instalar Node ni pnpm.
2. Desde `slides-app/`, construye y levanta los contenedores:

   ```bash
   docker compose up -d --build
   ```

3. Abre <http://localhost:8096>.

Para detenerla: `docker compose down`.

`docker compose up -d --build` levanta dos contenedores:

- `api`: el backend (`backend/Dockerfile`). Lee `backend/.env` y monta `backend/serviceAccountKey.json` en solo lectura; ninguno de los dos entra en la imagen.
- `web`: compila el frontend y lo sirve con nginx (`Dockerfile`, `nginx.conf`). Reenvía `/api/` al contenedor `api` y devuelve `index.html` en cualquier otra ruta.

Solo `web` se publica, en `127.0.0.1:8096`, así que únicamente se puede abrir desde la misma máquina. En el servidor, nginx recibe el dominio y hace de proxy a ese puerto.

`TRUST_CF_HEADER=1` hace que el límite de intentos por IP use la cabecera `CF-Connecting-IP` de Cloudflare. En local no afecta. En un servidor solo es seguro si acepta tráfico web únicamente desde Cloudflare (en nuestra VPS lo garantiza ufw); si no usas Cloudflare, quítalo de `docker-compose.yml`.

Para actualizar el servidor: copiar el código nuevo y volver a ejecutar `docker compose up -d --build`.

</details>
