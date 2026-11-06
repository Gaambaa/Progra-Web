import { render, screen } from '@testing-library/react';
import type { Project } from '../models/Project';
import SlideRenderer from '../views/components/SlideRenderer';

const project: Project = {
  id: 'p-1',
  name: 'Proyecto de prueba',
  author: 'Ana',
  topic: 'Programación Web',
  createdAt: '2026-11-05T12:00:00.000Z',
  updatedAt: '2026-11-05T12:00:00.000Z',
  slides: [],
};

describe('SlideRenderer', () => {
  test('muestra la portada sin HeaderFooter', () => {
    render(<SlideRenderer project={project} slide={{ id: 's-1', type: 'title', title: 'Mi portada', subtitle: 'Subtítulo' }} slideNumber={1} />);
    expect(screen.getByText('Mi portada')).toBeTruthy();
    expect(screen.getByText('Subtítulo')).toBeTruthy();
    expect(screen.queryByText('Programación Web')).toBeNull();
  });

  test('muestra texto y cabecera/pie de desarrollo', () => {
    render(<SlideRenderer project={project} slide={{ id: 's-2', type: 'content', layout: 'text-only', title: 'Objetivos', text: 'Mi contenido' }} slideNumber={2} />);
    expect(screen.getByText('Objetivos')).toBeTruthy();
    expect(screen.getByText('Mi contenido')).toBeTruthy();
    expect(screen.getByText('Programación Web')).toBeTruthy();
    expect(screen.getByText('2')).toBeTruthy();
  });

  test('muestra una imagen cuando el layout es image-only', () => {
    render(<SlideRenderer project={project} slide={{ id: 's-3', type: 'content', layout: 'image-only', title: 'Diagrama', imageUrl: 'https://example.com/diagrama.png' }} slideNumber={3} />);
    expect((screen.getByAltText('Diagrama') as HTMLImageElement).src).toContain('diagrama.png');
  });

  test('muestra texto e imagen cuando el layout es text-image', () => {
    render(<SlideRenderer project={project} slide={{ id: 's-4', type: 'content', layout: 'text-image', title: 'Resultados', text: 'Una explicación', imageUrl: 'https://example.com/foto.png' }} slideNumber={4} />);
    expect(screen.getByText('Una explicación')).toBeTruthy();
    expect(screen.getByAltText('Resultados')).toBeTruthy();
  });
});
