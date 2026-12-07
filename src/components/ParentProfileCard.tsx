import { ShieldCheck, User } from 'lucide-react';
import type { Profile } from '../types/artnest';

interface ParentProfileCardProps {
  profile: Profile;
  childrenCount: number;
  artworksCount: number;
  action?: React.ReactNode;
}

export function avatarToneClass(tone: string): string {
  switch (tone) {
    case 'mint':
      return 'bg-[#EFF8F4] text-[#226B4F] border-[#CBEAD9]';
    case 'peach':
      return 'bg-[#FDF3EE] text-[#B84F2A] border-[#F6D5C4]';
    case 'sun':
      return 'bg-[#FEF9EC] text-[#9A6B16] border-[#F4E1AC]';
    case 'plum':
      return 'bg-[#EFEAFD] text-[#4930B8] border-[#D8CEF8]';
    default:
      return 'bg-[#F4F0FA] text-[#5B3FD9] border-[#DFD6F7]';
  }
}

export function ParentProfileCard({
  profile,
  childrenCount,
  artworksCount,
  action,
}: ParentProfileCardProps) {
  const initials = profile.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
      <div className="flex items-start gap-4">
        <div
          className={`w-16 h-16 rounded-2xl border flex items-center justify-center font-display text-xl font-bold shrink-0 ${avatarToneClass(profile.avatarUrl)}`}
        >
          {initials || <User className="w-6 h-6" />}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-semibold text-[#1C1926]">{profile.fullName}</h2>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#226B4F]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Verified Parent Guardian
            </span>
          </div>
          <p className="text-xs text-[#59536A] mt-0.5">
            {profile.email} · {childrenCount} child {childrenCount === 1 ? 'profile' : 'profiles'} ·{' '}
            <span className="tabular-nums">{artworksCount}</span> contributions
          </p>
          {profile.bio && (
            <p className="text-sm text-[#433E52] mt-2 leading-relaxed max-w-2xl">{profile.bio}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
