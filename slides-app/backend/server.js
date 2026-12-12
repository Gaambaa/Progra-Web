
import express from 'express';
import db from './firebase.js';
import { authRouter, requireAuth } from './auth.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || '127.0.0.1';

app.use(express.json());

const projects = db.collection('projects');

// Rutas públicas: registro, login y sesión actual
app.use('/api/auth', authRouter);

// Todas las rutas de proyectos exigen un JWT válido
app.use('/api/projects', requireAuth);

// Devuelve el proyecto solo si pertenece al usuario del token.
// Si es de otro usuario responde como si no existiera (404).
async function findOwnedProject(req) {
  const ref = projects.doc(req.params.id);
  const doc = await ref.get();

  if (!doc.exists || doc.data().ownerId !== req.user.id) {
    return null;
  }

  return { ref, doc };
}

// GET - Obtener los proyectos del usuario
app.get('/api/projects', async (req, res) => {
  try {
    const snapshot = await projects
      .where('ownerId', '==', req.user.id)
      .get();

    const data = snapshot.docs.map(doc => ({
      ...doc.data(),
      id: doc.id
    }));

    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error al obtener proyectos'
    });
  }
});

// POST - Crear un proyecto
app.post('/api/projects', async (req, res) => {
  try {
    const project = req.body;

    if (
      typeof project?.id !== 'string' ||
      !project.id ||
      project.id.includes('/') ||
      typeof project.name !== 'string' ||
      !project.name.trim() ||
      !Array.isArray(project.slides) ||
      project.slides[0]?.type !== 'title'
    ) {
      return res.status(400).json({
        error: 'Datos del proyecto incorrectos'
      });
    }

    // El dueño sale del token, nunca del body
    const owned = { ...project, ownerId: req.user.id };

    await projects.doc(project.id).create(owned);

    res.status(201).json(owned);
  } catch (error) {
    if (error.code === 6) {
      return res.status(409).json({
        error: 'El proyecto ya existe'
      });
    }

    console.error(error);
    res.status(500).json({
      error: 'Error al crear proyecto'
    });
  }
});

// PATCH - Actualizar un proyecto
app.patch('/api/projects/:id', async (req, res) => {
  try {
    const found = await findOwnedProject(req);

    if (!found) {
      return res.status(404).json({
        error: 'Proyecto no encontrado'
      });
    }

    const { ref, doc } = found;
    const changes = {};

    for (const field of ['name', 'author', 'topic', 'slides']) {
      if (Object.hasOwn(req.body, field)) {
        changes[field] = req.body[field];
      }
    }

    if ('name' in changes && (
      typeof changes.name !== 'string' ||
      !changes.name.trim()
    )) {
      return res.status(400).json({
        error: 'El nombre del proyecto no puede estar vacío'
      });
    }

    for (const field of ['author', 'topic']) {
      if (field in changes && typeof changes[field] !== 'string') {
        return res.status(400).json({
          error: `El campo ${field} debe ser texto`
        });
      }
    }

    if ('slides' in changes && (
      !Array.isArray(changes.slides) ||
      changes.slides[0]?.type !== 'title'
    )) {
      return res.status(400).json({
        error: 'La primera diapositiva debe ser una portada'
      });
    }

    changes.updatedAt = new Date().toISOString();

    await ref.update(changes);

    res.json({
      ...doc.data(),
      ...changes,
      id: req.params.id
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error al actualizar proyecto'
    });
  }
});

// DELETE - Eliminar un proyecto
app.delete('/api/projects/:id', async (req, res) => {
  try {
    const found = await findOwnedProject(req);

    if (!found) {
      return res.status(404).json({
        error: 'Proyecto no encontrado'
      });
    }

    await found.ref.delete();

    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error al eliminar proyecto'
    });
  }
});

// Errores no controlados (por ejemplo, JSON mal formado)
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'JSON inválido'
    });
  }

  console.error(error);
  res.status(error.status || 500).json({
    error: 'Error interno del servidor'
  });
});

// Iniciar servidor
app.listen(PORT, HOST, () => {
  console.log(`Servidor activo en http://${HOST}:${PORT}`);
});
