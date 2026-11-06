import type { Project } from '../models/Project';
import type { Slide, ContentSlide } from '../models/Slide';

/**
 * Controlador de la HU-02/HU-03: transforma las diapositivas sin acoplar
 * la vista al repositorio de almacenamiento.
 */
export function useSlideController(
  updateProject: (project: Project) => Promise<void>,
) {
  const addContentSlide = async (project: Project, id: string = crypto.randomUUID()) => {
    const slide: ContentSlide = {
      id,
      type: 'content',
      layout: 'text-only',
      title: 'Nueva diapositiva',
      text: '',
    };

    await updateProject({ ...project, slides: [...project.slides, slide] });
    return id;
  };

  const updateSlide = async (project: Project, changedSlide: Slide) => {
    const index = project.slides.findIndex((slide) => slide.id === changedSlide.id);
    if (index === -1) throw new Error('La diapositiva no pertenece al proyecto');
    if (index === 0 && changedSlide.type !== 'title') {
      throw new Error('La primera diapositiva debe ser una portada');
    }
    if (index > 0 && changedSlide.type !== 'content') {
      throw new Error('Las diapositivas de desarrollo deben ser de tipo contenido');
    }

    const slides = project.slides.map((slide) =>
      slide.id === changedSlide.id ? changedSlide : slide,
    );
    await updateProject({ ...project, slides });
  };

  const deleteSlide = async (project: Project, slideId: string) => {
    const index = project.slides.findIndex((slide) => slide.id === slideId);
    if (index === 0) throw new Error('No se puede eliminar la portada');
    if (index === -1) throw new Error('Diapositiva no encontrada');
    await updateProject({
      ...project,
      slides: project.slides.filter((slide) => slide.id !== slideId),
    });
  };

  return { addContentSlide, updateSlide, deleteSlide };
}
