import { useCallback, useEffect, useState } from 'react';
import type { Project } from '../models/Project';
import type { IProjectRepository } from '../models/ports/IProjectRepository';

function toMessage(e: unknown): string {
  return e instanceof Error ? e.message : 'Error desconocido';
}

export function useProjectController(repository: IProjectRepository) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

    // Si el componente se desmonta antes de que termine, no tocamos el estado
    return () => {
      cancelled = true;
    };
  }, [repository]);

  // Vuelve a leer la lista después de crear o eliminar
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
      // HU-02: el primer slide siempre es la portada
      slides: [{ id: crypto.randomUUID(), type: 'title', title: name }],
    };
    await repository.save(project);
    await refresh();
    return project;
  };

  const deleteProject = async (id: string) => {
    await repository.delete(id);
    await refresh();
  };

  return { projects, loading, error, createProject, deleteProject };
}
