import { renderHook, act, waitFor } from '@testing-library/react';
import { useProjectController } from '../controllers/useProjectController';
import type { IProjectRepository } from '../models/ports/IProjectRepository';
import type { Project } from '../models/Project';

// Repositorio falso en memoria: implementa la MISMA interfaz que IndexedDB.
// Así probamos el controller sin depender del almacenamiento real.
class InMemoryProjectRepository implements IProjectRepository {
  private data = new Map<string, Project>();

  async getAll() {
    return [...this.data.values()];
  }
  async getById(id: string) {
    return this.data.get(id);
  }
  async save(project: Project) {
    this.data.set(project.id, project);
  }
  async delete(id: string) {
    this.data.delete(id);
  }
}

describe('useProjectController', () => {
  let repo: InMemoryProjectRepository;

  beforeEach(() => {
    repo = new InMemoryProjectRepository();
  });

  test('carga los proyectos existentes al montarse', async () => {
    await repo.save({
      id: 'p1', name: 'Existente', author: 'Franco', topic: 'TDD',
      createdAt: '2026-10-28T12:00:00.000Z', updatedAt: '2026-10-28T12:00:00.000Z',
      slides: [],
    });

    const { result } = renderHook(() => useProjectController(repo));

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.projects).toHaveLength(1);
    expect(result.current.projects[0].name).toBe('Existente');
  });

  test('createProject guarda un proyecto con un slide de portada', async () => {
    const { result } = renderHook(() => useProjectController(repo));
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.createProject('Mi charla', 'Franco', 'React');
    });

    expect(result.current.projects).toHaveLength(1);
    const project = result.current.projects[0];
    expect(project.name).toBe('Mi charla');
    expect(project.author).toBe('Franco');
    expect(project.topic).toBe('React');
    expect(project.slides).toHaveLength(1);
    expect(project.slides[0].type).toBe('title');

    // También quedó guardado en el repositorio
    expect(await repo.getById(project.id)).toEqual(project);
  });

  test('deleteProject elimina el proyecto', async () => {
    const { result } = renderHook(() => useProjectController(repo));
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.createProject('Borrar', 'Franco', 'TDD');
    });
    const id = result.current.projects[0].id;

    await act(async () => {
      await result.current.deleteProject(id);
    });

    expect(result.current.projects).toHaveLength(0);
    expect(await repo.getById(id)).toBeUndefined();
  });

  test('expone un error si el repositorio falla', async () => {
    jest.spyOn(repo, 'getAll').mockRejectedValue(new Error('DB caída'));

    const { result } = renderHook(() => useProjectController(repo));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('DB caída');
  });
});
