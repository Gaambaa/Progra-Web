interface LayoutTextAndImageProps {
  text?: string;
  imageUrl?: string;
  title?: string;
}

export default function LayoutTextAndImage({
  text,
  imageUrl,
  title,
}: LayoutTextAndImageProps) {
  return (
    <div className="slide-layout-split">
      <p>{text || 'Escribe aquí el contenido de tu diapositiva.'}</p>
      {imageUrl ? (
        <img src={imageUrl} alt={title || 'Imagen de la diapositiva'} />
      ) : (
        <div className="slide-placeholder">Agrega una URL de imagen.</div>
      )}
    </div>
  );
}
