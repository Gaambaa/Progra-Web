import type { Project } from '../../models/Project';
import type { Slide, SlideLayout } from '../../models/Slide';
import SlideRenderer from '../components/SlideRenderer';

interface EditorViewProps {
  project: Project;
  activeSlide: Slide;
  activeIndex: number;
  onSelectSlide: (slideId: string) => void;
  onSlideChange: (slide: Slide) => void;
  onAddSlide: () => void;
  onDeleteSlide: () => void;
}

export default function EditorView({
  project,
  activeSlide,
  activeIndex,
  onSelectSlide,
  onSlideChange,
  onAddSlide,
  onDeleteSlide,
}: EditorViewProps) {
  return (
    <div className="slides-editor grid">
      <aside className="slides-thumbnails flex flex-col gap-2" aria-label="Lista de diapositivas">
        <h2>Diapositivas</h2>
        {project.slides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            className={`slides-thumbnail ${slide.id === activeSlide.id ? 'is-active' : ''}`}
            onClick={() => onSelectSlide(slide.id)}
            aria-pressed={slide.id === activeSlide.id}
          >
            <span>{index + 1}. {slide.title || 'Sin título'}</span>
            <small>{slide.type === 'title' ? 'Portada' : 'Contenido'}</small>
          </button>
        ))}
        <button type="button" className="slides-btn slides-btn-secondary" onClick={onAddSlide}>
          + Añadir diapositiva
        </button>
      </aside>

      <div className="slides-preview-panel min-w-0">
        <div className="slides-preview-heading">
          <h2>Vista previa</h2>
          <span>Diapositiva {activeIndex + 1} de {project.slides.length}</span>
        </div>
        <SlideRenderer
          project={project}
          slide={activeSlide}
          slideNumber={activeIndex + 1}
        />
      </div>

      <aside className="slides-fields flex flex-col gap-2 bg-white" aria-label="Editor de diapositiva">
        <h2>Editar diapositiva</h2>
        <label htmlFor="slide-title">Título</label>
        <input
          id="slide-title"
          value={activeSlide.title}
          onChange={(e) => onSlideChange({ ...activeSlide, title: e.target.value })}
        />
        {activeSlide.type === 'title' ? (
          <>
            <label htmlFor="slide-subtitle">Subtítulo</label>
            <input
              id="slide-subtitle"
              value={activeSlide.subtitle ?? ''}
              onChange={(e) => onSlideChange({ ...activeSlide, subtitle: e.target.value })}
            />
            <p className="slides-helper">La portada es siempre la primera diapositiva.</p>
          </>
        ) : (
          <>
            <label htmlFor="slide-layout">Diseño</label>
            <select
              id="slide-layout"
              value={activeSlide.layout}
              onChange={(e) =>
                onSlideChange({ ...activeSlide, layout: e.target.value as SlideLayout })
              }
            >
              <option value="text-only">Solo texto</option>
              <option value="image-only">Solo imagen</option>
              <option value="text-image">Texto e imagen</option>
            </select>
            {activeSlide.layout !== 'image-only' && (
              <>
                <label htmlFor="slide-text">Texto</label>
                <textarea
                  id="slide-text"
                  rows={7}
                  value={activeSlide.text ?? ''}
                  onChange={(e) => onSlideChange({ ...activeSlide, text: e.target.value })}
                />
              </>
            )}
            {activeSlide.layout !== 'text-only' && (
              <>
                <label htmlFor="slide-image">URL de imagen</label>
                <input
                  id="slide-image"
                  type="url"
                  placeholder="https://ejemplo.com/imagen.jpg"
                  value={activeSlide.imageUrl ?? ''}
                  onChange={(e) => onSlideChange({ ...activeSlide, imageUrl: e.target.value })}
                />
              </>
            )}
            <button
              type="button"
              className="slides-btn slides-btn-danger"
              onClick={onDeleteSlide}
            >
              Eliminar esta diapositiva
            </button>
          </>
        )}
        <p className="slides-helper">Los cambios se guardan automáticamente en IndexedDB.</p>
      </aside>
    </div>
  );
}
