interface LayoutImageOnlyProps {
  imageUrl?: string;
  title?: string;
}

export default function LayoutImageOnly({ imageUrl, title }: LayoutImageOnlyProps) {
  return (
    <div className="slide-layout-image">
      {imageUrl ? (
        <img src={imageUrl} alt={title || 'Imagen de la diapositiva'} />
      ) : (
        <div className="slide-placeholder">Agrega una URL de imagen desde el editor.</div>
      )}
    </div>
  );
}
