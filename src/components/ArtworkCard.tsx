import { Heart, MessageCircle } from 'lucide-react';
import type { ArtworkItem } from '../types/artnest';
import { ArtworkVisual } from './ArtworkVisual';

interface ArtworkCardProps {
  artwork: ArtworkItem;
  onSelect: (artwork: ArtworkItem) => void;
  onToggleLike?: (artwork: ArtworkItem) => void;
}

export function ArtworkCard({ artwork, onSelect, onToggleLike }: ArtworkCardProps) {
  return (
    <article className="group bg-white border border-[#E6E2EE] rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 flex flex-col">
      <button
        type="button"
        onClick={() => onSelect(artwork)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F0FA] text-left focus-visible:outline-2 focus-visible:outline-[#5B3FD9]"
      >
        <ArtworkVisual
          imageUrl={artwork.imageUrl}
          visualPreset={artwork.visualPreset}
          title={artwork.title}
          category={artwork.category}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onSelect(artwork)}
            className="text-left focus-visible:outline-2 focus-visible:outline-[#5B3FD9] rounded"
          >
            <h3 className="font-display text-lg font-semibold text-[#1C1926] group-hover:text-[#5B3FD9] transition-colors line-clamp-1">
              {artwork.title}
            </h3>
          </button>

          <p className="mt-1 text-xs text-[#59536A] flex flex-wrap items-center gap-1.5">
            <span className="font-medium text-[#1C1926]">{artwork.category}</span>
            <span aria-hidden="true">·</span>
            <span>{artwork.ageGroup}</span>
            <span aria-hidden="true">·</span>
            <span>by {artwork.artistName}</span>
          </p>

          <p className="mt-2.5 text-sm text-[#59536A] line-clamp-2 leading-relaxed">
            {artwork.description}
          </p>
        </div>

        <div className="pt-3 border-t border-[#E6E2EE] flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (onToggleLike ? onToggleLike(artwork) : onSelect(artwork))}
              aria-label={artwork.likedByMe ? `Unlike ${artwork.title}` : `Like ${artwork.title}`}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors tabular-nums ${
                artwork.likedByMe
                  ? 'bg-[#FDF3EE] text-[#D96B43]'
                  : 'bg-[#FAF9F7] text-[#59536A] hover:text-[#1C1926] hover:bg-[#F4F0FA]'
              }`}
            >
              <Heart className={`w-4 h-4 ${artwork.likedByMe ? 'fill-[#D96B43]' : ''}`} />
              <span>{artwork.likesCount}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelect(artwork)}
              aria-label={`View ${artwork.commentsCount} comments on ${artwork.title}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold bg-[#FAF9F7] text-[#59536A] hover:text-[#1C1926] hover:bg-[#F4F0FA] transition-colors tabular-nums"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{artwork.commentsCount}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelect(artwork)}
            className="text-xs font-semibold text-[#5B3FD9] hover:underline whitespace-nowrap"
          >
            View Artwork
          </button>
        </div>
      </div>
    </article>
  );
}
