import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { HttpMicroserviceRepository } from '../infrastructure/HttpMicroserviceRepository';
import { useProjectController } from '../controllers/useProjectController';
import { useSlideController } from '../controllers/useSlideController';
import type { Slide } from '../models/Slide';
import type { User } from '../models/User';
import EditorView from './containers/EditorView';
import PresentationView from './containers/PresentationView';
import './slides.css';

interface AppProps {
  token: string;
  user: User;
  onLogout: () => void;
}

export default function App({ token, user, onLogout }: AppProps) {
  // Si el backend responde 401 (token vencido), se cierra la sesión
  const repository = useMemo(
    () => new HttpMicroserviceRepository(token, onLogout),
    [token, onLogout],
  );
  const { projects, loading, error, createProject, deleteProject, updateProject } =
    useProjectController(repository);
  const { addContentSlide, updateSlide, deleteSlide } = useSlideController(updateProject);

  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeSlideId, setActiveSlideId] = useState<string | null>(null);
  const [isPresentation, setIsPresentation] = useState(false);
  const [presentationIndex, setPresentationIndex] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [author, setAuthor] = useState('');
  const [topic, setTopic] = useState('');

  const project = projects.find((item) => item.id === activeProjectId);
  const activeSlide = project?.slides.find((item) => item.id === activeSlideId)
    ?? project?.slides[0];
  const activeIndex = project && activeSlide
    ? project.slides.findIndex((slide) => slide.id === activeSlide.id)
    : 0;

  const selectProject = (id: string) => {
    setActiveProjectId(id);
    setActiveSlideId(null);
    setIsPresentation(false);
  };

  const handleCreateProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!name.trim()) return setFormError('Escribe un nombre para el proyecto.');
    try {
      const created = await createProject(name.trim(), author.trim(), topic.trim());
      setActiveProjectId(created.id);
      setActiveSlideId(created.slides[0]?.id ?? null);
      setName('');
      setAuthor('');
      setTopic('');
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : 'No se pudo crear el proyecto.');
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!window.confirm('¿Eliminar el proyecto y todas sus diapositivas?')) return;
    try {
      await deleteProject(id);
      if (activeProjectId === id) {
        setActiveProjectId(null);
        setActiveSlideId(null);
        setIsPresentation(false);
      }
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : 'No se pudo eliminar el proyecto.');
    }
  };

  const handleAddSlide = () => {
    if (!project) return;
    const slideId = crypto.randomUUID();
    setActiveSlideId(slideId);
    void addContentSlide(project, slideId).catch(() => {});
  };

  const handleUpdateSlide = (slide: Slide) => {
    if (!project) return;
    void updateSlide(project, slide).catch(() => {});
  };

  const handleDeleteSlide = () => {
    if (!project || !activeSlide || activeIndex === 0) return;
    if (!window.confirm('¿Eliminar esta diapositiva?')) return;
    const previousSlideId = project.slides[activeIndex - 1]?.id ?? project.slides[0].id;
    setActiveSlideId(previousSlideId);
    void deleteSlide(project, activeSlide.id).catch(() => {});
  };

  const startPresentation = () => {
    if (!project) return;
    setPresentationIndex(Math.max(0, activeIndex));
    setIsPresentation(true);
    // El navegador solo permite pantalla completa como resultado de un clic.
    if (document.documentElement.requestFullscreen) {
      void document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  const exitPresentation = () => {
    setIsPresentation(false);
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  };

  return (
    <div className="slides-app min-h-screen">
      <header className="slides-topbar flex items-center justify-between bg-white">
        <div>
          <strong>Slides App</strong>
          <span>Editor de presentaciones · Fase 3</span>
        </div>
        <div className="slides-top-actions">
          {project && (
            <>
              <span className="slides-project-name">{project.name}</span>
              <button type="button" className="slides-btn slides-btn-primary rounded-lg font-semibold" onClick={startPresentation}>
                ▶ Presentar
              </button>
            </>
          )}
          <span className="slides-user" title={user.email}>{user.name}</span>
          <button type="button" className="slides-btn slides-btn-secondary" onClick={onLogout}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="slides-main flex">
        <aside className="slides-projects-panel bg-white">
          <h2>Mis proyectos</h2>
          <form className="slides-create-form" onSubmit={handleCreateProject}>
            <label htmlFor="project-name">Nombre del proyecto</label>
            <input id="project-name" value={name} onChange={(e) => setName(e.target.value)} required />
            <label htmlFor="project-author">Autor</label>
            <input id="project-author" value={author} onChange={(e) => setAuthor(e.target.value)} />
            <label htmlFor="project-topic">Tópico</label>
            <input id="project-topic" value={topic} onChange={(e) => setTopic(e.target.value)} />
            <button type="submit" className="slides-btn slides-btn-primary rounded-lg font-semibold">+ Crear proyecto</button>
          </form>

          {loading ? <p className="slides-helper">Cargando proyectos…</p> : null}
          {error && <p role="alert" className="slides-error">Error: {error}</p>}
          {formError && <p role="alert" className="slides-error">{formError}</p>}
          <div className="slides-project-list grid gap-2">
            {projects.map((item) => (
              <div key={item.id} className={`slides-project-row ${item.id === project?.id ? 'is-active' : ''}`}>
                <button type="button" onClick={() => selectProject(item.id)}>
                  <strong>{item.name}</strong>
                  <small>{item.slides.length} diapositiva(s)</small>
                </button>
                <button
                  type="button"
                  className="slides-project-delete"
                  aria-label={`Eliminar proyecto ${item.name}`}
                  title={`Eliminar ${item.name}`}
                  onClick={() => void handleDeleteProject(item.id)}
                >
                  ×
                </button>
              </div>
            ))}
            {!loading && projects.length === 0 && (
              <p className="slides-helper">No hay proyectos. Crea el primero para comenzar.</p>
            )}
          </div>
        </aside>

        <div className="slides-workspace">
          {project && activeSlide ? (
            <EditorView
              project={project}
              activeSlide={activeSlide}
              activeIndex={activeIndex}
              onSelectSlide={setActiveSlideId}
              onSlideChange={handleUpdateSlide}
              onAddSlide={handleAddSlide}
              onDeleteSlide={handleDeleteSlide}
            />
          ) : (
            <div className="slides-empty-state">
              <h1>Bienvenido a Slides App</h1>
              <p>Crea un proyecto o selecciona uno existente para editar tus diapositivas.</p>
              <p>Las presentaciones se guardan en Firebase mediante una API REST.</p>
            </div>
          )}
        </div>
      </main>

      {isPresentation && project && (
        <PresentationView
          project={project}
          currentIndex={presentationIndex}
          onIndexChange={setPresentationIndex}
          onExit={exitPresentation}
        />
      )}
    </div>
  );
}
