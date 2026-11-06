import { fireEvent, render, screen } from '@testing-library/react';
import type { Project } from '../models/Project';
import PresentationView from '../views/containers/PresentationView';

const project: Project = {
  id: 'p1', name: 'Demo', author: 'Ana', topic: 'Presentación',
  createdAt: '2026-11-05T12:00:00.000Z', updatedAt: '2026-11-05T12:00:00.000Z',
  slides: [
    { id: 'a', type: 'title', title: 'Portada' },
    { id: 'b', type: 'content', layout: 'text-only', title: 'Contenido' },
  ],
};

describe('PresentationView', () => {
  test('permite avanzar, retroceder y salir con el teclado', () => {
    const onIndexChange = jest.fn();
    const onExit = jest.fn();
    render(
      <PresentationView
        project={project}
        currentIndex={0}
        onIndexChange={onIndexChange}
        onExit={onExit}
      />,
    );
    expect(screen.getByText('Portada')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(onIndexChange).toHaveBeenCalledWith(1);
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(onIndexChange).toHaveBeenCalledWith(0);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onExit).toHaveBeenCalledTimes(1);
  });
});
