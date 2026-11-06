import type { Project } from '../../models/Project';
import type { Slide } from '../../models/Slide';
import HeaderFooter from './HeaderFooter';
import LayoutTextOnly from './LayoutTextOnly';
import LayoutImageOnly from './LayoutImageOnly';
import LayoutTextAndImage from './LayoutTextAndImage';

interface SlideRendererProps {
  project: Project;
  slide: Slide;
  slideNumber: number;
}

export default function SlideRenderer({
  project,
  slide,
  slideNumber,
}: SlideRendererProps) {
  if (slide.type === 'title') {
    return (
      <section className="slide-frame slide-cover flex flex-col" aria-label="Portada">
        <div className="slide-cover-content">
          <div className="slide-cover-rule" />
          <h1>{slide.title || 'Presentación sin título'}</h1>
          {slide.subtitle && <p>{slide.subtitle}</p>}
          <span>{project.author || 'Sin autor'}</span>
        </div>
      </section>
    );
  }

  let content;
  switch (slide.layout) {
    case 'image-only':
      content = <LayoutImageOnly imageUrl={slide.imageUrl} title={slide.title} />;
      break;
    case 'text-image':
      content = (
        <LayoutTextAndImage
          text={slide.text}
          imageUrl={slide.imageUrl}
          title={slide.title}
        />
      );
      break;
    case 'text-only':
    default:
      content = <LayoutTextOnly text={slide.text} />;
  }

  return (
    <section className="slide-frame slide-content flex flex-col bg-white" aria-label={`Diapositiva ${slideNumber}`}>
      <div className="slide-content-body">
        <h2>{slide.title || 'Sin título'}</h2>
        {content}
      </div>
      <HeaderFooter
        author={project.author}
        topic={project.topic}
        slideNumber={slideNumber}
        date={project.createdAt}
      />
    </section>
  );
}
