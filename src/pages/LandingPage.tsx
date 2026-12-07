import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, HeartHandshake, Lock, Palette, ShieldCheck, Users } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { ArtworkItem } from '../types/artnest';
import { ArtworkGrid } from '../components/ArtworkGrid';
import { ArtworkDetailModal } from '../components/ArtworkDetailModal';

export function LandingPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [featuredArtworks, setFeaturedArtworks] = useState<ArtworkItem[]>([]);
  const [selectedArtwork, setSelectedArtwork] = useState<ArtworkItem | null>(null);

  useEffect(() => {
    apiRequest<{ artworks: ArtworkItem[] }>('/api/artworks?sort=most_liked')
      .then((res) => setFeaturedArtworks(res.artworks.slice(0, 6)))
      .catch(() => setFeaturedArtworks([]));
  }, [user?.id]);

  async function handleToggleLike(artwork: ArtworkItem) {
    if (!user) {
      showToast('info', 'Parent sign-in required', 'Sign in as a parent to appreciate artworks.');
      return;
    }
    try {
      const res = await apiRequest<{ liked: boolean; likesCount: number }>(
        `/api/artworks/${artwork.id}/like`,
        { method: 'POST' }
      );
      setFeaturedArtworks((prev) =>
        prev.map((a) =>
          a.id === artwork.id ? { ...a, likedByMe: res.liked, likesCount: res.likesCount } : a
        )
      );
    } catch (err) {
      showToast('error', 'Action failed', err instanceof Error ? err.message : 'Please try again.');
    }
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-sm font-semibold text-[#5B3FD9]">
              ArtNest · Every Little Artist Deserves to Shine
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#1C1926] leading-[1.12] text-balance">
              A Little Space for Big Imagination
            </h1>
            <p className="text-base sm:text-lg text-[#59536A] leading-relaxed max-w-xl">
              A calm, parent-guided digital gallery where families preserve children’s drawings, paintings, and crafts, celebrate creative milestones, and exchange ideas in a supportive parent community.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to="/gallery"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[46px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl transition-colors whitespace-nowrap"
              >
                <span>Explore Artworks</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={user ? '/dashboard' : '/auth?tab=register'}
                className="inline-flex items-center justify-center px-6 py-3.5 min-h-[46px] text-sm font-semibold text-[#1C1926] bg-white border border-[#E6E2EE] hover:bg-[#F4F0FA] rounded-xl transition-colors whitespace-nowrap"
              >
                {user ? 'Open Dashboard' : 'Join ArtNest'}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-[#E6E2EE] bg-[#F4F0FA]">
              <img
                src="/src/assets/images/hero_artnest_studio_1796652060853.jpg"
                alt="Sunlit family art studio table filled with children's watercolors, paper collages, and brushes"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column studio metrics strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-[#E6E2EE] rounded-2xl p-6">
          <div>
            <p className="font-display text-2xl font-bold text-[#1C1926] tabular-nums">100%</p>
            <p className="text-xs text-[#59536A] mt-1">Parent-managed profiles and uploads</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#1C1926] tabular-nums">Zero</p>
            <p className="text-xs text-[#59536A] mt-1">Child login accounts or direct messages</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#1C1926] tabular-nums">6 Mediums</p>
            <p className="text-xs text-[#59536A] mt-1">Drawing, Painting, Craft, Paper, Digital</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#1C1926] tabular-nums">Pre-Checked</p>
            <p className="text-xs text-[#59536A] mt-1">Every piece moderated before display</p>
          </div>
        </div>
      </section>

      {/* Featured Children's Artwork Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#5B3FD9]">Curated Showcase</p>
            <h2 className="font-display text-3xl font-bold text-[#1C1926] mt-1">
              Featured Young Artists
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3FD9] hover:underline whitespace-nowrap"
          >
            <span>Browse Full Gallery</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <ArtworkGrid
          artworks={featuredArtworks}
          onSelect={(art) => setSelectedArtwork(art)}
          onToggleLike={handleToggleLike}
        />
      </section>

      {/* How ArtNest Works */}
      <section id="how-it-works" className="bg-[#F4F0FA]/60 border-y border-[#E6E2EE] py-16 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-[#5B3FD9]">How ArtNest Works</p>
            <h2 className="font-display text-3xl font-bold text-[#1C1926] mt-1 text-balance">
              Thoughtful publishing built around parent stewardship
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-3">
              <p className="font-mono text-xs font-semibold text-[#5B3FD9]">01.</p>
              <h3 className="font-display text-xl font-semibold text-[#1C1926]">
                Create Private Child Profiles
              </h3>
              <p className="text-sm text-[#59536A] leading-relaxed">
                Parents register and add private artist profiles using a fun pseudonym and broad age group—never real full names, schools, or addresses.
              </p>
            </div>

            <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-3">
              <p className="font-mono text-xs font-semibold text-[#226B4F]">02.</p>
              <h3 className="font-display text-xl font-semibold text-[#1C1926]">
                Photograph & Submit Safely
              </h3>
              <p className="text-sm text-[#59536A] leading-relaxed">
                Upload watercolors, crayon sketches, clay crafts, or origami with a short creative story. Every upload enters moderation before appearing publicly.
              </p>
            </div>

            <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-3">
              <p className="font-mono text-xs font-semibold text-[#D96B43]">03.</p>
              <h3 className="font-display text-xl font-semibold text-[#1C1926]">
                Celebrate & Connect
              </h3>
              <p className="text-sm text-[#59536A] leading-relaxed">
                Receive warm, moderated encouragement from fellow families and exchange practical DIY craft and creative learning tips in the Parent Forum.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits & Community Highlights (Asymmetric Bento) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#EFF8F4] border border-[#D4ECE0] rounded-2xl p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="w-11 h-11 rounded-xl bg-white text-[#226B4F] flex items-center justify-center mb-4">
                <HeartHandshake className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1926] text-balance">
                Why Families Keep Their Art Archive Here
              </h2>
              <p className="text-sm sm:text-base text-[#355346] mt-3 leading-relaxed max-w-xl">
                Refrigerator doors run out of room, yet every painting carries a memory. ArtNest organizes your child’s creative milestones chronologically while letting positive community appreciation boost their confidence.
              </p>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#1C1926]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#226B4F] shrink-0" />
                <span>Chronological family portfolio</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#226B4F] shrink-0" />
                <span>Seasonal creative challenges</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#226B4F] shrink-0" />
                <span>Encouraging parent-only feedback</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#226B4F] shrink-0" />
                <span>Zero ads or algorithmic feeds</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-5 bg-[#FDF3EE] border border-[#F5D8C8] rounded-2xl p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="w-11 h-11 rounded-xl bg-white text-[#D96B43] flex items-center justify-center mb-4">
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#1C1926]">
                Parent Community Forum
              </h3>
              <p className="text-sm text-[#5C443B] mt-2 leading-relaxed">
                Swap low-mess painting setups, recycled cardboard craft prompts, and gentle ways to talk with children about their drawings.
              </p>
            </div>
            <Link
              to="/forum"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#B84F2A] hover:underline"
            >
              <span>Visit Parent Discussions</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Child Safety & Privacy */}
      <section id="child-safety" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white border border-[#E6E2EE] rounded-2xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#226B4F]">
              <ShieldCheck className="w-4 h-4" />
              <span>Child Safety First</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1926] text-balance">
              Designed for Privacy from the Ground Up
            </h2>
            <p className="text-sm text-[#59536A] leading-relaxed">
              Every architectural rule on ArtNest protects young artists from unwanted exposure while keeping creative recognition joyful.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1926]">
                <Lock className="w-4 h-4 text-[#5B3FD9]" />
                <span>Pseudonym-Only Display</span>
              </div>
              <p className="text-xs text-[#59536A] leading-relaxed">
                Public artwork cards show only a parent-selected nickname and age band—never full names, birthdates, or schools.
              </p>
            </div>

            <div className="bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1926]">
                <Palette className="w-4 h-4 text-[#D96B43]" />
                <span>Pre-Gallery Moderation</span>
              </div>
              <p className="text-xs text-[#59536A] leading-relaxed">
                Uploads stay private in your Parent Dashboard until reviewed and approved by a safety steward.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Parent Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-8">
          <p className="text-xs font-semibold text-[#5B3FD9]">Sample Parent Voices</p>
          <h2 className="font-display text-3xl font-bold text-[#1C1926] mt-1">
            Trusted by creative households
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <blockquote className="bg-white border border-[#E6E2EE] rounded-2xl p-6 flex flex-col justify-between gap-4">
            <p className="text-sm text-[#433E52] leading-relaxed">
              “Seeing her watercolor garden praised by other parents gave my seven-year-old the confidence to keep a daily nature sketchbook instead of worrying about mistakes.”
            </p>
            <footer className="text-xs text-[#59536A]">
              <strong className="text-[#1C1926] block">Maya Lin</strong>
              <span>Parent of SunnyBrush (Ages 7–9) · Demo Community Member</span>
            </footer>
          </blockquote>

          <blockquote className="bg-white border border-[#E6E2EE] rounded-2xl p-6 flex flex-col justify-between gap-4">
            <p className="text-sm text-[#433E52] leading-relaxed">
              “We finally cleared three shelves of fragile paper towns while keeping every single detail preserved here—without ever putting our child’s real name online.”
            </p>
            <footer className="text-xs text-[#59536A]">
              <strong className="text-[#1C1926] block">Daniel Park</strong>
              <span>Parent of PaperFox (Ages 7–9) · Demo Community Member</span>
            </footer>
          </blockquote>

          <blockquote className="bg-white border border-[#E6E2EE] rounded-2xl p-6 flex flex-col justify-between gap-4">
            <p className="text-sm text-[#433E52] leading-relaxed">
              “The parent forum’s air-dry clay comparison saved our weekend craft afternoon, and having moderation before anything goes live gives complete peace of mind.”
            </p>
            <footer className="text-xs text-[#59536A]">
              <strong className="text-[#1C1926] block">Priya Nair</strong>
              <span>Parent of CoralPainter & ClayOwl · Demo Community Member</span>
            </footer>
          </blockquote>
        </div>
      </section>

      <ArtworkDetailModal
        artwork={selectedArtwork}
        onClose={() => setSelectedArtwork(null)}
        onArtworkUpdated={(updated) =>
          setFeaturedArtworks((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
        }
      />
    </div>
  );
}
