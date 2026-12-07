import { Edit3, Lock, Palette, Trash2 } from 'lucide-react';
import type { ChildProfile } from '../types/artnest';

interface ChildProfileCardProps {
  child: ChildProfile;
  artworkCount: number;
  onEdit: (child: ChildProfile) => void;
  onDelete: (child: ChildProfile) => void;
  onUploadForChild?: (childId: string) => void;
}

export function ChildProfileCard({
  child,
  artworkCount,
  onEdit,
  onDelete,
  onUploadForChild,
}: ChildProfileCardProps) {
  return (
    <div className="bg-white border border-[#E6E2EE] rounded-2xl p-5 flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#1C1926]">{child.displayName}</h3>
            <p className="text-xs text-[#59536A] mt-0.5 flex items-center gap-1.5">
              <span>{child.ageGroup}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{artworkCount} artworks</span>
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#226B4F]">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Private
          </span>
        </div>

        <p className="text-sm text-[#59536A] mt-3 leading-relaxed">
          {child.interests ? child.interests : 'No creative interests listed yet.'}
        </p>
      </div>

      <div className="pt-3 border-t border-[#E6E2EE] flex items-center justify-between gap-2">
        {onUploadForChild ? (
          <button
            type="button"
            onClick={() => onUploadForChild(child.id)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B3FD9] hover:underline"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Upload Artwork</span>
          </button>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(child)}
            aria-label={`Edit ${child.displayName}`}
            className="p-2 text-[#59536A] hover:text-[#1C1926] hover:bg-[#F4F0FA] rounded-lg transition-colors"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(child)}
            aria-label={`Remove ${child.displayName}`}
            className="p-2 text-[#59536A] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
