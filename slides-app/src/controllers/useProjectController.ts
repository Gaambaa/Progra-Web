import { useCallback, useEffect, useRef, useState } from 'react';
import type { Project } from '../models/Project';
import type { IProjectRepository } from '../models/ports/IProjectRepository';

function toMessage(e: unknown): string {
  return e instanceof Error ? e.message : 'Error desconocido';
}

export function useProjectController(repository: IProjectRepository) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Serializa escrituras para evitar desorden al editar rápidamente.
  const pendingSaves = useRef<Promise<void>>(Promise.resolve());

  // Carga inicial: el estado se actualiza dentro de .then/.catch, no directo en el efecto
  useEffect(() => {
    let cancelled = false;

    repository
      .getAll()
      .then((all) => {
        if (!cancelled) setProjects(all);
      })
      .catch((e) => {
        if (!cancelled) setError(toMessage(e));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [repository]);

  const refresh = useCallback(async () => {
    try {
      setProjects(await repository.getAll());
      setError(null);
    } catch (e) {
      setError(toMessage(e));
    }
  }, [repository]);

  const createProject = async (name: string, author: string, topic: string) => {
    const now = new Date().toISOString();
    const project: Project = {
      id: crypto.randomUUID(),
      name,
      author,
      topic,
      createdAt: now,
      updatedAt: now,
      slides: [{ id: crypto.randomUUID(), type: 'title', title: name }],
    };
    await repository.save(project);
    await refresh();
    return project;
  };

  const deleteProject = async (id: string) => {
    // Evita que una escritura de edición pendiente recree el proyecto eliminado.
    await pendingSaves.current;
    await repository.delete(id);
    await refresh();
  };

  const updateProject = async (project: Project): Promise<void> => {
    const updated: Project = { ...project, updatedAt: new Date().toISOString() };
    // Actualización optimista: el usuario ve los cambios sin esperar IndexedDB.
    setProjects((current) => current.map((item) => item.id === updated.id ? updated : item));
    const save = pendingSaves.current.then(() => repository.save(updated));
    pendingSaves.current = save.catch(() => {});
    try {
      await save;
      setError(null);
    } catch (reason) {
      setError(toMessage(reason));
      throw reason;
    }
  };

  return { projects, loading, error, createProject, deleteProject, updateProject };
}
