import type { ArtworkItem } from '../types/artnest';
import { ArtworkCard } from './ArtworkCard';
import { EmptyState } from './EmptyState';

interface ArtworkGridProps {
  artworks: ArtworkItem[];
  onSelect: (artwork: ArtworkItem) => void;
  onToggleLike?: (artwork: ArtworkItem) => void;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function ArtworkGrid({
  artworks,
  onSelect,
  onToggleLike,
  emptyTitle = 'No artworks match your filters',
  emptyDescription = 'Try clearing your search or choosing another category or age group.',
}: ArtworkGridProps) {
  if (artworks.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {artworks.map((artwork) => (
        <ArtworkCard
          key={artwork.id}
          artwork={artwork}
          onSelect={onSelect}
          onToggleLike={onToggleLike}
        />
      ))}
    </div>
  );
}
