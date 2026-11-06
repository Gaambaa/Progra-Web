interface LayoutTextOnlyProps {
  text?: string;
}

export default function LayoutTextOnly({ text }: LayoutTextOnlyProps) {
  return (
    <div className="slide-layout-text">
      <p>{text || 'Escribe aquí el contenido de tu diapositiva.'}</p>
    </div>
  );
}
