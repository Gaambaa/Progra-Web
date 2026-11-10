# Servidores web — Apache HTTP Server

Despliegue del sitio estático **"Python para Java"** (`Responsive/`: `index.html` + `styles.css`) con Apache, usando Docker.

- Servidor asignado: **Apache** (código SIS impar)
- Referencias: <https://httpd.apache.org/docs/2.4/> · <https://hub.docker.com/_/httpd> · [Apache vs Nginx (DigitalOcean)](https://www.digitalocean.com/community/tutorials/apache-vs-nginx-practical-considerations)

## Estructura

```
servidores-web/
├── README.md
├── Dockerfile            ← imagen httpd:2.4 + configuración + sitio
├── docker-compose.yml    ← levanta el contenedor en el puerto 8080
├── .dockerignore
├── apache/
│   └── sitio.conf        ← configuración propia de Apache
└── sitio/
    ├── index.html        ← copia de Responsive/index.html
    └── styles.css        ← copia de Responsive/styles.css
```

El sitio es la versión con estilos (mobile first) de la guía, hecha en la práctica `Responsive/`. Apache sirve los dos archivos; las fuentes (Inter) se cargan desde Google Fonts.

---

## 1. Instalación

### Linux (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install apache2
sudo systemctl enable --now apache2
systemctl status apache2        # debe decir "active (running)"
```

Rutas importantes en Debian/Ubuntu:

| Qué | Dónde |
|---|---|
| Configuración principal | `/etc/apache2/apache2.conf` |
| Sitios (VirtualHosts) | `/etc/apache2/sites-available/` → activar con `a2ensite` |
| Módulos | `/etc/apache2/mods-available/` → activar con `a2enmod` |
| Raíz web por defecto | `/var/www/html/` |
| Logs | `/var/log/apache2/access.log`, `error.log` |

### macOS

macOS ya trae Apache (`/usr/sbin/httpd`). También se puede instalar con Homebrew:

```bash
brew install httpd
brew services start httpd       # escucha en http://localhost:8080
```

### Docker (lo usado en esta tarea)

No hace falta instalar Apache en el sistema: se usa la imagen oficial `httpd:2.4`.

1. Instalar Docker Desktop: <https://www.docker.com/products/docker-desktop/>
2. Verificar:

```bash
docker --version
docker compose version
```

Dentro de la imagen, Apache vive en `/usr/local/apache2/`:

| Qué | Dónde |
|---|---|
| Configuración principal | `/usr/local/apache2/conf/httpd.conf` |
| Configuración extra | `/usr/local/apache2/conf/extra/` |
| Raíz web | `/usr/local/apache2/htdocs/` |
| Logs | salida estándar → `docker logs` |

---

## 2. Configuración

La configuración propia está en [`apache/sitio.conf`](apache/sitio.conf) y se añade al final del `httpd.conf` de la imagen con una línea `Include`.

| Directiva | Para qué |
|---|---|
| `ServerName localhost` | Evita el aviso *"Could not reliably determine the server's fully qualified domain name"* |
| `LoadModule deflate_module` / `expires_module` | Activa módulos que la imagen trae desactivados |
| `ServerTokens Prod` / `ServerSignature Off` | No revela la versión de Apache ni el sistema operativo (seguridad) |
| `AddDefaultCharset UTF-8` | El sitio tiene tildes y ñ |
| `<Directory …>` + `Options -Indexes` | Si falta `index.html`, no lista los archivos de la carpeta |
| `AllowOverride None` | Ignora archivos `.htaccess` (más rápido y seguro: toda la configuración en un solo lugar) |
| `Require all granted` | Permite el acceso público al sitio |
| `DirectoryIndex index.html` | Archivo que se sirve al pedir `/` |
| `AddOutputFilterByType DEFLATE …` | Comprime con gzip el HTML, CSS y JS |
| `ExpiresByType …` | Indica al navegador cuánto tiempo guardar cada tipo de archivo en caché |

Para comprobar la sintaxis antes de reiniciar:

```bash
apachectl configtest                           # en Linux/macOS
docker compose exec apache httpd -t            # dentro del contenedor
```

---

## 3. Dockerizar el sitio

### `Dockerfile`

```dockerfile
FROM httpd:2.4

COPY apache/sitio.conf /usr/local/apache2/conf/extra/sitio.conf
RUN echo "Include conf/extra/sitio.conf" >> /usr/local/apache2/conf/httpd.conf

COPY sitio/ /usr/local/apache2/htdocs/

EXPOSE 80
```

1. Parte de la imagen oficial de Apache 2.4.
2. Copia la configuración propia y la incluye en `httpd.conf`.
3. Copia el HTML a la raíz web, sustituyendo la página "It works!".
4. Documenta que el contenedor escucha en el puerto 80.

### `docker-compose.yml`

```yaml
services:
  apache:
    build: .
    container_name: apache-estr
    ports:
      - "8080:80"
    restart: unless-stopped
```

`ports: "8080:80"` publica el puerto 80 del contenedor (Apache) en el puerto 8080 del host.

---

## 4. Levantar el servidor

Desde la carpeta `servidores-web/`:

```bash
docker compose up -d --build     # construye la imagen y levanta el contenedor
```

Abrir <http://localhost:8080>.

Comandos útiles:

```bash
docker compose ps                # estado del contenedor
docker compose logs -f           # ver logs de acceso y errores
docker compose exec apache httpd -t   # verificar la configuración
docker compose restart           # reiniciar Apache
docker compose down              # detener y eliminar el contenedor
```

Sin Compose (solo con Docker):

```bash
docker build -t apache-estr .
docker run -d --name apache-estr -p 8080:80 apache-estr
docker stop apache-estr && docker rm apache-estr
```

### Actualizar el sitio

Si cambia la práctica `Responsive/`:

```bash
cp ../Responsive/index.html ../Responsive/styles.css sitio/
docker compose up -d --build
```

---

## 5. Verificación

```bash
curl -I http://localhost:8080/
```

Resultado obtenido:

```
HTTP/1.1 200 OK
Server: Apache
Cache-Control: max-age=3600
Vary: Accept-Encoding
Content-Type: text/html; charset=UTF-8
```

| Prueba | Resultado |
|---|---|
| `GET /` | `200 OK`, título "Python para Java" |
| Cabecera `Server` | `Apache` (sin versión, gracias a `ServerTokens Prod`) |
| Compresión gzip | 50 808 B → 14 580 B (~71 % menos) |
| Caché | `Cache-Control: max-age=3600` (1 hora para HTML), `max-age=604800` (1 semana para CSS) |
| `GET /styles.css` | `200 OK`, `Content-Type: text/css` |
| `GET /noexiste/` | `404` (sin listado de directorios) |

---

## 6. Apache vs Nginx (resumen)

| | Apache | Nginx |
|---|---|---|
| Modelo de conexiones | MPM: `prefork` (un proceso por conexión), `worker` (hilos), `event` (hilos + conexiones keep-alive asíncronas) | Event loop asíncrono: pocos procesos *worker* atienden miles de conexiones |
| Contenido estático | Bueno | Muy eficiente, usa poca memoria con mucha concurrencia |
| Contenido dinámico | Puede ejecutarlo dentro del servidor (p. ej. `mod_php`) | Lo delega a otro proceso (PHP-FPM, proxy a Node, etc.) |
| Configuración distribuida | Sí, con `.htaccess` por directorio | No; toda la configuración es central |
| Módulos | Se cargan y descargan en tiempo de ejecución (`LoadModule`) | Se compilan en el binario (o módulos dinámicos desde 1.9.11) |
| Uso combinado típico | Backend detrás de Nginx | Proxy inverso / estáticos delante de Apache |

Para un sitio estático como este, ambos sirven; Apache destaca por la flexibilidad de sus módulos y `.htaccess`, y Nginx por el rendimiento con muchas conexiones simultáneas.
