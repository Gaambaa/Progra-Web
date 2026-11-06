interface HeaderFooterProps {
  author: string;
  topic: string;
  slideNumber: number;
  date: string;
}

export default function HeaderFooter({
  author,
  topic,
  slideNumber,
  date,
}: HeaderFooterProps) {
  const parsedDate = new Date(date);
  const formattedDate = Number.isNaN(parsedDate.getTime())
    ? date
    : parsedDate.toLocaleDateString('es-BO');

  return (
    <footer className="slide-footer">
      <span>{author || 'Sin autor'}</span>
      <span>{topic || 'Sin tópico'}</span>
      <span>{formattedDate}</span>
      <span>{slideNumber}</span>
    </footer>
  );
}
