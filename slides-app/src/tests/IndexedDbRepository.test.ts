/**
 * @jest-environment node
 */
import { IDBFactory } from 'fake-indexeddb';
import { IndexedDbProjectRepository } from '../infrastructure/IndexedDbProjectRepository';
import type { Project } from '../models/Project';

function makeProject(id: string, name = 'Mi presentación'): Project {
  return {
    id,
    name,
    author: 'Franco',
    topic: 'TDD',
    createdAt: '2026-10-28T12:00:00.000Z',
    updatedAt: '2026-10-28T12:00:00.000Z',
    slides: [{ id: 's1', type: 'title', title: name }],
  };
}

describe('IndexedDbProjectRepository', () => {
  let repo: IndexedDbProjectRepository;

  beforeEach(() => {
    // Base de datos limpia para cada test
    globalThis.indexedDB = new IDBFactory();
    repo = new IndexedDbProjectRepository();
  });

  test('se inicializa vacío', async () => {
    expect(await repo.getAll()).toEqual([]);
  });

  test('guarda un proyecto y lo lee por id', async () => {
    const project = makeProject('p1');
    await repo.save(project);
    expect(await repo.getById('p1')).toEqual(project);
  });

  test('devuelve undefined si el proyecto no existe', async () => {
    expect(await repo.getById('no-existe')).toBeUndefined();
  });

  test('lista todos los proyectos guardados', async () => {
    await repo.save(makeProject('p1'));
    await repo.save(makeProject('p2'));
    const all = await repo.getAll();
    expect(all.map((p) => p.id).sort()).toEqual(['p1', 'p2']);
  });

  test('save actualiza un proyecto existente', async () => {
    await repo.save(makeProject('p1', 'Original'));
    await repo.save(makeProject('p1', 'Editado'));
    const all = await repo.getAll();
    expect(all).toHaveLength(1);
    expect(all[0].name).toBe('Editado');
  });

  test('elimina un proyecto', async () => {
    await repo.save(makeProject('p1'));
    await repo.delete('p1');
    expect(await repo.getById('p1')).toBeUndefined();
  });

  test('los datos persisten entre instancias del repositorio', async () => {
    await repo.save(makeProject('p1'));
    const otroRepo = new IndexedDbProjectRepository();
    expect(await otroRepo.getById('p1')).toBeDefined();
  });
});
