import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Search, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { AgeGroup, ArtworkCategory, ArtworkItem } from '../types/artnest';
import { ArtworkGrid } from '../components/ArtworkGrid';
import { ArtworkDetailModal } from '../components/ArtworkDetailModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

const CATEGORIES: ('All' | ArtworkCategory)[] = [
  'All',
  'Drawing',
  'Painting',
  'Craft',
  'Paper Art',
  'Digital Art',
  'Other',
];

const AGE_GROUPS: ('All' | AgeGroup)[] = ['All', 'Ages 4-6', 'Ages 7-9', 'Ages 10-12', 'Ages 13-15'];

export function GalleryPage() {
  const { id: routeArtworkId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [artworks, setArtworks] = useState<ArtworkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<'All' | ArtworkCategory>('All');
  const [ageGroup, setAgeGroup] = useState<'All' | AgeGroup>('All');
  const [sort, setSort] = useState<'latest' | 'most_liked'>('latest');
  const [search, setSearch] = useState('');
  const [selectedArtwork, setSelectedArtwork] = useState<ArtworkItem | null>(null);

  const loadArtworks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        category,
        ageGroup,
        sort,
        search,
      });
      const res = await apiRequest<{ artworks: ArtworkItem[] }>(`/api/artworks?${params.toString()}`);
      setArtworks(res.artworks);
      if (routeArtworkId) {
        const match = res.artworks.find((a) => a.id === routeArtworkId);
        if (match) setSelectedArtwork(match);
      }
    } catch {
      setArtworks([]);
    } finally {
      setLoading(false);
    }
  }, [category, ageGroup, sort, search, routeArtworkId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadArtworks();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [loadArtworks]);

  async function handleToggleLike(artwork: ArtworkItem) {
    if (!user) {
      showToast('info', 'Parent sign-in required', 'Sign in to appreciate young artists.');
      return;
    }
    try {
      const res = await apiRequest<{ liked: boolean; likesCount: number }>(
        `/api/artworks/${artwork.id}/like`,
        { method: 'POST' }
      );
      setArtworks((prev) =>
        prev.map((a) =>
          a.id === artwork.id ? { ...a, likedByMe: res.liked, likesCount: res.likesCount } : a
        )
      );
    } catch (err) {
      showToast('error', 'Could not update like', err instanceof Error ? err.message : 'Please try again.');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#5B3FD9]">Public Curated Showcase</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1C1926] mt-1">
            Children’s Artwork Gallery
          </h1>
          <p className="text-sm text-[#59536A] mt-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#226B4F] shrink-0" />
            <span>Showing moderator-approved artworks using privacy-safe pseudonyms only.</span>
          </p>
        </div>
        <span className="text-xs font-medium text-[#59536A] tabular-nums">
          {artworks.length} {artworks.length === 1 ? 'artwork' : 'artworks'} displayed
        </span>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-[#E6E2EE] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#59536A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by artwork title, category, or artist..."
              aria-label="Search artworks"
              className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as 'All' | AgeGroup)}
              aria-label="Filter by age group"
              className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
            >
              {AGE_GROUPS.map((age) => (
                <option key={age} value={age}>
                  {age === 'All' ? 'All Age Groups' : age}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as 'latest' | 'most_liked')}
              aria-label="Sort artworks"
              className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
            >
              <option value="latest">Latest Shared</option>
              <option value="most_liked">Most Appreciated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-xl transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#5B3FD9] text-white'
                  : 'bg-[#FAF9F7] text-[#59536A] hover:text-[#1C1926] hover:bg-[#F4F0FA]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Curating artworks..." />
      ) : (
        <ArtworkGrid
          artworks={artworks}
          onSelect={(art) => {
            setSelectedArtwork(art);
            navigate(`/gallery/${art.id}`, { replace: true });
          }}
          onToggleLike={handleToggleLike}
        />
      )}

      <ArtworkDetailModal
        artwork={selectedArtwork}
        onClose={() => {
          setSelectedArtwork(null);
          if (routeArtworkId) navigate('/gallery', { replace: true });
        }}
        onArtworkUpdated={(updated) =>
          setArtworks((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
        }
      />
    </div>
  );
}
