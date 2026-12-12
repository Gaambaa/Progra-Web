import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from './firebase.js';
import {
  loginPerAccountLimiter,
  loginPerIpLimiter,
  registerLimiter
} from './rateLimit.js';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('Falta JWT_SECRET (mínimo 32 caracteres) en backend/.env');
}

const users = db.collection('users');

// Hash fijo para comparar aunque el usuario no exista y no revelar
// por el tiempo de respuesta qué correos están registrados.
const DUMMY_HASH = bcrypt.hashSync('usuario-inexistente', 10);

const EMAIL_REGEX = /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/;

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function publicUser(id, data) {
  return { id, email: data.email, name: data.name };
}

function signToken(user) {
  return jwt.sign(
    { email: user.email, name: user.name },
    JWT_SECRET,
    { subject: user.id, expiresIn: JWT_EXPIRES_IN, algorithm: 'HS256' }
  );
}

// Middleware: exige "Authorization: Bearer <token>" válido
export function requireAuth(req, res, next) {
  const header = req.get('Authorization') ?? '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Token requerido' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });

    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name
    };

    next();
  } catch {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

export const authRouter = Router();

// POST - Registrar usuario
authRouter.post('/register', registerLimiter, async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const password = req.body?.password;

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Correo inválido' });
    }

    if (!name) {
      return res.status(400).json({ error: 'El nombre es obligatorio' });
    }

    if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
      return res.status(400).json({
        error: 'La contraseña debe tener entre 8 y 72 caracteres'
      });
    }

    const data = {
      email,
      name,
      passwordHash: await bcrypt.hash(password, 10),
      createdAt: new Date().toISOString()
    };

    // El correo es el ID del documento: create() falla si ya existe
    await users.doc(email).create(data);

    const user = publicUser(email, data);

    res.status(201).json({ token: signToken(user), user });
  } catch (error) {
    if (error.code === 6) {
      return res.status(409).json({ error: 'El correo ya está registrado' });
    }

    console.error(error);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
});

// POST - Iniciar sesión
authRouter.post('/login', loginPerIpLimiter, loginPerAccountLimiter, async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;

    if (!email || typeof password !== 'string') {
      return res.status(400).json({ error: 'Correo y contraseña son obligatorios' });
    }

    const doc = EMAIL_REGEX.test(email) ? await users.doc(email).get() : null;
    const hash = doc?.exists ? doc.data().passwordHash : DUMMY_HASH;
    const valid = await bcrypt.compare(password, hash);

    if (!doc?.exists || !valid) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }

    const user = publicUser(doc.id, doc.data());

    res.json({ token: signToken(user), user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

// GET - Usuario de la sesión actual
authRouter.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});
