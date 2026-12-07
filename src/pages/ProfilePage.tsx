import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Plus, Save, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { AgeGroup, ChildProfile, ParentDashboardData, Profile } from '../types/artnest';
import { Sidebar } from '../components/Sidebar';
import { ParentProfileCard } from '../components/ParentProfileCard';
import { ChildProfileCard } from '../components/ChildProfileCard';
import { ArtworkVisual } from '../components/ArtworkVisual';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

const AGE_GROUPS: AgeGroup[] = ['Ages 4-6', 'Ages 7-9', 'Ages 10-12', 'Ages 13-15'];
const AVATAR_THEMES = [
  { id: 'lavender', label: 'Lavender' },
  { id: 'mint', label: 'Mint' },
  { id: 'peach', label: 'Peach' },
  { id: 'sun', label: 'Soft Yellow' },
];

export function ProfilePage() {
  const { user, loading: authLoading, setUserProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [data, setData] = useState<ParentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  // Parent profile edit state
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('lavender');
  const [sharePref, setSharePref] = useState<'pseudonym_only' | 'first_name_initial'>('pseudonym_only');
  const [savingProfile, setSavingProfile] = useState(false);

  // Child modal state
  const [childModalOpen, setChildModalOpen] = useState(searchParams.get('newChild') === '1');
  const [editingChild, setEditingChild] = useState<ChildProfile | null>(null);
  const [childName, setChildName] = useState('');
  const [childAgeGroup, setChildAgeGroup] = useState<AgeGroup>('Ages 7-9');
  const [childInterests, setChildInterests] = useState('');
  const [savingChild, setSavingChild] = useState(false);

  const [deleteChildTarget, setDeleteChildTarget] = useState<ChildProfile | null>(null);
  const [deletingChild, setDeletingChild] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await apiRequest<ParentDashboardData>('/api/dashboard');
      setData(res);
      setFullName(res.profile.fullName);
      setBio(res.profile.bio);
      setAvatarUrl(res.profile.avatarUrl || 'lavender');
      setSharePref(res.profile.shareDisplayPreference);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/auth');
      return;
    }
    void loadData();
  }, [user, authLoading, navigate, loadData]);

  async function handleSaveParentProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await apiRequest<{ profile: Profile }>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: fullName.trim(),
          bio: bio.trim(),
          avatarUrl,
          shareDisplayPreference: sharePref,
        }),
      });
      setUserProfile(res.profile);
      showToast('success', 'Parent profile updated');
      await loadData();
    } catch (err) {
      showToast('error', 'Update failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSavingProfile(false);
    }
  }

  function openAddChild() {
    setEditingChild(null);
    setChildName('');
    setChildAgeGroup('Ages 7-9');
    setChildInterests('');
    setChildModalOpen(true);
  }

  function openEditChild(child: ChildProfile) {
    setEditingChild(child);
    setChildName(child.displayName);
    setChildAgeGroup(child.ageGroup);
    setChildInterests(child.interests);
    setChildModalOpen(true);
  }

  async function handleSaveChild(e: React.FormEvent) {
    e.preventDefault();
    setSavingChild(true);
    try {
      if (editingChild) {
        await apiRequest(`/api/children/${editingChild.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            displayName: childName.trim(),
            ageGroup: childAgeGroup,
            interests: childInterests.trim(),
            isPrivate: true,
          }),
        });
        showToast('success', 'Child profile updated');
      } else {
        await apiRequest('/api/children', {
          method: 'POST',
          body: JSON.stringify({
            displayName: childName.trim(),
            ageGroup: childAgeGroup,
            interests: childInterests.trim(),
          }),
        });
        showToast('success', 'Child profile added', 'Profile is marked private by default.');
      }
      setChildModalOpen(false);
      await loadData();
    } catch (err) {
      showToast('error', 'Could not save child profile', err instanceof Error ? err.message : 'Check input.');
    } finally {
      setSavingChild(false);
    }
  }

  async function handleConfirmDeleteChild() {
    if (!deleteChildTarget) return;
    setDeletingChild(true);
    try {
      await apiRequest(`/api/children/${deleteChildTarget.id}`, { method: 'DELETE' });
      showToast('info', 'Child profile removed');
      setDeleteChildTarget(null);
      await loadData();
    } catch (err) {
      showToast('error', 'Removal failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setDeletingChild(false);
    }
  }

  if (authLoading || loading) return <LoadingSpinner label="Loading profile settings..." />;
  if (!data) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <Sidebar />

        <div className="flex-1 min-w-0 space-y-8">
          <div>
            <p className="text-xs font-semibold text-[#5B3FD9]">Account & Privacy Controls</p>
            <h1 className="font-display text-3xl font-bold text-[#1C1926] mt-1">
              Parent Profile & Child Management
            </h1>
          </div>

          <ParentProfileCard
            profile={data.profile}
            childrenCount={data.children.length}
            artworksCount={data.myArtworks.length}
          />

          {/* Child Profiles Management */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1926]">
                  Private Child Profiles
                </h2>
                <p className="text-xs text-[#59536A] mt-1 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#226B4F]" />
                  <span>
                    Private by default. Only pseudonyms and age bands appear on approved artworks—never full names or schools.
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={openAddChild}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add Child Profile</span>
              </button>
            </div>

            {data.children.length === 0 ? (
              <div className="bg-white border border-[#E6E2EE] rounded-2xl p-8 text-center">
                <p className="text-sm text-[#59536A]">
                  You haven’t added a child artist profile yet. Create one using a creative nickname to begin uploading artwork.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {data.children.map((child) => (
                  <ChildProfileCard
                    key={child.id}
                    child={child}
                    artworkCount={data.myArtworks.filter((a) => a.childId === child.id).length}
                    onEdit={openEditChild}
                    onDelete={setDeleteChildTarget}
                    onUploadForChild={(id) => navigate(`/upload?childId=${id}`)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Parent Settings Form */}
          <form
            onSubmit={handleSaveParentProfile}
            className="bg-white border border-[#E6E2EE] rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-display text-xl font-semibold text-[#1C1926]">
              Parent Profile & Sharing Settings
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="parent-fullname" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                  Parent Display Name
                </label>
                <input
                  id="parent-fullname"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
                />
              </div>

              <div>
                <label htmlFor="parent-avatar" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                  Avatar Pastel Theme
                </label>
                <select
                  id="parent-avatar"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
                >
                  {AVATAR_THEMES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="parent-bio" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                Short Family Art Bio
              </label>
              <textarea
                id="parent-bio"
                rows={3}
                maxLength={320}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell fellow parents what mediums or crafts your household enjoys..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
              />
            </div>

            <div>
              <label htmlFor="share-pref" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                Public Attribution Setting
              </label>
              <select
                id="share-pref"
                value={sharePref}
                onChange={(e) => setSharePref(e.target.value as 'pseudonym_only' | 'first_name_initial')}
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
              >
                <option value="pseudonym_only">Show child pseudonym only (Recommended)</option>
                <option value="first_name_initial">Show pseudonym + parent first name & last initial</option>
              </select>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{savingProfile ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </div>
          </form>

          {/* Uploaded Artwork Contributions */}
          {data.myArtworks.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#1C1926] tabular-nums">
                Total Contributions ({data.myArtworks.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.myArtworks.map((art) => (
                  <div key={art.id} className="bg-white border border-[#E6E2EE] rounded-2xl overflow-hidden">
                    <div className="aspect-[4/3] bg-[#FAF9F7]">
                      <ArtworkVisual
                        imageUrl={art.imageUrl}
                        visualPreset={art.visualPreset}
                        title={art.title}
                        category={art.category}
                      />
                    </div>
                    <div className="p-4">
                      <p className="font-display text-base font-semibold text-[#1C1926] truncate">
                        {art.title}
                      </p>
                      <p className="text-xs text-[#59536A] mt-0.5">
                        {art.artistName} · {art.category} ·{' '}
                        <span className="capitalize">{art.status}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Add / Edit Child Modal */}
      {childModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1926]/40 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E6E2EE] rounded-2xl max-w-md w-full p-6 shadow-lg space-y-4">
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-xl font-semibold text-[#1C1926]">
                {editingChild ? 'Edit Child Profile' : 'Add Private Child Profile'}
              </h3>
              <button
                type="button"
                onClick={() => setChildModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 text-[#59536A] hover:text-[#1C1926] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveChild} className="space-y-4">
              <div>
                <label htmlFor="child-name" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                  Artist Pseudonym or Nickname
                </label>
                <input
                  id="child-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={40}
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="e.g., SunnyBrush, PaperFox"
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
                />
                <p className="text-xs text-[#59536A] mt-1">
                  For child safety, avoid using a full legal name.
                </p>
              </div>

              <div>
                <label htmlFor="child-age" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                  Age Group
                </label>
                <select
                  id="child-age"
                  value={childAgeGroup}
                  onChange={(e) => setChildAgeGroup(e.target.value as AgeGroup)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
                >
                  {AGE_GROUPS.map((age) => (
                    <option key={age} value={age}>
                      {age}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="child-interests" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                  Creative Interests (Optional)
                </label>
                <input
                  id="child-interests"
                  type="text"
                  maxLength={160}
                  value={childInterests}
                  onChange={(e) => setChildInterests(e.target.value)}
                  placeholder="e.g., Watercolors, clay animals, origami"
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setChildModalOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium text-[#1C1926] bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingChild}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl disabled:opacity-60"
                >
                  {savingChild ? 'Saving...' : editingChild ? 'Save Changes' : 'Create Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmationModal
        open={Boolean(deleteChildTarget)}
        title="Remove Child Profile"
        message={`Removing "${deleteChildTarget?.displayName || ''}" will also delete artworks linked to this child profile. Continue?`}
        confirmLabel="Remove Profile"
        destructive
        busy={deletingChild}
        onConfirm={() => void handleConfirmDeleteChild()}
        onCancel={() => setDeleteChildTarget(null)}
      />
    </div>
  );
}
