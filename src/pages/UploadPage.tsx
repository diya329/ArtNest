import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { ArtworkCategory, ArtworkItem, ParentDashboardData } from '../types/artnest';
import { Sidebar } from '../components/Sidebar';
import { UploadForm } from '../components/UploadForm';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function UploadPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') as ArtworkCategory | null;
  const initialChildId = searchParams.get('childId') || undefined;

  const [dashboardData, setDashboardData] = useState<ParentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittedArtwork, setSubmittedArtwork] = useState<ArtworkItem | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/auth');
      return;
    }
    apiRequest<ParentDashboardData>('/api/dashboard')
      .then((res) => setDashboardData(res))
      .finally(() => setLoading(false));
  }, [user, authLoading, navigate]);

  if (authLoading || loading) return <LoadingSpinner label="Preparing studio upload..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <Sidebar />

        <div className="flex-1 min-w-0 space-y-6">
          <div>
            <p className="text-xs font-semibold text-[#5B3FD9]">Parent Submission</p>
            <h1 className="font-display text-3xl font-bold text-[#1C1926] mt-1">
              Upload Child Artwork
            </h1>
            <p className="text-sm text-[#59536A] mt-1.5">
              Share your child’s creative project. Submissions stay pending until reviewed for family safety.
            </p>
          </div>

          {submittedArtwork ? (
            <div className="bg-white border border-[#D4ECE0] rounded-2xl p-8 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#EFF8F4] text-[#226B4F] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#1C1926]">
                Submitted for Moderator Review
              </h2>
              <p className="text-sm text-[#59536A] leading-relaxed max-w-xl">
                <strong>“{submittedArtwork.title}”</strong> by <strong>{submittedArtwork.artistName}</strong> ({submittedArtwork.ageGroup}) has been saved with status <strong>Pending Review</strong>. It will appear in your Parent Dashboard immediately and join the public gallery once approved.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/dashboard"
                  className="px-5 py-2.5 min-h-[44px] inline-flex items-center text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl"
                >
                  View in Parent Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => setSubmittedArtwork(null)}
                  className="px-5 py-2.5 min-h-[44px] text-sm font-semibold text-[#1C1926] bg-[#FAF9F7] border border-[#E6E2EE] hover:bg-[#F4F0FA] rounded-xl"
                >
                  Upload Another Artwork
                </button>
              </div>
            </div>
          ) : (
            <UploadForm
              childrenList={dashboardData?.children || []}
              initialChildId={initialChildId}
              initialCategory={initialCategory || undefined}
              onSubmitted={(art) => setSubmittedArtwork(art)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
