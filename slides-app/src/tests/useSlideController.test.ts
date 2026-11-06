import { renderHook } from '@testing-library/react';
import type { Project } from '../models/Project';
import { useSlideController } from '../controllers/useSlideController';

const project: Project = {
  id: 'p1', name: 'Presentación', author: 'Ana', topic: 'Tema',
  createdAt: '2026-11-05T12:00:00.000Z', updatedAt: '2026-11-05T12:00:00.000Z',
  slides: [{ id: 'cover', type: 'title', title: 'Portada' }],
};

describe('useSlideController', () => {
  test('agrega contenido después de la portada', async () => {
    const updateProject = jest.fn(async (_project: Project) => {});
    const { result } = renderHook(() => useSlideController(updateProject));
    await result.current.addContentSlide(project, 's2');
    const saved = updateProject.mock.calls[0][0];
    expect(saved.slides).toHaveLength(2);
    expect(saved.slides[0].type).toBe('title');
    expect(saved.slides[1]).toMatchObject({ id: 's2', type: 'content', layout: 'text-only' });
  });

  test('edita una diapositiva sin modificar la portada', async () => {
    const updateProject = jest.fn(async (_project: Project) => {});
    const fullProject: Project = {
      ...project,
      slides: [...project.slides, { id: 's2', type: 'content', layout: 'text-only', title: 'Antes' }],
    };
    const { result } = renderHook(() => useSlideController(updateProject));
    await result.current.updateSlide(fullProject, {
      id: 's2', type: 'content', layout: 'text-image', title: 'Después', text: 'Hola',
    });
    const saved = updateProject.mock.calls[0][0];
    expect(saved.slides[0].type).toBe('title');
    expect(saved.slides[1]).toMatchObject({ title: 'Después', layout: 'text-image' });
  });

  test('no permite eliminar la portada', async () => {
    const { result } = renderHook(() => useSlideController(async () => {}));
    await expect(result.current.deleteSlide(project, 'cover')).rejects.toThrow('portada');
  });
});
