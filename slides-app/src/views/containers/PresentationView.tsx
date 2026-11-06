import { useEffect } from 'react';
import type { Project } from '../../models/Project';
import SlideRenderer from '../components/SlideRenderer';

interface PresentationViewProps {
  project: Project;
  currentIndex: number;
  onIndexChange: (index: number) => void;
  onExit: () => void;
}

export default function PresentationView({
  project,
  currentIndex,
  onIndexChange,
  onExit,
}: PresentationViewProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        onIndexChange(Math.min(currentIndex + 1, project.slides.length - 1));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onIndexChange(Math.max(currentIndex - 1, 0));
      } else if (event.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, onIndexChange, onExit, project.slides.length]);

  const slide = project.slides[currentIndex];
  if (!slide) return null;

  return (
    <div className="slides-presentation fixed inset-0 flex flex-col items-center" role="dialog" aria-modal="true" aria-label="Modo presentación">
      <div className="slides-presentation-toolbar">
        <span>{project.name} — {currentIndex + 1}/{project.slides.length}</span>
        <div className="slides-presentation-actions">
          <button
            type="button"
            className="slides-btn slides-btn-secondary"
            onClick={() => {
              if (document.documentElement.requestFullscreen) {
                void document.documentElement.requestFullscreen().catch(() => {});
              }
            }}
          >
            Pantalla completa
          </button>
          <button type="button" className="slides-btn slides-btn-secondary" onClick={onExit}>
            Salir de presentación
          </button>
        </div>
      </div>
      <div className="slides-presentation-stage">
        <SlideRenderer project={project} slide={slide} slideNumber={currentIndex + 1} />
      </div>
      <div className="slides-presentation-navigation">
        <button
          type="button"
          className="slides-btn slides-btn-secondary"
          onClick={() => onIndexChange(Math.max(0, currentIndex - 1))}
          disabled={currentIndex === 0}
        >
          ← Anterior
        </button>
        <span>Usa ← → para navegar y Esc para salir.</span>
        <button
          type="button"
          className="slides-btn slides-btn-secondary"
          onClick={() => onIndexChange(Math.min(project.slides.length - 1, currentIndex + 1))}
          disabled={currentIndex === project.slides.length - 1}
        >
          Siguiente →
        </button>
      </div>
    </div>
  );
}
