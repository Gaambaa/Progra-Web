import { rateLimit, ipKeyGenerator, MINUTE, HOUR } from 'express-rate-limit';

// Detrás de Cloudflare todas las peticiones llegan desde sus servidores;
// la IP real del visitante viene en la cabecera CF-Connecting-IP.
// Solo se usa con TRUST_CF_HEADER=1, porque fuera de Cloudflare
// cualquiera podría inventar esa cabecera para esquivar el límite.
const trustCloudflare = process.env.TRUST_CF_HEADER === '1';

function clientIp(req) {
  const cfIp = trustCloudflare ? req.get('CF-Connecting-IP') : undefined;
  return ipKeyGenerator(cfIp || req.ip);
}

// Respuesta 429 en JSON con los minutos que faltan para volver a intentar
function tooManyAttempts(req, res) {
  const resetTime = req.rateLimit?.resetTime?.getTime() ?? Date.now();
  const minutes = Math.max(1, Math.ceil((resetTime - Date.now()) / MINUTE));

  res.status(429).json({
    error: `Demasiados intentos. Intenta de nuevo en ${minutes} minuto(s).`
  });
}

const common = {
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: tooManyAttempts
};

// Login por cuenta: 5 intentos fallidos por correo cada 15 minutos.
// Frena que alguien pruebe contraseñas contra una misma cuenta,
// aunque cambie de IP. Los logins correctos no cuentan.
export const loginPerAccountLimiter = rateLimit({
  ...common,
  windowMs: 15 * MINUTE,
  limit: 5,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => {
    const email = req.body?.email;
    return `login:${typeof email === 'string' ? email.trim().toLowerCase() : ''}`;
  }
});

// Login por IP: 20 intentos fallidos cada 15 minutos.
// Frena que una misma IP pruebe contraseñas contra muchas cuentas.
export const loginPerIpLimiter = rateLimit({
  ...common,
  windowMs: 15 * MINUTE,
  limit: 20,
  skipSuccessfulRequests: true,
  keyGenerator: clientIp
});

// Registro por IP: 10 cuentas por hora, para evitar creación masiva
export const registerLimiter = rateLimit({
  ...common,
  windowMs: HOUR,
  limit: 10,
  keyGenerator: clientIp
});
